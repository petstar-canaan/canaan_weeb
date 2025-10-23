import sys
from pathlib import Path
import openpyxl


def main(path: str, sheet: str) -> int:
    p = Path(path)
    wb = openpyxl.load_workbook(p, data_only=True)
    if sheet not in wb.sheetnames:
        print("Available:", wb.sheetnames)
        return 2
    ws = wb[sheet]
    header_row_idx = None
    headers = []
    for i, row in enumerate(ws.iter_rows(min_row=1, max_row=20, values_only=True), start=1):
        if row and any(cell not in (None, "") for cell in row):
            headers = [str(c).strip() if c is not None else "" for c in row]
            header_row_idx = i
            break
    print("HEADER_ROW", header_row_idx)
    print("HEADERS", headers)
    start = (header_row_idx or 1) + 1
    rows = []
    for r in ws.iter_rows(min_row=start, max_row=start + 10, values_only=True):
        rows.append([c for c in r])
    print("SAMPLE", rows)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python scripts/inspect_instance_sheet.py <xlsx> <sheet_name>")
        sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))

