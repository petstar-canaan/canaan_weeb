import sys
from pathlib import Path
import openpyxl


def main(path: str, sheet: str) -> int:
    p = Path(path)
    wb = openpyxl.load_workbook(p, data_only=True)
    if sheet not in wb.sheetnames:
        print("Sheets:", wb.sheetnames)
        return 2
    ws = wb[sheet]
    minr = minc = 10**9
    maxr = maxc = 0
    for r_idx, row in enumerate(ws.iter_rows(values_only=True), start=1):
        for c_idx, val in enumerate(row, start=1):
            if val not in (None, ""):
                if r_idx < minr:
                    minr = r_idx
                if c_idx < minc:
                    minc = c_idx
                if r_idx > maxr:
                    maxr = r_idx
                if c_idx > maxc:
                    maxc = c_idx
    if maxr == 0:
        print("Sheet seems empty")
        return 0
    print("USED RANGE:", (minr, minc, maxr, maxc))
    # print a few sample rows around minr
    for r_idx in range(minr, min(minr + 10, maxr + 1)):
        row_vals = [ws.cell(row=r_idx, column=c_idx).value for c_idx in range(minc, minc + 12)]
        print(r_idx, row_vals)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python scripts/scan_sheet_bounds.py <xlsx> <sheet>")
        sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))

