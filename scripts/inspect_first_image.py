import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS"]
img = ws._images[0]
print("type", type(img))
print("attributes", [attr for attr in dir(img) if not attr.startswith("_")])
print("format", getattr(img, "format", None))
print("width", img.width, "height", img.height)
anchor = img.anchor
print("anchor from row", anchor._from.row, "col", anchor._from.col)
data = img._data()
print("bytes", len(data))
