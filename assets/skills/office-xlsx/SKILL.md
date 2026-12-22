---
name: office-xlsx
description: Create, read, edit, format, and validate spreadsheets (.xlsx, .xlsm, .csv, .tsv) using open-source tools (openpyxl, pandas/polars, LibreOffice). Use when building financial/analytical workbooks with live Excel formulas, cleaning tabular files into .xlsx, or inspecting existing spreadsheets.
license: MIT
---

# Spreadsheets (`.xlsx` / `.csv`) — Open-Source Workflow

Use open-source Python libraries and LibreOffice headless verification to build clean, formula-driven, error-free workbooks.

## Tool Selection

| Task | Recommended Open-Source Tool | License |
|------|------------------------------|---------|
| Read/analyze large tables quickly | `pandas` or `polars` | BSD / MIT |
| Create/edit `.xlsx` preserving styles & formulas | `openpyxl` | MIT |
| High-speed write-only `.xlsx` creation | `xlsxwriter` | BSD |
| Convert to Markdown for quick inspection | `markitdown` | MIT |
| Recalculate formulas & export PDF for visual QA | `soffice --headless` (LibreOffice Calc) | MPL-2.0 |

## 1. Reading & Inspecting Spreadsheets

Always inspect sheet names, dimensions, headers, and **both** formula text and cached values:

```python
import openpyxl

wb_formulas = openpyxl.load_workbook("input.xlsx", data_only=False)
wb_values = openpyxl.load_workbook("input.xlsx", data_only=True)

for name in wb_formulas.sheetnames:
    ws_f, ws_v = wb_formulas[name], wb_values[name]
    print(f"Sheet: {name} ({ws_f.max_row}x{ws_f.max_column})")
    for row in range(1, min(6, ws_f.max_row + 1)):
        print([ws_v.cell(row, c).value for c in range(1, min(10, ws_f.max_column + 1))])
```

## 2. Building Formula-Driven Workbooks (`openpyxl`)

### Core Rules
1. **Use live Excel formulas, not hardcoded totals:** Write `=SUM(B2:B10)`, `=AVERAGE(...)`, `=IFERROR(C2/B2, 0)`, `=SUMIFS(...)` instead of pre-computing values in Python and pasting static numbers.
2. **Use classic Excel-compatible function names:** Prefer `INDEX`/`MATCH`, `SUMIFS`, `IFERROR` over newer dynamic-array functions unless the user explicitly targets Microsoft 365.
3. **Explicit number formats:**
   - Currency: `#,##0` or `$#,##0.00`
   - Percentages: `0.0%`
   - Dates: `yyyy-mm-dd`
   - Integers: `#,##0`
4. **Readable layout:**
   - Auto-fit column widths based on max string length + padding (avoid `###` truncation).
   - Freeze header row (`ws.freeze_panes = "A2"`), add auto-filter (`ws.auto_filter.ref = ws.dimensions`), and apply clean subtle header fill + borders.
   - Set print layout (`landscape`, `fitToWidth = 1`) when the workbook is meant for PDF export or printing.

### Minimal `openpyxl` Pattern

```python
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Summary"

headers = ["Item", "Qty", "Unit Price", "Total"]
ws.append(headers)
for cell in ws[1]:
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = PatternFill("solid", fgColor="1B365D")
    cell.alignment = Alignment(horizontal="center")

rows = [("Widget A", 10, 12.5), ("Widget B", 4, 25.0)]
for idx, (item, qty, price) in enumerate(rows, start=2):
    ws.append([item, qty, price, f"=B{idx}*C{idx}"])
    ws[f"C{idx}"].number_format = "$#,##0.00"
    ws[f"D{idx}"].number_format = "$#,##0.00"

total_row = len(rows) + 2
ws[f"A{total_row}"] = "Total"
ws[f"A{total_row}"].font = Font(bold=True)
ws[f"D{total_row}"] = f"=SUM(D2:D{total_row - 1})"
ws[f"D{total_row}"].font = Font(bold=True)
ws[f"D{total_row}"].number_format = "$#,##0.00"

ws.freeze_panes = "A2"
for col in ws.columns:
    width = max(len(str(c.value or "")) for c in col) + 4
    ws.column_dimensions[col[0].column_letter].width = min(max(width, 12), 40)

wb.save("summary.xlsx")
```

## 3. Formula Recalculation & Zero-Error Verification

`openpyxl` writes formula strings without computing cached values. Recalculate via LibreOffice and scan every cell for Excel error tokens (`#REF!`, `#DIV/0!`, `#VALUE!`, `#NAME?`, `#N/A`, `#NUM!`):

```bash
soffice --headless --convert-to xlsx --outdir /tmp/recalc output.xlsx
```

```python
import openpyxl

ERRORS = {"#REF!", "#DIV/0!", "#VALUE!", "#NAME?", "#N/A", "#NUM!"}
wb = openpyxl.load_workbook("/tmp/recalc/output.xlsx", data_only=True)
found = []
for sheet in wb.sheetnames:
    ws = wb[sheet]
    for r in range(1, ws.max_row + 1):
        for c in range(1, ws.max_column + 1):
            val = ws.cell(r, c).value
            if isinstance(val, str) and val.strip() in ERRORS:
                found.append((sheet, ws.cell(r, c).coordinate, val))
assert not found, f"Formula errors detected: {found}"
print("Zero formula errors verified.")
```

For presentation-grade sheets, also convert to PDF + PNG (`soffice --headless --convert-to pdf` + `pdftoppm -png -r 150`) and check visually for truncated cells (`###`) or split print areas.
