---
name: paper-decomposition
description: Download open-access academic papers via public APIs (arXiv, Europe PMC, OpenAlex, Unpaywall) and decompose paper PDFs and supplementary files (.xlsx, .csv, .tsv, .docx, .zip) into structured Markdown, tables, figures, and metadata using open-source tools (Docling, MarkItDown, pdfplumber, poppler). Use for local, platform-independent scientific paper parsing.
license: MIT
---

# Academic Paper Acquisition & Decomposition — Open-Source Workflow

Acquire open-access papers via public scholarly APIs and parse PDFs plus supplementary datasets into structured, LLM-ready Markdown, JSON tables, and high-resolution figures — 100% locally with zero proprietary dependencies.

## Tool Selection

| Stage | Recommended Open-Source Tool | License |
|-------|------------------------------|---------|
| Find open-access full-text URLs | arXiv API, Europe PMC REST API, OpenAlex API, Unpaywall API | Public APIs |
| High-accuracy academic PDF → Markdown/JSON (layout, tables, formulas) | **IBM `docling`** (`pip install docling`) | MIT |
| Fast lightweight PDF/Office → Markdown | **Microsoft `markitdown`** or `pymupdf4llm` | MIT / AGPL |
| Table extraction fallback | `pdfplumber` | MIT |
| Extract embedded images / render pages | `pdfimages -png` & `pdftoppm -png -r 200` (`poppler-utils`) | GPL |
| Parse supplementary spreadsheets/tables | `openpyxl`, `pandas` / `polars` | MIT / BSD |

## 1. Open-Access Paper Download (Respectful & Legal)

Only download papers from legal open-access sources (arXiv, PMC/Europe PMC Open Access subset, author-posted OA repositories indexed by OpenAlex/Unpaywall) and include a polite `User-Agent` header:

```bash
# arXiv PDF by ID
curl -fL -A "opencode-research/1.0" "https://arxiv.org/pdf/2401.00001.pdf" -o paper.pdf

# Europe PMC full-text XML by PMCID
curl -fL "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC1234567/fullTextXML" -o paper.xml

# OpenAlex OA lookup by DOI (returns best_oa_location.pdf_url)
curl -fsSL "https://api.openalex.org/works/https://doi.org/10.1038/s41586-021-03819-2" | jq '.best_oa_location.pdf_url'
```

Always check the paper's license (e.g., `CC-BY-4.0`) before redistributing text or figures.

## 2. Structured Paper Decomposition

### Option A — Deep Layout & Table Parsing with IBM Docling (Recommended for Papers)

```python
from pathlib import Path
from docling.document_converter import DocumentConverter

converter = DocumentConverter()
result = converter.convert("paper.pdf")

out_dir = Path("parsed_paper")
out_dir.mkdir(exist_ok=True)
(out_dir / "paper.md").write_text(result.document.export_to_markdown(), encoding="utf-8")

# Export extracted tables individually to CSV
for idx, table in enumerate(result.document.tables, start=1):
    df = table.export_to_dataframe()
    df.to_csv(out_dir / f"table_{idx}.csv", index=False)
```

### Option B — Lightweight Fallback (`pdfplumber` + `poppler`)

When `docling` is not installed or a fast script is preferred:

```bash
# Render pages for figure inspection
mkdir -p parsed_paper/pages parsed_paper/images
pdftoppm -png -r 200 paper.pdf parsed_paper/pages/page
pdfimages -png paper.pdf parsed_paper/images/fig
```

```python
import json
from pathlib import Path
import pdfplumber

pages_out = []
with pdfplumber.open("paper.pdf") as pdf:
    for i, page in enumerate(pdf.pages, start=1):
        pages_out.append({
            "page": i,
            "text": page.extract_text() or "",
            "tables": page.extract_tables() or [],
        })

Path("parsed_paper/pages.json").write_text(json.dumps(pages_out, indent=2, ensure_ascii=False), encoding="utf-8")
```

## 3. Supplementary File Inspection

For `.zip` archives, always inspect paths before extracting (guard against Zip Slip / `..` traversal), then summarize every supplementary `.xlsx`, `.csv`, `.tsv`, or `.docx` with sheet names, row/column counts, column names, and sample rows into a `manifest.json` so downstream analysis can cite exact file, sheet, and row provenance.

## 4. Citation & Evidence Provenance

When extracting claims or measurements from a decomposed paper:
- Record exact `source_file`, `page_number` (or `sheet_name` + `row_index`), `section_heading`, and a verbatim short quote.
- Never infer numbers from low-resolution plots without stating they are visual approximations.
