---
name: office-pptx
description: Create, read, edit, and visually verify PowerPoint presentations (.pptx) using open-source tools (python-pptx, markitdown, LibreOffice, pdftoppm). Use whenever the user asks to build, update, or extract content from slide decks.
license: MIT
---

# PowerPoint Presentations (`.pptx`) — Open-Source Workflow

Use `python-pptx`, `markitdown`, and LibreOffice rendering to produce clean, visually verified slide decks.

## Tool Selection

| Task | Recommended Open-Source Tool | License |
|------|------------------------------|---------|
| Extract slide text & notes | `markitdown` or `python-pptx` | MIT |
| Create or modify `.pptx` decks | `python-pptx` | MIT |
| Convert `.pptx` → `.pdf` → PNG slides | `soffice --headless --convert-to pdf` + `pdftoppm` | MPL-2.0 / GPL |
| Generate charts for slides | `matplotlib` / `seaborn` (export high-DPI PNG/SVG) | PSF / BSD |

## 1. Reading Existing Presentations

```python
from pptx import Presentation

prs = Presentation("deck.pptx")
for idx, slide in enumerate(prs.slides, start=1):
    print(f"=== Slide {idx} ===")
    for shape in slide.shapes:
        if shape.has_text_frame:
            print(shape.text_frame.text)
    if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
        notes = slide.notes_slide.notes_text_frame.text.strip()
        if notes:
            print(f"[Notes] {notes}")
```

## 2. Creating Clean Slide Decks (`python-pptx`)

### Slide Design Principles
- **Widescreen 16:9 canvas:** Explicitly set `prs.slide_width = Inches(13.333)` and `prs.slide_height = Inches(7.5)`.
- **Generous whitespace:** Keep margins >= `0.6 in`, limit each slide to one core message (3–5 short bullets or 1 visual + 2–3 key takeaways), and avoid walls of text.
- **Readable typography:**
  - Slide title: `28–34 pt` bold
  - Section headers / KPI callouts: `20–24 pt`
  - Body text: `14–18 pt` (never below `12 pt` for main body content)
  - Footnotes / sources: `10–11 pt` muted
- **Cohesive palette:** Pick 1 dominant color, 1 accent color, and neutral backgrounds (`#FFFFFF` / `#F8FAFC` for light themes or `#0F172A` / `#1E293B` for dark themes) with strong text contrast (>= 4.5:1).
- **Safe cross-platform fonts:** Use `Liberation Sans`, `DejaVu Sans`, `Carlito`, or `Arial` so LibreOffice renders text with accurate line wrapping.

### Minimal `python-pptx` Pattern

```python
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

slide = prs.slides.add_slide(blank)
title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.7), Inches(1.0))
tf = title_box.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Quarterly Architecture Review"
p.font.name = "Liberation Sans"
p.font.size = Pt(32)
p.font.bold = True
p.font.color.rgb = RGBColor(0x1B, 0x36, 0x5D)

prs.save("deck.pptx")
```

## 3. Editing Template Decks

- Inspect `prs.slide_layouts` and existing slide placeholders (`slide.placeholders`) first before adding freeform textboxes.
- Edit `paragraph.runs[i].text` rather than overwriting `shape.text` when preserving template styling.
- When inserting images, maintain aspect ratio by specifying only `width` **or** `height` (never distort both).

## 4. Mandatory Visual Inspection

Always render every slide to PNG and inspect before finishing:

```bash
soffice --headless --convert-to pdf --outdir /tmp deck.pptx
pdftoppm -png -r 150 /tmp/deck.pdf /tmp/slide
ls -la /tmp/slide*.png
```

Check every slide image for:
- Text overflowing shapes or colliding with footers/images
- Misaligned columns or uneven margins
- Low-contrast text on colored backgrounds
- Clipped charts or blurry low-resolution images (render charts at `dpi=200–300`)
