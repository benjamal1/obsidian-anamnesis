"""Pure helpers for write_lesson.py: source specs, slide extraction, learner context, reply parsing."""
import re
import subprocess
from pathlib import Path

RENDER_DPI = "100"
SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
FILE_MARKER = re.compile(r"^<<<FILE (.+?)>>>\s*$", re.MULTILINE)
GAPS_LINE = re.compile(r"^\s*GAPS:\s*(\d+)\s*$", re.MULTILINE)
GAP_ITEM = re.compile(r"^\s*(?:\d+\.\s*)?line\s+\d+", re.IGNORECASE | re.MULTILINE)
FENCE_OPEN = re.compile(r"^```(?:markdown|md)?\s*$")
LESSON_NUMBER = re.compile(r"^(\d+)-")
OBSIDIAN_MARKDOWN_SEARCH_DEPTH = 5


class SourceError(ValueError):
    pass


# ---------- source specs ----------

def parse_pages(spec):
    """'3-5,9' -> [3, 4, 5, 9]."""
    pages = []
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            start, end = (int(value) for value in part.split("-", 1))
            if start < 1 or end < start:
                raise SourceError(f"bad page range {part!r}")
            pages.extend(range(start, end + 1))
        else:
            page = int(part)
            if page < 1:
                raise SourceError(f"bad page {part!r}")
            pages.append(page)
    if not pages:
        raise SourceError(f"no pages in {spec!r}")
    return list(dict.fromkeys(pages))


def parse_source(spec):
    """'slides/deck.pdf:3-5' -> (Path, [3, 4, 5]). The colon split is on the last colon."""
    path, sep, pages = spec.rpartition(":")
    if not sep or not path:
        raise SourceError(f"source must look like file.pdf:pages, got {spec!r}")
    return Path(path).expanduser(), parse_pages(pages)


# ---------- slide extraction ----------

def page_count(pdf):
    out = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True, check=True).stdout
    match = re.search(r"^Pages:\s+(\d+)", out, re.MULTILINE)
    if not match:
        raise SourceError(f"cannot read page count of {pdf}")
    return int(match.group(1))


def extract_pages(pdf, pages, image_dir):
    """Render each page to PNG and extract its text. Returns [(label, image_path, text)]."""
    if not pdf.is_file():
        raise SourceError(f"PDF not found: {pdf}")
    total = page_count(pdf)
    out_of_range = [page for page in pages if page > total]
    if out_of_range:
        raise SourceError(f"{pdf.name} has {total} pages; asked for {out_of_range}")
    extracted = []
    for page in pages:
        label = f"{pdf.stem} p{page}"
        base = image_dir / f"{pdf.stem}-p{page:03d}"
        subprocess.run(["pdftoppm", "-singlefile", "-r", RENDER_DPI, "-png", "-f", str(page), "-l", str(page), str(pdf), str(base)],
                       check=True, capture_output=True)
        text = subprocess.run(["pdftotext", "-layout", "-f", str(page), "-l", str(page), str(pdf), "-"],
                              capture_output=True, text=True, check=True).stdout.strip()
        extracted.append((label, base.with_suffix(".png"), text))
    return extracted


def slide_text_block(extracted):
    return "\n\n".join(f"--- {label} ---\n{text or '(no extractable text; see the image)'}" for label, _, text in extracted)


def source_files_block(paths):
    if not paths:
        return "None."
    blocks = []
    for path in paths:
        path = Path(path).expanduser()
        if not path.is_file():
            raise SourceError(f"source file not found: {path}")
        blocks.append(f"--- {path.name} ---\n```\n{path.read_text(encoding='utf-8', errors='replace')}\n```")
    return "\n\n".join(blocks)


def source_links(pdfs):
    names = list(dict.fromkeys(pdf.name for pdf in pdfs))
    return "\n".join(f'  - "[[{name}]]"' for name in names) if names else "  []"


# ---------- learner context ----------

def frontmatter_title(text):
    match = re.search(r"^title:\s*(.+)$", text, re.MULTILINE)
    return match.group(1).strip().strip('"').strip("'") if match else None


def abstract_line(text):
    match = re.search(r"^> \[!abstract\][^\n]*\n> (.+)$", text, re.MULTILINE)
    return match.group(1).strip() if match else ""


def known_notes(atomic_dir, exclude_source):
    """One line per existing atomic note not created by the lesson being (re)written."""
    if not atomic_dir.is_dir():
        return "None (this is the first lesson with atomic notes)."
    lines = []
    for note in sorted(atomic_dir.glob("*.md")):
        text = note.read_text(encoding="utf-8")
        if f"[[{exclude_source}]]" in text.split("\n---", 1)[0]:
            continue
        title = frontmatter_title(text) or note.stem
        summary = abstract_line(text)
        lines.append(f"- [[{note.stem}|{title}]]" + (f" — {summary}" if summary else ""))
    return "\n".join(lines) if lines else "None yet."


def previous_lesson(lessons_dir, number):
    """Full text of the highest-numbered lesson below `number`, if any."""
    if not lessons_dir.is_dir():
        return "None (this is the first lesson)."
    earlier = []
    for path in lessons_dir.glob("*.md"):
        match = LESSON_NUMBER.match(path.name)
        if match and int(match.group(1)) < number:
            earlier.append((int(match.group(1)), path))
    if not earlier:
        return "None (this is the first lesson)."
    return max(earlier)[1].read_text(encoding="utf-8")


def find_obsidian_markdown(start_dir):
    """Locate the obsidian-markdown skill: user skill dirs first, then the vault's .agents/skills."""
    home = Path.home()
    for base in (home / ".claude/skills", home / ".agents/skills", home / ".codex/skills"):
        candidate = base / "obsidian-markdown/SKILL.md"
        if candidate.is_file():
            return candidate
    vault = next((folder for folder in [start_dir.resolve(), *start_dir.resolve().parents] if (folder / ".obsidian").is_dir()), None)
    if vault is None:
        return None
    for depth in range(OBSIDIAN_MARKDOWN_SEARCH_DEPTH + 1):
        pattern = "/".join(["*"] * depth + [".agents/skills/obsidian-markdown/SKILL.md"])
        for candidate in vault.glob(pattern):
            return candidate
    return None


# ---------- reply parsing ----------

def _strip_wrapping_fence(body):
    lines = body.strip("\n").split("\n")
    if len(lines) >= 2 and FENCE_OPEN.match(lines[0]) and lines[-1].strip() == "```":
        lines = lines[1:-1]
    return "\n".join(lines).strip("\n") + "\n"


def parse_files(reply):
    """Split an agent reply into {'lesson': text, 'atomic/<slug>.md': text, ...}."""
    markers = list(FILE_MARKER.finditer(reply))
    if not markers:
        raise ValueError("reply has no <<<FILE ...>>> markers")
    files = {}
    for index, marker in enumerate(markers):
        key = marker.group(1).strip()
        end = markers[index + 1].start() if index + 1 < len(markers) else len(reply)
        body = _strip_wrapping_fence(reply[marker.end():end])
        if key != "lesson":
            slug = key.removeprefix("atomic/").removesuffix(".md")
            if not key.startswith("atomic/") or not key.endswith(".md") or not SLUG.fullmatch(slug):
                raise ValueError(f"bad file marker {key!r}; expected 'lesson' or 'atomic/<dash-case-slug>.md'")
        if key in files:
            raise ValueError(f"duplicate file marker {key!r}")
        files[key] = body
    if "lesson" not in files:
        raise ValueError("reply has no <<<FILE lesson>>> section")
    if not files["lesson"].startswith("---\n"):
        raise ValueError("lesson does not start with YAML frontmatter")
    return files


def number_lines(text):
    return "\n".join(f"{index:4d} | {line}" for index, line in enumerate(text.split("\n"), start=1))


def gap_count(review):
    """Count from the final 'GAPS: n' line; fall back to counting 'line N' items."""
    matches = GAPS_LINE.findall(review)
    if matches:
        return int(matches[-1])
    return len(GAP_ITEM.findall(review))


def fill(template, values):
    for key, value in values.items():
        template = template.replace("{{" + key + "}}", value)
    leftover = re.findall(r"\{\{[A-Z_]+\}\}", template)
    if leftover:
        raise ValueError(f"unfilled placeholders: {sorted(set(leftover))}")
    return template
