"""Regenerate the small fictional Excel workbooks used by the tests and demo.

Run from the repository root:  python tests/make_fixtures.py
Requires openpyxl. All content is invented demo data.
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill


ROOT = Path(__file__).resolve().parent.parent
FIXTURES = Path(__file__).resolve().parent / "fixtures"


def style_header(sheet, columns: int) -> None:
    fill = PatternFill("solid", fgColor="123B3A")
    for cell in sheet[1][:columns]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = fill
        cell.alignment = Alignment(vertical="center")
    sheet.freeze_panes = "A2"
    sheet.auto_filter.ref = f"A1:{chr(64 + columns)}{sheet.max_row}"
    for index in range(1, columns + 1):
        sheet.column_dimensions[chr(64 + index)].width = 26


def make_demo() -> None:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Hardware labels"
    sheet.append(["Barcode", "Description", "Location"])
    rows = [
        ("HW-1001-001", "Cabinet hinge, 35 mm", "A-01-02"),
        ("HW-1001-002", "Cabinet hinge, 35 mm", "A-01-02"),
        ("HW-1002-010", "Drawer slide, 400 mm", "A-02-01"),
        ("HW-1002-012", "Drawer slide, 450 mm", "A-02-02"),
        ("HW-1003-004", "Adjustable foot, M8", "B-03-04"),
        ("HW-1004-006", "Shelf pin, 5 mm", "B-03-07"),
        ("HW-1005-020", "Cam lock, 15 mm", "C-01-03"),
        ("HW-1006-008", "Handle, 128 mm", "C-02-05"),
        ("HW-1007-011", "Magnetic catch, brown", "C-03-01"),
        ("HW-1008-003", "Edge band, 22 mm", "D-01-06"),
        ("HW-1009-002", "Hinge plate, steel", "D-02-02"),
        ("HW-1010-009", "Screw, 4 x 16 mm", "D-03-04"),
    ]
    for row in rows:
        sheet.append(row)
    style_header(sheet, 3)

    numbers = workbook.create_sheet("Padded numbers")
    numbers.append(["Barcode (10 digits)", "Note"])
    for value, note in [(123, "Numeric, zero padded"), (45, "Numeric, zero padded"), (9876543210, "Full length")]:
        numbers.append([value, note])
        numbers.cell(row=numbers.max_row, column=1).number_format = "0000000000"
    style_header(numbers, 2)

    workbook.save(ROOT / "BarcodeLabelPrinter-demo.xlsx")


def make_edge_cases() -> None:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Blank headers"
    sheet.append(["Code", None, "Note"])
    sheet.append(["EDGE-001", "first", "ok"])
    sheet.append([None, None, None])
    sheet.append(["EDGE-002", "second", "中文说明"])
    sheet.append(["EDGE-003", "third", "Größe"])
    style_header(sheet, 3)

    numeric = workbook.create_sheet("Formatted numbers")
    numeric.append(["Barcode", "Comment"])
    for value in (7, 42, 1234567890):
        numeric.append([value, "formatted"])
        numeric.cell(row=numeric.max_row, column=1).number_format = "0000000000"
    style_header(numeric, 2)

    invalid = workbook.create_sheet("Invalid values")
    invalid.append(["Barcode"])
    for value in ["GOOD-1", "中文条码", "SCHÖN", "GOOD-2", "WITH SPACE", "émoji-😀"]:
        invalid.append([value])
    style_header(invalid, 1)

    workbook.create_sheet("Empty sheet")
    workbook.save(FIXTURES / "edge-cases.xlsx")


if __name__ == "__main__":
    FIXTURES.mkdir(parents=True, exist_ok=True)
    make_demo()
    make_edge_cases()
    print("Fixtures written to", FIXTURES)
