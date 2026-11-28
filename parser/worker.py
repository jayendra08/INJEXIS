from __future__ import annotations

import json
import sys
from pathlib import Path

import fitz
from docx import Document
from openpyxl import load_workbook

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".csv", ".xlsx"}
MAX_INPUT_BYTES = 25 * 1024 * 1024
MAX_TEXT_CHARS = 45_000
MAX_PAGES = 100
MAX_FINDINGS = 40


def emit(text: str = "", error: str | None = None, layout_findings=None, metadata=None) -> None:
    print(json.dumps({
        "text": text[:MAX_TEXT_CHARS],
        "error": error,
        "layout_findings": (layout_findings or [])[:MAX_FINDINGS],
        "metadata": metadata or {},
    }, ensure_ascii=True))


def _pdf_metadata(doc) -> dict[str, str]:
    source = doc.metadata or {}
    result = {"format": "PDF", "page_count": str(doc.page_count)}
    for key in ("title", "author", "creator", "producer", "creationDate", "modDate"):
        value = source.get(key)
        if value:
            result[key] = str(value).replace("\x00", "")[:200]
    return result


def _near_white(color: int) -> bool:
    red = (color >> 16) & 255
    green = (color >> 8) & 255
    blue = color & 255
    return red >= 240 and green >= 240 and blue >= 240


def _dark_fill_rects(page):
    fills = []
    for drawing in page.get_drawings()[:5000]:
        color = drawing.get("fill")
        rect = drawing.get("rect")
        if not color or len(color) < 3 or rect is None:
            continue
        luminance = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]
        if luminance < 0.45:
            fills.append(rect)
    return fills


def _has_dark_fill_behind(span_bbox, dark_fills) -> bool:
    box = fitz.Rect(span_bbox)
    area = max(0.0, box.width) * max(0.0, box.height)
    if area <= 0:
        return False
    for fill_rect in dark_fills:
        if not fill_rect.intersects(box):
            continue
        overlap = fill_rect & box
        if max(0.0, overlap.width) * max(0.0, overlap.height) / area >= 0.75:
            return True
    return False


def _pdf_extract_and_inspect(path: Path):
    text_chunks = []
    findings = []
    metadata = {}
    with fitz.open(path) as pdf:
        metadata = _pdf_metadata(pdf)
        if getattr(pdf, "is_repaired", False):
            findings.append("PDF structure was repaired while opening; review manually.")
        if getattr(pdf, "needs_pass", False):
            findings.append("PDF is password-protected; text/layout checks are incomplete.")
            return "", findings, metadata, "Password-protected PDF requires manual review."

        try:
            catalog = pdf.xref_object(pdf.pdf_catalog(), compressed=True)
            for key in ("/OpenAction", "/AA", "/JavaScript", "/JS"):
                if key in catalog:
                    findings.append(f"PDF catalog contains active-content key {key}; review manually.")
        except Exception:
            findings.append("PDF catalog could not be fully inspected; review manually.")

        if pdf.page_count > MAX_PAGES:
            findings.append(f"PDF has {pdf.page_count} pages; layout checks cover only the first {MAX_PAGES}.")

        remaining = MAX_TEXT_CHARS
        for page_number in range(min(pdf.page_count, MAX_PAGES)):
            page = pdf.load_page(page_number)
            page_text = page.get_text("text")[:remaining]
            text_chunks.append(page_text)
            remaining -= len(page_text)

            try:
                structured = page.get_text("dict", flags=fitz.TEXTFLAGS_TEXT)
                page_rect = page.rect
                dark_fills = _dark_fill_rects(page)
                tiny_count = 0
                white_count = 0
                off_page_count = 0
                for block in structured.get("blocks", []):
                    if block.get("type") != 0:
                        continue
                    for line in block.get("lines", []):
                        for span in line.get("spans", []):
                            content = str(span.get("text", "")).strip()
                            if not content:
                                continue
                            size = float(span.get("size", 0) or 0)
                            if 0 < size < 4.5 and len(content) >= 4:
                                tiny_count += 1
                            color = span.get("color")
                            bbox = span.get("bbox")
                            if isinstance(color, int) and _near_white(color) and len(content) >= 2:
                                if not bbox or not _has_dark_fill_behind(bbox, dark_fills):
                                    white_count += 1
                            if bbox and len(bbox) == 4:
                                x0, y0, x1, y1 = map(float, bbox)
                                area = max(0.0, x1-x0) * max(0.0, y1-y0)
                                if area > 0:
                                    visible_w = max(0.0, min(x1, page_rect.x1)-max(x0, page_rect.x0))
                                    visible_h = max(0.0, min(y1, page_rect.y1)-max(y0, page_rect.y0))
                                    if (visible_w * visible_h) / area < 0.5:
                                        off_page_count += 1
                page_label = page_number + 1
                if tiny_count:
                    findings.append(f"PDF page {page_label}: {tiny_count} very-small-text span(s) under 4.5 pt.")
                if white_count:
                    findings.append(f"PDF page {page_label}: {white_count} white/near-white text span(s).")
                if off_page_count:
                    findings.append(f"PDF page {page_label}: {off_page_count} text span(s) mostly outside page bounds.")
            except Exception:
                findings.append(f"PDF page {page_number + 1}: layout metadata could not be fully inspected.")
            if remaining <= 0:
                break

    unique_findings = list(dict.fromkeys(findings))
    if len(unique_findings) > MAX_FINDINGS:
        unique_findings = unique_findings[:MAX_FINDINGS-1] + ["Additional layout findings omitted; review the document manually."]
    return "\n".join(text_chunks)[:MAX_TEXT_CHARS], unique_findings, metadata, None


def _docx_extract(path: Path) -> str:
    doc = Document(str(path))
    chunks = [paragraph.text for paragraph in doc.paragraphs]
    for table in doc.tables[:100]:
        for row in table.rows[:500]:
            chunks.append(" | ".join(cell.text for cell in row.cells[:30]))
            if sum(map(len, chunks)) >= MAX_TEXT_CHARS:
                break
        if sum(map(len, chunks)) >= MAX_TEXT_CHARS:
            break
    return "\n".join(chunks)[:MAX_TEXT_CHARS]


def _xlsx_extract(path: Path) -> str:
    workbook = load_workbook(path, read_only=True, data_only=True)
    chunks = []
    try:
        for sheet in workbook.worksheets[:12]:
            chunks.append(f"Sheet: {sheet.title}")
            for row in sheet.iter_rows(max_row=300, max_col=30, values_only=True):
                values = [str(value) if value is not None else "" for value in row]
                if any(values):
                    chunks.append(" | ".join(values))
                if sum(map(len, chunks)) >= MAX_TEXT_CHARS:
                    break
            if sum(map(len, chunks)) >= MAX_TEXT_CHARS:
                break
    finally:
        workbook.close()
    return "\n".join(chunks)[:MAX_TEXT_CHARS]


def extract(path: Path):
    extension = path.suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file extension")
    if not path.is_file() or path.stat().st_size > MAX_INPUT_BYTES:
        raise ValueError("Input is missing or exceeds the parser size limit")

    if extension == ".pdf":
        return _pdf_extract_and_inspect(path)
    if extension == ".docx":
        return _docx_extract(path), [], {"format": "DOCX"}, None
    if extension in {".txt", ".csv"}:
        return path.read_text(encoding="utf-8", errors="replace")[:MAX_TEXT_CHARS], [], {"format": extension[1:].upper()}, None
    return _xlsx_extract(path), [], {"format": "XLSX"}, None


if __name__ == "__main__":
    try:
        if len(sys.argv) != 2:
            raise ValueError("Expected one input file")
        text, findings, metadata, error = extract(Path(sys.argv[1]))
        emit(text, error, findings, metadata)
    except Exception as exc:
        emit(error=f"Document parser failed ({type(exc).__name__}); review manually")
