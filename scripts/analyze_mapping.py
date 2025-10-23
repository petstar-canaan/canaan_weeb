import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS"]

name_by_row = {}
for cell in ws["B"]:
    val = cell.value
    if isinstance(val, str) and val.strip() and not val.startswith("PETS"):
        name_by_row[cell.row] = val.strip()

image_rows = sorted(img.anchor._from.row for img in ws._images)

sample_names = [
    (row, name.encode("ascii", "ignore").decode("ascii"))
    for row, name in list(name_by_row.items())[:20]
]
print("name rows sample:", sample_names)
print("image rows sample:", image_rows[:40])
print("total names", len(name_by_row), "total images", len(image_rows))
