---
name: office-docx
description: Create, read, edit, convert, and visually verify Word documents (.docx) using open-source tools (python-docx, pandoc, markitdown, LibreOffice). Use whenever the user asks to generate reports, memos, letters, or CVs as .docx files, or to extract/modify existing Word documents.
license: MIT
---

# Word Documents (`.docx`) — Open-Source Workflow

Use open-source Python and CLI tooling to read, create, modify, and verify `.docx` files cleanly and reproducibly.

## Tool Selection

| Task | Recommended Open-Source Tool | License |
|------|------------------------------|---------|
| Extract text / Markdown for reading | `markitdown` or `pandoc` or `python-docx` | MIT / GPL |
| Create or edit `.docx` programmatically | `python-docx` (Python) or `docx` (Node.js) | MIT |
| Convert `.docx` → `.pdf` for layout checks | `soffice --headless --convert-to pdf` (LibreOffice) | MPL-2.0 |
| Render PDF pages to PNG for visual QA | `pdftoppm -png -r 150` (`poppler-utils`) | GPL |
| Low-level OOXML edits (comments, tracked changes, custom borders) | Python `zipfile` + `xml.etree.ElementTree` / `lxml` | PSF / BSD |

Always check what is already installed before installing new packages, and install Python packages inside a project virtual environment or with `uv run --with ...`.

## 1. Reading & Extracting Content

```bash
# Quick Markdown extraction (tables, headings, lists)
python3 -m markitdown input.docx

# Or with pandoc (preserves tracked changes when requested)
pandoc --track-changes=all input.docx -t markdown -o output.md
```

```python
from docx import Document

doc = Document("input.docx")
for p in doc.paragraphs:
    if p.text.strip():
        print(f"[{p.style.name}] {p.text}")
for ti, table in enumerate(doc.tables):
    print(f"--- Table {ti} ---")
    for row in table.rows:
        print([cell.text.strip() for cell in row.cells])
```

## 2. Creating Clean `.docx` Documents

### Layout & Typography Best Practices
- **Page size & margins:** Set explicit page dimensions (`A4`: `210 × 297 mm` or `Letter`: `8.5 × 11 in`) and consistent margins (`0.6–1.0 in`).
- **Fonts:** Prefer widely available cross-platform fonts (`Liberation Sans`, `Carlito`, `DejaVu Sans`, `Calibri`, `Arial`) so LibreOffice and Microsoft Word paginate identically.
- **Styles over manual spacing:** Define consistent heading sizes, paragraph `space_before` / `space_after`, and `keep_with_next = True` on headings so headings never orphan at the bottom of a page.
- **Tables:** Always set explicit column widths (in inches/cm/DXA), cell padding, header row repetition (`w:tblHeader`), and `cantSplit` on rows so rows do not break awkwardly across pages.
- **Headers & footers:** Keep page numbers and running titles concise; use right-aligned tab stops rather than spaces.

### Minimal `python-docx` Pattern

```python
from docx import Document
from docx.shared import Inches, Pt, RGBColor

doc = Document()
section = doc.sections[0]
section.page_width = Inches(8.27)   # A4
section.page_height = Inches(11.69)
section.top_margin = section.bottom_margin = Inches(0.75)
section.left_margin = section.right_margin = Inches(0.75)

title = doc.add_heading("Project Report", level=0)
p = doc.add_paragraph("Executive summary text here.")
p.paragraph_format.space_after = Pt(8)

table = doc.add_table(rows=1, cols=2)
hdr = table.rows[0].cells
hdr[0].text, hdr[1].text = "Metric", "Value"
row = table.add_row().cells
row[0].text, row[1].text = "Accuracy", "94.2%"

doc.save("report.docx")
```

## 3. Surgical Edits on Existing `.docx` Files

- Preserve existing formatting by editing `run.text` rather than replacing `paragraph.text` whenever possible (setting `paragraph.text` clears inline bold/italic runs).
- For find-and-replace across split runs, inspect `paragraph.runs` and rebuild only the affected runs while copying their `font` properties.
- Always work on a copy or ensure the original is version-controlled before overwriting.

## 4. Mandatory Visual Verification

Never deliver a generated or heavily edited `.docx` without inspecting the rendered pages:

```bash
soffice --headless --convert-to pdf --outdir /tmp output.docx
pdftoppm -png -r 150 /tmp/output.pdf /tmp/docx_page
ls -la /tmp/docx_page*.png
```

Inspect every rendered PNG for:
- Unexpected page breaks or extra trailing pages
- Orphan headings or split table rows
- Text clipping, overlapping elements, or broken bullet alignment
- Missing fonts substituted with much wider glyphs
