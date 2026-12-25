# Barcode Label Printer

<p align="center">
  <a href="README.zh-CN.md"><img src="docs/lang/zh.svg" alt="简体中文" height="32"></a>
  <a href="README.md"><img src="docs/lang/en.svg" alt="English" height="32"></a>
  <a href="README.de.md"><img src="docs/lang/de-active.svg" alt="Deutsch" height="32"></a>
</p>

**Grüne Software ohne Installation: Code-128-Etikettendruck offline für die Lagerhalle.**

[Windows-Download](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/latest) · [Im Browser testen](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=de) · v1.0.0

![Hauptfenster von Barcode Label Printer](docs/screenshots/app-de.png)

Barcode Label Printer ist das Barcode-Druckmodul aus dem Hardware-Managementprogramm
des Autors. Es wurde aus diesem System herausgelöst und als eigenständige Anwendung
neu geschrieben. Die Software ist **grün und installiert nichts**: ZIP entpacken und
starten. Es werden kein Installationsprogramm, keine Administratorrechte, kein Login
in ein Managementsystem, keine Datenbank, kein Python oder Node.js und keine
Internetverbindung benötigt. Werte scannen oder eingeben, eine Excel-Spalte
importieren, die anpassbare Vorschau prüfen und drucken.

## Herunterladen und starten

**Windows 10/11 x64 · grünes portables ZIP · keine Installation · kein Python oder Node.js nötig**

1. [BarcodeLabelPrinter-1.0.0-windows-x64.zip](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/BarcodeLabelPrinter-1.0.0-windows-x64.zip)
   und [SHA256SUMS.txt](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/SHA256SUMS.txt)
   herunterladen.
2. Das **gesamte ZIP** entpacken und `BarcodeLabelPrinter.exe` im Ordner
   `BarcodeLabelPrinter` starten. Der Ordner `_internal` muss neben der EXE bleiben.
3. Die Anwendung öffnet sich in einem eigenen Fenster von Microsoft Edge oder Google
   Chrome. Windows 10 und 11 enthalten Edge standardmäßig. Eine Browser-Erweiterung
   ist nicht erforderlich.

Die heruntergeladene Datei lässt sich in PowerShell vor dem Start prüfen:

```powershell
Get-FileHash .\BarcodeLabelPrinter-1.0.0-windows-x64.zip -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

Der Build ist nicht signiert; Windows SmartScreen kann deshalb „Unbekannter
Herausgeber“ melden. Bitte nur von der Releases-Seite dieses Repositories
herunterladen und den SHA-256-Wert vergleichen.

Dieselbe Webanwendung steht auch unter
[liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=de](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=de)
zur Verfügung. Sie läuft vollständig im Browser; die Excel-Demo auf dieser Seite
lädt keine Arbeitsmappe hoch.

## Funktionen

- **Direkt scannen oder eingeben:** Ein Barcode pro Zeile. `Enter` fügt die Eingabe
  hinzu, `Shift+Enter` fügt einen Zeilenumbruch ein. Für jeden Wert sind **1–999**
  Kopien möglich.
- **Excel-Import:** `.xlsx`, `.xlsm` oder `.xls` wählen, Arbeitsblatt und Barcode-Spalte
  bestimmen, die importierbare Anzahl in der Vorschau prüfen und anschließend mit
  Menge 1 je Wert hinzufügen. **Formatierte numerische Zellen behalten führende
  Nullen.**
- **Code 128B:** Standard-Prüfsymbol und streckbare Inline-SVG-Balken mit
  Beschriftung unter jedem Symbol. Unterstützt werden druckbare ASCII-Zeichen 32–126.
- **Vier Papierformate:** 4×6 Zoll und 4×8 Zoll für Etikettenrollen sowie A4 hoch und
  A4 quer. Barcode-Breite, Höhe, horizontaler/vertikaler Abstand, Seitenrand,
  Textgröße und Rahmen sind einstellbar; die Live-Summen zeigen Etiketten, Seiten
  und Etiketten pro Seite.
- **Anpassbare Druckvorschau:** Horizontaler Versatz, Barcode-Breite, vertikaler
  Versatz, Barcode-Höhe und Beschriftungsgröße besitzen jeweils einen Live-Regler mit
  verbreiterter, türkis gefüllter Spur. Millimeterlineale, 5-mm-Teilstriche, ein
  Ziehhinweis in der Kopfzeile und eine Papierauswahl (4×6, 4×8, A4 hoch/quer)
  ermöglichen das direkte Justieren. A4 bietet „An Fenster anpassen“ und 100 %;
  bei Inhalt außerhalb des Druckbereichs erscheint eine Warnung. Ein
  „Was Sie sehen, wird gedruckt“-Hinweis unter der Druckliste erklärt die Regler.
  „Zurücksetzen“ stellt die Ausgangsmaße und -versätze wieder her; geänderte Maße
  werden in die Druckeinstellungen übernommen.
- **Echter Systemdruck:** „Drucken“ erzeugt ein eigenständiges Dokument mit exakten
  `@page`-Regeln für Format und Rand und öffnet den normalen Druckdialog des Browsers
  über ein verstecktes iframe. Bedienoberfläche und Vorschau-Lineale werden nie
  mitgedruckt.
- **Alles bleibt lokal:** Entwurf und Einstellungen werden automatisch nur in diesem
  Browser gespeichert. Kein Konto, keine Telemetrie, kein Upload, keine Datenbank und
  keine externen Schrift- oder CDN-Anfragen. Oberflächensprachen: 简体中文, English und
  Deutsch, umschaltbar über drei immer sichtbare Schaltflächen in der Kopfzeile.

### Excel-Import

![Excel-Import mit der Demo-Arbeitsmappe](docs/screenshots/excel-en.png)

Die enthaltene [BarcodeLabelPrinter-demo.xlsx](BarcodeLabelPrinter-demo.xlsx) enthält
12 fiktive Hardware-Etiketten und ein zweites Arbeitsblatt mit Zahlen mit führenden
Nullen. Pro Excel-Datei gelten 25 MB und pro Arbeitsblatt maximal 10.000 Datenzeilen;
Werte außerhalb von Code 128B werden mit einer Anzahl übersprungen.

### Vorschau und Druck

![Anpassbare A4-Druckvorschau](docs/screenshots/preview-en.png)

Die Vorschau ist zugleich die Kalibrierfläche: Etiketten verschieben, um den
Papiervorschub auszugleichen, Balken höher oder niedriger machen oder die
Beschriftungsgröße bei laufender Beobachtung der Millimeterlineale ändern.
[docs/sample-a4.pdf](docs/sample-a4.pdf) ist ein echtes zweiseitiges A4-PDF, das aus
genau dem HTML erzeugt wurde, das die Anwendung an den Druckdialog übergibt.

## Druckcheckliste

1. Werte hinzufügen oder importieren und die Live-Werte **Etiketten / Seiten / pro Seite** prüfen.
2. Das Papier wählen, das im Drucker tatsächlich eingelegt ist.
3. **Vorschau & Druck** öffnen, bei Bedarf anpassen und auf **Drucken** klicken.
4. Im System-Druckdialog dasselbe Papierformat wählen – zum Beispiel `4×6 in` oder
   `A4` –, die Skalierung auf **100 %** (nicht „An Seite anpassen“) setzen und
   **Kopf- und Fußzeilen ausschalten**. Eine 4×8-Zoll-Rolle wird als `4×8 in` gewählt.
5. Ein Testetikett drucken und mit dem tatsächlichen Scanner und der Software im
   Lager prüfen. Papierlauf und Mindestränder unterscheiden sich je nach Drucker;
   bei Bedarf die Vorschauversätze oder den Seitenrand vergrößern. Seitenzahlen
   werden wie im Originalmodul unten rechts auf jede Seite gedruckt.

Vor einem Produktivlauf immer mit dem tatsächlichen Drucker, Etikettenmaterial und
Scanner testen.

## Grenzen und Kompatibilität

| Punkt | Grenze / Verhalten |
| --- | --- |
| Barcode-Symbologie | Nur Code 128B mit Standard-Prüfzeichen (Modulo 103) |
| Zeichen | Druckbares ASCII 32–126; chinesische, deutsche Umlaute, Emoji und Steuerzeichen werden mit klarer Meldung abgelehnt |
| Leerzeichen am Anfang/Ende | Beim Hinzufügen oder Bearbeiten entfernt, wie im Originalmodul |
| Menge pro Wert | Ganzzahl 1–999 |
| Excel | `.xlsx`, `.xlsm`, `.xls`; bis 25 MB; die ersten 10.000 Datenzeilen pro Blatt |
| Einzelner Vorschau-/Drucklauf | Bis 20.000 Etiketten; größere Aufträge aufteilen |
| Papiergeometrie | 4×6 und 4×8 verwenden nominelle 102×152 / 102×203 mm für die Vorschau; `@page` verwendet `4in 6in` / `4in 8in` passend zu Etikettendruckertreibern; A4 ist 210×297 mm beziehungsweise 297×210 mm |
| Entwurf | Im lokalen Speicher des Browsers für Ursprung und Profil der Anwendung |
| Browser-Laufzeit | Mit Microsoft Edge 159 unter Windows 11 x64 gebaut und getestet; Google Chrome wird als Chromium-Browser ebenfalls unterstützt |

## Unterschiede zum eingebetteten Modul

Das ursprüngliche Modul war in einen größeren Python-Webserver eingebettet,
untersuchte Excel über einen Server-Endpunkt mit openpyxl und hing an Login und
Oberfläche des Managementsystems. Diese Neuimplementierung behält den bekannten
Arbeitsablauf, die Code-128B-Kodierung und die Layoutformeln bei, ist aber:

- eine in sich geschlossene statische Anwendung ohne Datenbank, Konto, Backend-API
  oder Dateien des Managementsystems;
- liest Excel lokal im Browser mit eingebettetem SheetJS, unterstützt zusätzlich
  `.xls`, bewahrt formatierte numerische Texte (etwa Artikelnummern mit führenden
  Nullen) und zeigt vor dem Import eine Vorschau;
- mit einer dreisprachigen Oberfläche, per Tastatur bedienbaren Registerkarten,
  zeilenweiser Prüfung und responsivem Layout neu gestaltet;
- speichert Entwürfe automatisch, schützt vor übermäßig großen Einzelläufen und
  enthält einen portablen Windows-Starter, der den lokalen Server schließt, sobald
  das letzte Anwendungsfenster geschlossen wird;
- ergänzt um automatisierte Unit-Tests, eine echte Edge-End-to-End-Suite, einen
  unabhängigen Decode-Test mit zxing-cpp und ein gerendertes A4-Druckbeispiel.

## Datenschutz und lokale Daten

Barcodes, Mengen, Einstellungen und Arbeitsmappeninhalte bleiben im Browser auf
diesem Computer. Nichts wird hochgeladen. Der lokale localhost-Server des portablen
Starters liefert nur die statischen Anwendungsdateien und empfängt anonyme
Fenster-Präsenzsignale – niemals Barcode-Daten. Das eigene Profil und Protokoll
liegen unter `%LOCALAPPDATA%\BarcodeLabelPrinter`; wird dieser Ordner nach dem
Schließen der Anwendung gelöscht, werden gespeicherter Entwurf und Einstellungen
entfernt. Siehe [PRIVACY.md](PRIVACY.md).

## Entwicklung

```powershell
npm ci
npm test
npm run test:e2e
python desktop/launcher.py
```

Für Tests wird Node.js 22+ benötigt, für den Starter Python 3.12+ (gebaut mit
3.14.6). Die End-to-End-Suite steuert ein installiertes Edge oder Chrome über
`playwright-core`. Hinweise zu Fixtures, optionaler zxing-cpp-Decodierprüfung,
Windows-ZIP-Build (`build.ps1`) und Starter-Design stehen in [BUILD.md](BUILD.md).

```
index.html                  statische Anwendungshülle
src/                        Browser-Module und eingebettetes SheetJS
desktop/launcher.py         portabler Windows-localhost-Starter
packaging/                  Icon, Versionsmetadaten und Release-ZIP-Build
tests/                      Node-Unit-Tests, Browser-E2E, Fixtures
docs/                       Screenshots, Icon, A4-Beispiel-PDF
build.ps1                   PyInstaller-Buildskript
```

Alle 46 Node-Unit-Tests, die echten Edge-E2E-Prüfungen und der unabhängige Decode
von 8 erzeugten Symbolen mit zxing-cpp sind erfolgreich.

## Lizenz

Barcode Label Printer 1.0.0 ist Open Source unter der [MIT-Lizenz](LICENSE.md).
Copyright © 2026 Liu Yonghui. Kopien dürfen kostenlos verwendet, kopiert,
verändert, zusammengeführt, veröffentlicht, verteilt, unterlizenziert und
verkauft werden – auch kommerziell –, sofern der Copyright-Hinweis und die
Genehmigung beibehalten werden. Die Software wird „wie besehen“ ohne
Gewährleistung bereitgestellt. Komponenten Dritter unterliegen ihren eigenen
Lizenzen – siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Der Dialog
**Über die Software** in der Fußzeile enthält dieselben Hinweise zu Copyright,
MIT-Lizenz und portabler Nutzung.
