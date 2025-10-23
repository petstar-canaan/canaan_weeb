import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS"]
for cell in ws["B"]:
    value = cell.value
    if value and isinstance(value, str) and not value.startswith("PETS"):
        sanitized = value.encode("ascii", "ignore").decode("ascii")
        print(cell.row, sanitized)
