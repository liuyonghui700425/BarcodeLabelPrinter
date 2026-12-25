"""Generate the application icon from the same ink/lime palette as the UI."""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent


def draw_icon(size: int = 1024) -> Image.Image:
    scale = size / 256
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    def box(coords):
        return tuple(int(round(value * scale)) for value in coords)

    draw.rounded_rectangle(box((8, 8, 248, 248)), radius=int(54 * scale), fill="#12252f")
    # Soft highlight in the top-left, matching the header's green-black gradient.
    draw.rounded_rectangle(box((22, 22, 234, 234)), radius=int(42 * scale), outline="#24454e", width=max(1, int(3 * scale)))

    bars = [
        (52, 14),
        (79, 26),
        (119, 10),
        (143, 24),
        (182, 11),
        (207, 19),
    ]
    for x, width in bars:
        draw.rounded_rectangle(
            box((x, 54, x + width, 202)),
            radius=int(3 * scale),
            fill="#b8f25c",
        )
    return image


if __name__ == "__main__":
    master = draw_icon(1024)
    master.resize((256, 256), Image.Resampling.LANCZOS).save(
        ROOT / "packaging" / "app.ico",
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    (ROOT / "docs").mkdir(exist_ok=True)
    master.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "docs" / "icon.png")
    print("Wrote packaging/app.ico and docs/icon.png")
