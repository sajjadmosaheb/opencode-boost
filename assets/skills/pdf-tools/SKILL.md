---
name: pdf-tools
description: Read, extract text and tables, merge, split, rotate, watermark, OCR, fill forms, and generate PDF files using open-source tools (pypdf, pdfplumber, pymupdf, reportlab, weasyprint, poppler, ocrmypdf). Use whenever working directly with .pdf files.
license: MIT
---

# PDF Processing & Generation — Open-Source Workflow

Handle reading, manipulation, OCR, and generation of `.pdf` files using standard open-source libraries and CLI tools.

## Tool Selection

| Task | Recommended Open-Source Tool | License |
|------|------------------------------|---------|
| Merge, split, rotate, crop, encrypt/decrypt, metadata | `pypdf` or `qpdf` | BSD / Apache-2.0 |
| Accurate text & table extraction | `pdfplumber` or `pymupdf` (`fitz`) | MIT / AGPL |
| Clean PDF → Markdown for LLMs | `markitdown` or `docling` or `pymupdf4llm` | MIT |
| Render PDF pages to images | `pdftoppm -png -r 150` (`poppler-utils`) | GPL |
| OCR scanned PDFs into searchable PDFs | `ocrmypdf` (`tesseract`) | MPL-2.0 / Apache-2.0 |
| Programmatic PDF generation (layouts, invoices, tables) | `reportlab` or `weasyprint` (HTML/CSS → PDF) | BSD |
| Inspect PDF page count / dimensions | `pdfinfo` (`poppler-utils`) | GPL |

## 1. Reading Text & Tables

```python
import pdfplumber

with pdfplumber.open("input.pdf") as pdf:
    print(f"Pages: {len(pdf.pages)}")
    for i, page in enumerate(pdf.pages, start=1):
        text = page.extract_text() or ""
        tables = page.extract_tables() or []
        print(f"--- Page {i} ({len(tables)} tables) ---")
        print(text[:500])
```

If `extract_text()` returns empty or garbled text, the PDF is likely scanned images — render pages with `pdftoppm` or run OCR:

```bash
ocrmypdf --skip-text input_scanned.pdf output_searchable.pdf
```

## 2. Merging, Splitting & Rotating (`pypdf`)

```python
from pypdf import PdfReader, PdfWriter

# Merge multiple PDFs
writer = PdfWriter()
for path in ["part1.pdf", "part2.pdf"]:
    writer.append(path)
with open("merged.pdf", "wb") as f:
    writer.write(f)

# Extract specific page range (0-indexed)
reader = PdfReader("merged.pdf")
subset = PdfWriter()
for idx in range(0, min(3, len(reader.pages))):
    subset.add_page(reader.pages[idx])
with open("pages_1_to_3.pdf", "wb") as f:
    subset.write(f)
```

## 3. Generating Publication-Quality PDFs

- **HTML/CSS → PDF (`weasyprint`):** Best when you want flexbox/grid layouts, rich typography, RTL/Persian support, or styled reports. Use `@page { size: A4; margin: 16mm; }` in CSS.
- **Programmatic Python (`reportlab`):** Best for deterministic multi-page tables, invoices, and vector graphics with zero browser/HTML engine overhead.
- **DOCX → PDF (`soffice --headless --convert-to pdf`):** Best when maintaining both `.docx` and `.pdf` deliverables from one source.

## 4. Visual & Structural Verification

Always verify page count, dimensions, and rendered appearance after creating or modifying any PDF:

```bash
pdfinfo output.pdf | grep -E "Pages:|Page size:"
pdftoppm -png -r 150 output.pdf /tmp/pdf_page
ls -la /tmp/pdf_page*.png
```

Inspect rendered images for clipped margins, unexpected extra pages, overlapping tables, or font fallback glitches.
