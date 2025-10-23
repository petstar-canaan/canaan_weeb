import sys
from pathlib import Path

try:
    import openpyxl  # type: ignore
except Exception as exc:  # pragma: no cover
    print("ERROR: openpyxl not installed:", exc)
    sys.exit(2)


def main(path: str) -> int:
    p = Path(path)
    if not p.exists():
        print(f"ERROR: file not found: {p}")
        return 1
    wb = openpyxl.load_workbook(p, data_only=True)
    print("SHEETS:", wb.sheetnames)
    for name in wb.sheetnames[:3]:
        ws = wb[name]
        # find first non-empty row as headers
        headers = []
        for row in ws.iter_rows(min_row=1, max_row=10, values_only=True):
            if row and any(cell is not None for cell in row):
                headers = [str(c).strip() if c is not None else "" for c in row]
                break
        print(f"SHEET {name} HEADERS:", headers[:16])
        rows = []
        start_row = 2
        for i, r in enumerate(ws.iter_rows(min_row=start_row, max_row=start_row+4, values_only=True), start=1):
            rows.append(list(r))
        print("SAMPLE:", rows)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scripts/inspect_instance_excel.py <path-to-xlsx>")
        sys.exit(1)
    sys.exit(main(sys.argv[1]))

