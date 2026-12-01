#!/usr/bin/env python3
"""Check mechanical publication errors in a teaching workspace (not factual accuracy)."""

import argparse
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote


REQUIRED = ("title", "date", "type", "subtype")
WIKILINK = re.compile(r"\[\[([^\]]+)\]\]")
MARKDOWN_LINK = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
HEADING = re.compile(r"^#{1,6}\s+(.+?)\s*#*\s*$", re.MULTILINE)
FENCE = re.compile(r"^```[^\n]*\n.*?^```\s*$", re.MULTILINE | re.DOTALL)


def vault_for(workspace):
    return next((parent for parent in (workspace, *workspace.parents) if (parent / ".obsidian").is_dir()), workspace)


def check(workspace, new_files):
    vault = vault_for(workspace)
    names = defaultdict(list)
    assets = {}
    for path in vault.rglob("*"):
        if not path.is_file() or ".git" in path.parts:
            continue
        if path.suffix.lower() == ".md":
            names[path.stem.casefold()].append(path)
        elif path.suffix.lower() in {".pdf", ".png", ".jpg", ".jpeg", ".svg", ".webp"}:
            assets[path.name.casefold()] = path
    errors = []
    for path in sorted(workspace.rglob("*.md")):
        raw = path.read_text(encoding="utf-8")
        if not raw.startswith("---\n") or "\n---\n" not in raw[4:]:
            errors.append(f"{path}: missing YAML frontmatter fences")
            continue
        front, body = raw[4:].split("\n---\n", 1)
        props = {key for key in re.findall(r"^([a-z][a-z0-9-]*):", front, re.MULTILINE)}
        missing = set(REQUIRED) - props
        if missing:
            errors.append(f"{path}: missing frontmatter: {', '.join(sorted(missing))}")
        if path in new_files and "schema-version" in props:
            errors.append(f"{path}: new notes must not claim schema-version before schema validation")

        headings = {heading.casefold() for heading in HEADING.findall(FENCE.sub("", body))}
        text = FENCE.sub("", body)
        for link in WIKILINK.findall(text):
            target = link.split("|", 1)[0]
            name, _, section = target.partition("#")
            if not name:
                destination = path
            elif Path(name).suffix.lower() in {".pdf", ".png", ".jpg", ".jpeg", ".svg", ".webp"}:
                destination = assets.get(Path(name).name.casefold())
                if destination is None:
                    errors.append(f"{path}: missing attachment [[{link}]]")
                continue
            elif "/" in name:
                destination = vault / (name.removesuffix(".md") + ".md")
                if not destination.is_file():
                    errors.append(f"{path}: missing wikilink target [[{link}]]")
                    continue
            else:
                candidates = names.get(name.removesuffix(".md").casefold(), [])
                if not candidates:
                    errors.append(f"{path}: missing wikilink target [[{link}]]")
                    continue
                destination = candidates[0]
            if section:
                destination_text = text if destination == path else FENCE.sub("", destination.read_text(encoding="utf-8"))
                destination_headings = headings if destination == path else {h.casefold() for h in HEADING.findall(destination_text)}
                if section.casefold() not in destination_headings:
                    errors.append(f"{path}: [[{link}]] points to no heading (table rows are not headings)")

        for link in MARKDOWN_LINK.findall(text):
            if link.startswith(("https://", "http://", "mailto:", "obsidian://")):
                continue
            target = unquote(link.split("#", 1)[0])
            if target and not (path.parent / target).exists():
                errors.append(f"{path}: missing relative link ({link})")

        table_lines = []
        for line in text.splitlines() + [""]:
            if line.startswith("|"):
                table_lines.append(line)
            elif table_lines:
                counts = Counter(len(re.findall(r"(?<!\\)\|", row)) for row in table_lines)
                if len(counts) > 1:
                    errors.append(f"{path}: table has inconsistent column counts: {dict(counts)}")
                table_lines = []
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("--new", nargs="*", type=Path, default=[], help="new files, relative to workspace, to check for schema-version")
    args = parser.parse_args()
    workspace = args.workspace.expanduser().resolve()
    if not workspace.is_dir():
        parser.error(f"not a directory: {workspace}")
    new_files = {(workspace / path).resolve() for path in args.new}
    errors = check(workspace, new_files)
    if errors:
        print("\n".join(errors))
        raise SystemExit(1)
    print(f"Mechanical checks passed: {workspace}")


if __name__ == "__main__":
    main()
