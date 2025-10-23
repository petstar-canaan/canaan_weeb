import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS"]
print("image count:", len(ws._images))
for img in ws._images:
    anchor = img.anchor
    row = getattr(anchor._from, "row", None)
    col = getattr(anchor._from, "col", None)
    print("anchor", row, col, "size", getattr(img, "width", None), getattr(img, "height", None))
