#!/usr/bin/env python3
"""Build a Markdown index of every skill: by function, by source, with files,
dependencies, 30-day usage, and the current auto-invocation setting.

Usage: skills-index.py [--out PATH] [--days N]
Default output: the vault note 01 PROJECTS/agent-config/Skills Index.md.

Source comes from references/skill-sources.json, then a skill's LICENSE.md.
Usage counts come from local Claude, Codex, and Pi transcripts.
"""

import argparse
import json
import re
import time
from collections import Counter, defaultdict
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SKILLS = REPO / "skills"
SOURCES = json.loads((REPO / "references/skill-sources.json").read_text())
VAULTS = (Path.home() / "BJsObsidianVault", Path.home() / "nextcloud/BJsObsidianVault")
SKIP_DIRS = {"synced"}
TRANSCRIPT_ROOTS = (
    (Path.home() / ".claude/projects", "**/*.jsonl"),
    (Path.home() / ".codex/sessions", "*/*/*/*.jsonl"),
    (Path.home() / ".pi/agent/sessions", "*/*.jsonl"),
)
BINARIES = ("yt-dlp", "ffmpeg", "pandoc", "python3", "uv", "node", "npx", "bun", "jq", "curl", "gh", "git",
            "playwright", "whisper", "pdftoppm", "tesseract", "mineru", "obsidian-cli", "anki", "sqlite3",
            "tmux", "ssh", "docker", "libreoffice", "soffice", "macwhisper", "ia")
DESC_CHARS = 110

# Function groups, matched against the skill name in order; the first match wins.
FUNCTIONS = [
    ("Working style and judgment", r"^(i-have-adhd|interview-me|karpathy|clean-code|ponytail|first-principles|discernment|caveman|show-me|prune|code-simplification|constraint|constraints)"),
    ("Planning and specs", r"(spec|plan|grill|idea|prd|ticket|issue|triage|wayfinder|research$|search-first|prototype|zoom|design-an|architecture)"),
    ("Building and debugging", r"(^build$|implement|tdd|^test|debug|fix|refactor|incremental|source-driven|read-the-damn|codebase|typesafe|sql|data-analyst|api-|frontend|performance|deprecation|security)"),
    ("Review and quality", r"(review|quality|verify|observab|evidence|testing-boss)"),
    ("Git and delivery", r"(git|worktree|^mr$|^ship|^ci$|pr-|merge|conflict|release|launch)"),
    ("Sessions and context", r"(session|handoff|handing|compact|context|summar|board|notify|time-estimate|rulebook|watchdog|end-)"),
    ("Docs and writing", r"(write|writing|prose|humaniz|document|doc$|^doc|readme|adr|letter|career|speedwriting|feynman|explain|agni|prompt|diagram|visual|canvas$)"),
    ("Learning and teaching", r"(teach|tutor|mastery|anki|concept|learn|lesson)"),
    ("Notes, vault, transcripts", r"(obsidian|vault|note|transcript|macwhisper|seminar|lecture|json-canvas|defuddle|pdf-to|canvas-class|meeting)"),
    ("Research and science", r"(scientific|citation|fact-check|academic|matplotlib|critical)"),
    ("Media and files", r"(youtube|video|pdf|ocr|docx|pptx|xlsx|ia$|image)"),
    ("Automation (n8n)", r"^n8n"),
    ("Design and UI", r"(ui-|ux|design)"),
    ("Skill and harness authoring", r"(skill|harness|agent|rule)"),
]


def frontmatter(text: str) -> dict:
    match = re.match(r"^---\n(.*?)\n---", text, re.S)
    data = {}
    for line in (match.group(1).splitlines() if match else []):
        key, sep, value = line.partition(":")
        if sep and not line.startswith(" "):
            data[key.strip()] = value.strip().strip('"')
    return data


def source_of(name: str, folder: Path) -> str:
    if name in SOURCES:
        return SOURCES[name]
    license_file = folder / "LICENSE.md"
    if license_file.exists():
        first = next((l.strip("# ").strip() for l in license_file.read_text().splitlines() if l.strip()), "")
        return f"Third-party, see LICENSE.md ({first[:40]})"
    return "Personal or unverified"


OVERRIDES = {"deliver": "Git and delivery", "diagnosing-bugs": "Building and debugging", "drive-fleet": "Sessions and context",
             "jira": "Planning and specs", "wait-what": "Working style and judgment", "wizard": "Building and debugging"}


def function_of(name: str) -> str:
    if name in OVERRIDES:
        return OVERRIDES[name]
    return next((group for group, pattern in FUNCTIONS if re.search(pattern, name)), "Other")


def dependencies(folder: Path, names: set[str], own: str) -> tuple[list[str], list[str]]:
    text = "\n".join(p.read_text(errors="ignore") for p in folder.rglob("*") if p.is_file() and p.suffix in (".md", ".py", ".sh", ".js", ".ts"))
    tools = sorted(b for b in BINARIES if re.search(rf"(?<![\w/.-]){re.escape(b)}(?![\w-])", text))
    skills = sorted(n for n in names if n != own and re.search(rf"`/?{re.escape(n)}`", text))
    return tools, skills


def usage(days: int, names: set[str]) -> Counter:
    """Count explicit invocations: Claude Skill tool calls, and /name or $name typed by the user."""
    cutoff = time.time() - days * 86400
    counts: Counter = Counter()
    typed = re.compile(r"(?:^|\s)[/$](?:skill:)?([a-z0-9][a-z0-9-]+)")
    for root, pattern in TRANSCRIPT_ROOTS:
        for path in root.glob(pattern) if root.is_dir() else []:
            if path.stat().st_mtime < cutoff:
                continue
            for line in path.open(errors="ignore"):
                if '"Skill"' in line:
                    for name in re.findall(r'"name":"Skill","input":\{"skill":"([^"]+)"', line):
                        counts[name.split(":")[-1]] += 1
                if '"user"' in line or "user_message" in line:
                    for name in typed.findall(line[:4000]):
                        if name in names:
                            counts[name] += 1
    return counts


def collect(days: int) -> list[dict]:
    folders = sorted(p for p in SKILLS.iterdir() if p.is_dir() and p.name not in SKIP_DIRS and (p / "SKILL.md").exists())
    names = {p.name for p in folders}
    used = usage(days, names)
    rows = []
    for folder in folders:
        meta = frontmatter((folder / "SKILL.md").read_text(errors="ignore"))
        files = sorted(str(p.relative_to(folder)) for p in folder.rglob("*") if p.is_file() and p.name != ".DS_Store")
        tools, skills = dependencies(folder, names, folder.name)
        desc = meta.get("description", "")
        rows.append({"name": folder.name, "desc": desc if len(desc) <= DESC_CHARS else desc[:DESC_CHARS].rsplit(" ", 1)[0] + "…",
                     "desc_chars": len(desc), "auto": meta.get("disable-model-invocation", "false") == "false",
                     "source": source_of(folder.name, folder), "function": function_of(folder.name),
                     "files": files, "tools": tools, "skills": skills, "used": used.get(folder.name, 0)})
    return rows


def render(rows: list[dict], days: int) -> str:
    auto = [r for r in rows if r["auto"]]
    out = ["---", "tags: [agent-config, skills]", f"updated: {time.strftime('%Y-%m-%d')}", "---", "",
           "# Skills Index", "",
           f"Generated by `~/agent-config/scripts/skills-index.py`. {len(rows)} skills: {len(auto)} auto-invocable, "
           f"{len(rows) - len(auto)} manual-only. Usage counts cover the last {days} days of Claude, Codex, and Pi transcripts.", "",
           f"Auto-invocable descriptions total {sum(r['desc_chars'] for r in auto):,} characters. Claude Code lists only part of them when the total is large, so fewer auto skills means every one is visible.", ""]
    out += ["## By function", ""]
    groups = defaultdict(list)
    for r in rows:
        groups[r["function"]].append(r)
    for group, _ in FUNCTIONS + [("Other", "")]:
        if group not in groups:
            continue
        out += [f"### {group}", "", "| Skill | Auto | Used | Source | What it does |", "| --- | --- | --- | --- | --- |"]
        for r in sorted(groups[group], key=lambda r: (-r["used"], r["name"])):
            out.append(f"| `{r['name']}` | {'yes' if r['auto'] else 'no'} | {r['used']} | {r['source'].split(' (')[0]} | {r['desc'].replace('|', '/')} |")
        out.append("")
    out += ["## By source", ""]
    by_source = defaultdict(list)
    for r in rows:
        by_source[r["source"]].append(r)
    for source in sorted(by_source, key=lambda s: (-len(by_source[s]), s)):
        out += [f"### {source} ({len(by_source[source])})", ""]
        for r in sorted(by_source[source], key=lambda r: r["name"]):
            extra = [f for f in r["files"] if f != "SKILL.md"]
            parts = [f"files: {', '.join(f'`{f}`' for f in extra[:8])}{' …' if len(extra) > 8 else ''}" if extra else "files: SKILL.md only"]
            if r["tools"]:
                parts.append(f"tools: {', '.join(r['tools'])}")
            if r["skills"]:
                parts.append(f"uses skills: {', '.join(f'`{s}`' for s in r['skills'])}")
            out.append(f"- **`{r['name']}`** ({r['function']}). {'; '.join(parts)}")
        out.append("")
    return "\n".join(out)


def default_out() -> Path:
    vault = next((v for v in VAULTS if v.is_dir()), VAULTS[0])
    return vault / "01 PROJECTS/agent-config/Skills Index.md"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", type=Path, default=None)
    parser.add_argument("--days", type=int, default=30)
    parser.add_argument("--json", action="store_true", help="print rows as JSON instead of writing the note")
    args = parser.parse_args()
    rows = collect(args.days)
    if args.json:
        print(json.dumps(rows, indent=1))
        return
    out = args.out or default_out()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(render(rows, args.days))
    print(f"wrote {out} ({len(rows)} skills)")


if __name__ == "__main__":
    main()
