import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS GENERAL"]
positions = {}
for row in ws.iter_rows(min_col=1, max_col=6):
    cell = row[3]
    if cell.value and isinstance(cell.value, str):
        positions[cell.value.strip()] = cell.row

print("Pato Gordo row:", positions.get("Pato Gordo"))
print("Keys sample:", list(positions)[:10])
