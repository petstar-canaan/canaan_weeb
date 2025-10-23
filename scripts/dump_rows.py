import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\33666\Downloads\BM.xlsx", data_only=True)
ws = wb["PETS GENERAL"]
for row in ws.iter_rows(min_row=14, max_row=18, min_col=1, max_col=12, values_only=True):
    formatted = []
    for cell in row:
        if cell is None:
            formatted.append("")
        else:
            text = str(cell)
            formatted.append(text.encode("ascii", "ignore").decode("ascii"))
    print(formatted)
