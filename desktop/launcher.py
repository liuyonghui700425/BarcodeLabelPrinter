"""Portable Windows launcher for Barcode Label Printer.

The application itself is an offline static web app. This thin, standard-library
wrapper starts a local server on 127.0.0.1, opens an Edge/Chrome app window with
its own profile, and exits when that window closes. No barcode data is sent to
the local server; only static files and tiny anonymous presence pings are served.
"""

from __future__ import annotations

import ctypes
import functools
import json
import logging
import os
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from logging.handlers import RotatingFileHandler
from pathlib import Path
from urllib.parse import urlsplit

APP_ID = "BarcodeLabelPrinter"
DEFAULT_PORT = 47821
PORT_ATTEMPTS = 24
PRESENCE_TIMEOUT_SECONDS = 180.0
RELOAD_GRACE_SECONDS = 6.0
PROCESS_EXIT_GRACE_SECONDS = 4.0
FIRST_CLIENT_TIMEOUT_SECONDS = 60.0
NO_CLIENT_AFTER_BROWSER_EXIT_SECONDS = 20.0

LOGGER = logging.getLogger(APP_ID)
LOCAL_HTTP = urllib.request.build_opener(urllib.request.ProxyHandler({}))
SCRIPT_MARKER = b'<script type="module" src="./src/app.js"></script>'
DESKTOP_BOOT = b'<script>window.__BLP_DESKTOP__ = true;</script>\n  ' + SCRIPT_MARKER


def resource_dir() -> Path:
    """Directory containing index.html and src/ (PyInstaller sets _MEIPASS)."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent.parent


def app_version() -> str:
    try:
        text = (resource_dir() / "src" / "version.js").read_text(encoding="utf-8")
        match = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', text)
        if match:
            return match.group(1)
    except OSError:
        pass
    return "1.0.0"


def data_directory() -> Path:
    override = os.environ.get("BLP_DATA_DIR")
    if override:
        return Path(override).expanduser().resolve()
    if sys.platform == "win32":
        base = os.environ.get("LOCALAPPDATA") or str(Path.home() / "AppData" / "Local")
        return Path(base) / APP_ID
    return Path.home() / ".local" / "share" / APP_ID


def setup_logging(data_dir: Path) -> None:
    LOGGER.setLevel(logging.DEBUG if os.environ.get("BLP_DEBUG") == "1" else logging.INFO)
    LOGGER.handlers.clear()
    try:
        handler = RotatingFileHandler(
            data_dir / "app.log", maxBytes=256 * 1024, backupCount=1, encoding="utf-8"
        )
        handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
        LOGGER.addHandler(handler)
    except OSError:
        if sys.stderr is not None:
            LOGGER.addHandler(logging.StreamHandler(sys.stderr))
    LOGGER.propagate = False


def show_error(message: str) -> None:
    LOGGER.error(message)
    if os.environ.get("BLP_HEADLESS") == "1":
        return
    if sys.platform == "win32":
        try:
            ctypes.windll.user32.MessageBoxW(0, message, "Barcode Label Printer", 0x10)
            return
        except Exception:
            pass
    if sys.stderr is not None:
        print(message, file=sys.stderr)


def is_our_server(port: int) -> bool:
    try:
        with LOCAL_HTTP.open(f"http://127.0.0.1:{port}/__health", timeout=0.6) as response:
            payload = json.loads(response.read().decode("utf-8"))
            return payload.get("app") == APP_ID
    except (OSError, ValueError, urllib.error.URLError):
        return False


def find_browser() -> str | None:
    override = os.environ.get("BLP_BROWSER")
    if override and Path(override).is_file():
        return override
    if sys.platform == "win32":
        local = os.environ.get("LOCALAPPDATA", "")
        program_files = os.environ.get("ProgramFiles", r"C:\Program Files")
        program_files_x86 = os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")
        candidates = [
            Path(program_files_x86) / "Microsoft/Edge/Application/msedge.exe",
            Path(program_files) / "Microsoft/Edge/Application/msedge.exe",
            Path(local) / "Microsoft/Edge/Application/msedge.exe",
            Path(program_files) / "Google/Chrome/Application/chrome.exe",
            Path(program_files_x86) / "Google/Chrome/Application/chrome.exe",
            Path(local) / "Google/Chrome/Application/chrome.exe",
        ]
    else:
        candidates = [
            Path("/usr/bin/microsoft-edge"),
            Path("/usr/bin/google-chrome"),
            Path("/usr/bin/chromium"),
        ]
    for candidate in candidates:
        if candidate.is_file():
            return str(candidate)
    return None


class _WorkAreaRect(ctypes.Structure):
    _fields_ = [
        ("left", ctypes.c_long),
        ("top", ctypes.c_long),
        ("right", ctypes.c_long),
        ("bottom", ctypes.c_long),
    ]


def preferred_window_size() -> tuple[int, int]:
    """Size the app window to fit inside the Windows work area (above the taskbar)."""
    if sys.platform == "win32":
        try:
            rect = _WorkAreaRect()
            user32 = ctypes.windll.user32
            if user32.SystemParametersInfoW(0x0030, 0, ctypes.byref(rect), 0):
                width = rect.right - rect.left
                height = rect.bottom - rect.top
                dpi = 96
                try:
                    dpi = int(user32.GetDpiForSystem()) or 96
                except Exception:
                    pass
                scale = dpi / 96.0
                logical_width = width / scale
                logical_height = height / scale
                if logical_width > 0 and logical_height > 0:
                    fitted = (
                        int(min(1480, max(960, logical_width - 24))),
                        int(min(1040, max(600, logical_height - 24))),
                    )
                    LOGGER.debug(
                        "Work area raw=%sx%s dpi=%s logical=%.0fx%.0f -> window=%sx%s",
                        width,
                        height,
                        dpi,
                        logical_width,
                        logical_height,
                        *fitted,
                    )
                    return fitted
        except Exception:
            LOGGER.debug("Could not read the Windows work area; using default window size", exc_info=True)
    return (1480, 1040)


class PresenceTracker:
    """Anonymous per-window pings used only to know when to stop the local server."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._clients: dict[str, float] = {}

    def touch(self, client_id: str) -> None:
        with self._lock:
            self._clients[client_id] = time.monotonic()

    def remove(self, client_id: str) -> None:
        with self._lock:
            self._clients.pop(client_id, None)

    def active(self) -> dict[str, float]:
        now = time.monotonic()
        with self._lock:
            stale = [
                client_id
                for client_id, seen in self._clients.items()
                if now - seen > PRESENCE_TIMEOUT_SECONDS
            ]
            for client_id in stale:
                self._clients.pop(client_id, None)
            return dict(self._clients)


class LocalServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, address, handler, static_root: Path):
        self.static_root = static_root
        self.presence = PresenceTracker()
        super().__init__(address, handler)

    def handle_error(self, request, client_address) -> None:
        error = sys.exc_info()[1]
        if isinstance(error, (ConnectionResetError, ConnectionAbortedError, BrokenPipeError)):
            LOGGER.debug("Client closed the local connection early: %s", error)
            return
        LOGGER.exception("Error while serving %s", client_address)


class AppRequestHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = f"{APP_ID}/{app_version()}"
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }

    def log_message(self, format: str, *args) -> None:
        LOGGER.debug("%s - %s", self.address_string(), format % args)

    def _send_bytes(self, status: int, content_type: str, payload: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(payload)

    def _send_json(self, status: int, payload: dict) -> None:
        self._send_bytes(status, "application/json; charset=utf-8", json.dumps(payload).encode("utf-8"))

    def _serve_index(self) -> None:
        data = (Path(self.server.static_root) / "index.html").read_bytes()
        if SCRIPT_MARKER not in data:
            LOGGER.error("index.html is missing the application script marker")
            self.send_error(500, "Application script marker missing")
            return
        data = data.replace(SCRIPT_MARKER, DESKTOP_BOOT, 1)
        self._send_bytes(200, "text/html; charset=utf-8", data)

    def do_GET(self) -> None:  # noqa: N802 - stdlib handler naming
        path = urlsplit(self.path).path
        if path == "/__health":
            self._send_json(
                200,
                {
                    "app": APP_ID,
                    "version": app_version(),
                    "clients": len(self.server.presence.active()),
                },
            )
            return
        if path in ("/", "/index.html"):
            self._serve_index()
            return
        super().do_GET()

    def do_POST(self) -> None:  # noqa: N802 - stdlib handler naming
        if urlsplit(self.path).path != "/__presence":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 2048:
            self.send_error(400 if length <= 0 else 413)
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            self.send_error(400)
            return
        client_id = payload.get("id") if isinstance(payload, dict) else None
        if (
            not isinstance(client_id, str)
            or not 1 <= len(client_id) <= 80
            or any(not (character.isalnum() or character in "-_") for character in client_id)
        ):
            self.send_error(400)
            return
        if payload.get("leaving") is True:
            self.server.presence.remove(client_id)
        else:
            self.server.presence.touch(client_id)
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        # Source mode edits index/CSS/JS in place; never let the embedded browser
        # reuse a previous module or stylesheet after the window is reopened.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def make_server(static_root: Path, preferred_port: int | None = None):
    preferred = preferred_port or int(os.environ.get("BLP_PORT", DEFAULT_PORT))
    handler = functools.partial(AppRequestHandler, directory=str(static_root))
    for offset in range(PORT_ATTEMPTS):
        port = preferred + offset
        try:
            server = LocalServer(("127.0.0.1", port), handler, static_root)
            LOGGER.info("Local server listening on 127.0.0.1:%s", port)
            return server, port
        except OSError:
            LOGGER.debug("Port %s is unavailable; trying next", port)
    raise RuntimeError(f"No free local port in {preferred}-{preferred + PORT_ATTEMPTS - 1}")


def launch_browser(url: str, profile_dir: Path, browser: str, headless: bool):
    profile_dir.mkdir(parents=True, exist_ok=True)
    window_width, window_height = preferred_window_size()
    args = [
        browser,
        f"--app={url}",
        f"--user-data-dir={profile_dir}",
        f"--window-size={window_width},{window_height}",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
        "--disable-background-mode",
        "--disable-sync",
        "--no-service-autorun",
        # Edge 156+ puts renderers in an AppContainer that cannot create its
        # low-privilege token when the browser is started by a PyInstaller app.
        # Disabling only RendererAppContainer keeps Chromium's normal renderer
        # sandbox and avoids a blank window. See THIRD_PARTY_NOTICES.md.
        "--disable-features=RendererAppContainer",
    ]
    if headless:
        args.insert(1, "--headless=new")
        args.append("--disable-gpu")
    extra = os.environ.get("BLP_BROWSER_EXTRA_ARGS", "").strip()
    if extra:
        import shlex

        args.extend(shlex.split(extra, posix=False))
    LOGGER.info("Launching browser: %s", browser)
    # PyInstaller adds its private _internal directories (and a few _PYI_*
    # variables) to this process. Never pass those DLL search paths to
    # Chromium: Edge/Chrome must load only its own runtime libraries.
    browser_env = os.environ.copy()
    for key in list(browser_env):
        if key.startswith("_PYI_") or key in ("_MEIPASS2", "PYTHONHOME", "PYTHONPATH"):
            browser_env.pop(key, None)
    path_key = next((key for key in browser_env if key.upper() == "PATH"), "PATH")
    original_path = browser_env.get(path_key, "")
    clean_entries = [
        entry
        for entry in original_path.split(os.pathsep)
        if entry
        and "_internal" not in entry.lower()
        and "pywin32_system32" not in entry.lower()
    ]
    browser_env[path_key] = os.pathsep.join(clean_entries)
    if sys.platform == "win32" and getattr(sys, "frozen", False):
        # Also clear the loader's extra DLL directory for any child launched
        # from this process.
        try:
            ctypes.windll.kernel32.SetDllDirectoryW(None)
        except Exception:
            LOGGER.debug("SetDllDirectoryW could not be cleared", exc_info=True)
    return subprocess.Popen(
        args,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        close_fds=True,
        cwd=str(profile_dir.parent),
        env=browser_env,
    )


def terminate_process(process) -> None:
    if process is None or process.poll() is not None:
        return
    try:
        process.terminate()
        process.wait(timeout=2)
    except Exception:
        try:
            process.kill()
        except Exception:
            pass


def read_existing_server(server_file: Path) -> int | None:
    try:
        payload = json.loads(server_file.read_text(encoding="utf-8"))
        port = payload.get("port")
        if payload.get("app") == APP_ID and isinstance(port, int) and is_our_server(port):
            return port
    except (OSError, ValueError):
        pass
    return None


def main() -> int:
    data_dir = data_directory()
    try:
        data_dir.mkdir(parents=True, exist_ok=True)
    except OSError as error:
        show_error(f"Cannot create the local data folder:\n{data_dir}\n\n{error}")
        return 1
    setup_logging(data_dir)
    headless = os.environ.get("BLP_HEADLESS") == "1"
    static_root = resource_dir()
    profile_dir = data_dir / "browser-profile"
    server_file = data_dir / "server.json"
    LOGGER.info("Starting %s %s (frozen=%s)", APP_ID, app_version(), getattr(sys, "frozen", False))

    existing_port = read_existing_server(server_file)
    if existing_port is not None:
        browser = find_browser()
        if not browser:
            show_error("Barcode Label Printer needs Microsoft Edge or Google Chrome.")
            return 2
        LOGGER.info("Existing instance found on port %s; opening another app window", existing_port)
        try:
            launch_browser(f"http://127.0.0.1:{existing_port}/", profile_dir, browser, headless)
        except OSError as error:
            show_error(f"Could not open the browser window:\n{error}")
            return 2
        return 0

    try:
        server, port = make_server(static_root)
    except (OSError, RuntimeError) as error:
        show_error(f"Could not start the local server:\n{error}")
        return 1
    thread = threading.Thread(target=server.serve_forever, name="barcode-label-http", daemon=True)
    thread.start()
    url = f"http://127.0.0.1:{port}/"
    server_file.write_text(
        json.dumps({"app": APP_ID, "version": app_version(), "port": port, "pid": os.getpid()}),
        encoding="utf-8",
    )
    process = None
    try:
        browser = find_browser()
        if not browser:
            show_error(
                "Barcode Label Printer needs Microsoft Edge or Google Chrome.\n"
                "Windows 10 and 11 include Microsoft Edge by default."
            )
            return 2
        try:
            process = launch_browser(url, profile_dir, browser, headless)
        except OSError as error:
            show_error(f"Could not open the browser window:\n{error}")
            return 2
        if process is not None:
            LOGGER.info("Browser process started (pid=%s) for %s", process.pid, url)

        started = time.monotonic()
        ever_connected = False
        zero_since: float | None = None
        owned_while_connected = False
        process_exit_since: float | None = None
        last_logged_clients = -1
        while True:
            time.sleep(0.25)
            now = time.monotonic()
            active = server.presence.active()
            if active:
                if process is not None and process.poll() is None:
                    owned_while_connected = True
                if not ever_connected:
                    LOGGER.info("App window connected (%s client)", len(active))
                    ever_connected = True
                zero_since = None
                if len(active) != last_logged_clients:
                    LOGGER.info("Active app windows: %s", len(active))
                    last_logged_clients = len(active)
            if owned_while_connected and process is not None and process.poll() is not None:
                # We owned the browser process while the window was connected.
                # Once that process exits, a force-closed browser may never
                # deliver its pagehide beacon, so do not wait for its timeout.
                if process_exit_since is None:
                    process_exit_since = now
                    LOGGER.info("Browser process exited; waiting for the close beacon")
                elif now - process_exit_since >= PROCESS_EXIT_GRACE_SECONDS:
                    LOGGER.info("Browser window closed; exiting")
                    break
            else:
                process_exit_since = None
            if active:
                continue
            if ever_connected:
                if zero_since is None:
                    zero_since = now
                    LOGGER.info("App window disconnected; waiting briefly for a reload")
                elif now - zero_since >= RELOAD_GRACE_SECONDS:
                    LOGGER.info("No app windows remain; exiting")
                    break
            else:
                elapsed = now - started
                browser_exited = process is not None and process.poll() is not None
                if browser_exited and elapsed >= NO_CLIENT_AFTER_BROWSER_EXIT_SECONDS:
                    LOGGER.warning("Browser exited before the app window connected (code %s)", process.returncode)
                    show_error(
                        "The browser window did not open.\n"
                        "Make sure Microsoft Edge or Google Chrome is installed, then try again."
                    )
                    break
                if elapsed >= FIRST_CLIENT_TIMEOUT_SECONDS:
                    LOGGER.warning("Timed out waiting for the app window to connect")
                    show_error(
                        "The browser window did not connect in time.\n"
                        "Close this message, then start Barcode Label Printer again."
                    )
                    break
        return 0
    except KeyboardInterrupt:
        LOGGER.info("Interrupted by user")
        return 0
    finally:
        terminate_process(process)
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)
        try:
            current = json.loads(server_file.read_text(encoding="utf-8"))
            if current.get("pid") == os.getpid():
                server_file.unlink(missing_ok=True)
        except (OSError, ValueError):
            pass
        LOGGER.info("Stopped")


if __name__ == "__main__":
    sys.exit(main())
