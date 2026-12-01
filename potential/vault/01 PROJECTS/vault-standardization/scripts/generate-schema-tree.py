#!/usr/bin/env python3
"""Render the Schema Registry tree, type table, and property list from Fileclass.

Fileclass is the only source. Its public API (`getSchema`) resolves extends,
excludes, and overrides; this script only formats the result. Obsidian must be
running with the Fileclass plugin enabled.
"""

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

VAULT_NAME = "BJsObsidianVault"
ROOT_CLASS = "entry"
START = "%% fileclass:generated start — do not edit; run scripts/generate-schema-tree.py %%"
END_RE = re.compile(r"%% fileclass:generated end sha256=([0-9a-f]{64}) %%")
NOTE_COLUMN = "Format / meaning"

KNOWN_TYPES = {"Input", "Number", "Boolean", "Date", "Select", "Cycle", "Multi",
               "MultiInput", "File", "MultiFile"}  # field types this vault uses; others fail loudly

FETCH_JS = """(async()=>{const a=app.plugins.plugins.fileclass.api;
const out={};for(const c of await a.listFileClasses()){out[c.name]=await a.getSchema(c.name);}
return JSON.stringify(out);})()"""


def fetch_schemas() -> dict:
    try:
        result = subprocess.run(
            ["obsidian", f"vault={VAULT_NAME}", "eval", f"code={FETCH_JS}"],
            capture_output=True, text=True, timeout=120, check=True,
        )
    except (OSError, subprocess.SubprocessError) as error:
        sys.exit(f"Could not query Fileclass through the Obsidian CLI: {error}")
    text = result.stdout.strip()
    if not text.startswith("=> "):
        sys.exit(f"Unexpected Obsidian CLI output: {text[:300]}")
    return json.loads(text[3:])


def values(field: dict) -> list[str]:
    listed = (field.get("options") or {}).get("valuesList") or {}
    return [str(listed[key]) for key in sorted(listed, key=int)]


def field_signature(field: dict) -> tuple:
    return field["type"], json.dumps(field.get("options") or {}, sort_keys=True)


def describe(field: dict) -> str:
    """One field in Fileclass terms: `name: FieldType [1] valuesList: {a,b}`; `[1]` = required."""
    if field["type"] not in KNOWN_TYPES:
        sys.exit(f"Field type {field['type']!r} on {field['name']!r} has no tree notation yet.")
    options = dict(field.get("options") or {})
    parts = [f"{field['name']}: {field['type']}"]
    if options.pop("required", False):
        parts[0] += " [1]"
    if options.get("sourceType", "ValuesList") == "ValuesList" and "valuesList" in options:
        options.pop("sourceType", None)
        parts.append("valuesList: {" + ",".join(values({"options": {"valuesList": options.pop("valuesList")}})) + "}")
    parts += [f"{key}: {json.dumps(value)}" for key, value in sorted(options.items())]
    return " ".join(parts)


def pinned_value(schema: dict, key: str) -> str | None:
    field = next((f for f in schema["fields"] if f["name"] == key), None)
    choices = values(field) if field else []
    return choices[0] if len(choices) == 1 else None


def own_changes(schema: dict, parent: dict | None) -> tuple[list[dict], list[str]]:
    """Fields this class adds or changes, and fields it drops, relative to its parent."""
    if parent is None:
        return schema["fields"], []
    inherited = {f["name"]: field_signature(f) for f in parent["fields"]}
    names = {f["name"] for f in schema["fields"]}
    changed = [f for f in schema["fields"] if inherited.get(f["name"]) != field_signature(f)]
    dropped = [name for name in inherited if name not in names]
    return changed, dropped


class Tree:
    def __init__(self, schemas: dict):
        self.schemas = schemas
        self.children: dict[str, list[str]] = {}
        for name, schema in schemas.items():
            parent = schema["options"].get("extends") or None
            if parent:
                self.children.setdefault(parent, []).append(name)
        self.warnings: list[str] = []

    def label_key(self, name: str) -> str:
        """The `type` or `subtype` value a class pins, used as its tree label."""
        depth = len(self.schemas[name]["ancestors"])
        return "type" if depth == 1 else "subtype"

    def ordered_children(self, name: str) -> list[str]:
        kids = self.children.get(name, [])
        if not kids:
            return []
        key = self.label_key(kids[0])
        declared = next((values(f) for f in self.schemas[name]["fields"] if f["name"] == key), [])
        labels = {kid: pinned_value(self.schemas[kid], key) for kid in kids}
        found = [labels[k] for k in kids]
        if declared and sorted(declared) != sorted(v for v in found if v):
            self.warnings.append(f"{name}: `{key}` allows {declared} but child classes pin {found}")
        rank = {value: i for i, value in enumerate(declared)}
        return sorted(kids, key=lambda k: (rank.get(labels[k], len(rank)), k))

    def lines(self, name: str, prefix: str = "", last: bool = True, top: bool = True) -> list[str]:
        schema = self.schemas[name]
        parent = self.schemas.get(schema["options"].get("extends") or "")
        changed, dropped = own_changes(schema, parent)
        key = self.label_key(name) if parent else None
        shown = [f for f in changed if not (f["name"] == key and len(values(f)) == 1)]
        if parent:
            pinned = pinned_value(schema, key)
            label = f"{name}  ({key} = {pinned})" if pinned else name
        else:
            label = name
        out = [label if top else f"{prefix}{'└── ' if last else '├── '}{label}"]
        inner = "" if top else prefix + ("    " if last else "│   ")
        kids = self.ordered_children(name)
        rows = [describe(f) for f in shown] + [f"excludes: {n}" for n in dropped]
        for i, row in enumerate(rows):
            joint = "└── " if i == len(rows) - 1 and not kids else "├── "
            out.append(f"{inner}{joint}{row}")
        for i, kid in enumerate(kids):
            out += self.lines(kid, inner, i == len(kids) - 1, top=False)
        return out

    def walk(self, name: str = ROOT_CLASS):
        yield name
        for kid in self.ordered_children(name):
            yield from self.walk(kid)


def type_table(tree: Tree) -> list[str]:
    rows = ["| `type` | allowed `subtype` |", "| --- | --- |"]
    for type_class in tree.ordered_children(ROOT_CLASS):
        type_value = pinned_value(tree.schemas[type_class], "type")
        subtype_field = next(f for f in tree.schemas[type_class]["fields"] if f["name"] == "subtype")
        rows.append(f"| `{type_value}` | {', '.join(values(subtype_field)) or '—'} |")
    return rows


def property_table(tree: Tree, notes: dict[str, str]) -> list[str]:
    seen: dict[str, set[str]] = {}
    for name in tree.walk():
        for field in tree.schemas[name]["fields"]:
            seen.setdefault(field["name"], set()).add(field["type"])
    rows = [f"| Field | Field type | {NOTE_COLUMN} |", "| --- | --- | --- |"]
    for prop, kinds in seen.items():
        if len(kinds) > 1:
            tree.warnings.append(f"`{prop}` has different field types across classes: {sorted(kinds)}")
        rows.append(f"| `{prop}` | {' / '.join(sorted(kinds))} | {notes.get(prop, '')} |")
    for stale in sorted(set(notes) - set(seen)):
        tree.warnings.append(f"Dropped note for `{stale}`: no Fileclass field has that name anymore.")
    return rows


PROPERTY_ROW = re.compile(r"^(\| `[^`]+` \| [^|]+ \|)(.*?)\|$", re.M)


def existing_notes(region: str) -> dict[str, str]:
    notes = {}
    for match in PROPERTY_ROW.finditer(region):
        name = match.group(1).split("`")[1]
        if match.group(2).strip():
            notes[name] = match.group(2).strip()
    return notes


def render(schemas: dict, notes: dict[str, str]) -> tuple[str, list[str]]:
    if ROOT_CLASS not in schemas:
        sys.exit(f"Fileclass has no {ROOT_CLASS!r} class.")
    tree = Tree(schemas)
    body = [
        "### Types and subtypes", "", *type_table(tree), "",
        "### Schema tree", "",
        "Each branch is a fileClass and lists only the fields it **adds or overrides**; everything above it is inherited "
        "through `extends`. `(subtype = class)` is the one-value `valuesList` that identifies the class. "
        "`[1]` = required. Terms are defined in [[Fileclass Terms]].",
        "", "```text", *tree.lines(ROOT_CLASS), "```", "",
        "### Property list", "",
        f"Field and Field type are generated. Only the **{NOTE_COLUMN}** column is hand-written; it is kept across regenerations.",
        "", *property_table(tree, notes),
    ]
    orphans = sorted(set(schemas) - set(tree.walk()))
    if orphans:
        tree.warnings.append(f"Classes not under {ROOT_CLASS}: {orphans}")
    return "\n".join(body), tree.warnings


def split_region(text: str) -> tuple[str, str, str, str | None]:
    start = text.find(START)
    end = END_RE.search(text, start + 1) if start >= 0 else None
    if start < 0 or not end:
        sys.exit("Generated-region markers not found in the target note.")
    inner = text[start + len(START):end.start()].strip("\n")
    return text[:start], inner, text[end.end():], end.group(1)


def digest(text: str) -> str:
    """Hash of the generated part only: the hand-written notes column is ignored."""
    generated_only = PROPERTY_ROW.sub(r"\1|", text)
    return hashlib.sha256(generated_only.encode()).hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("note", type=Path, help="Markdown note containing the generated-region markers")
    parser.add_argument("--check", action="store_true", help="exit 1 if the note is out of date; write nothing")
    parser.add_argument("--force", action="store_true", help="overwrite a region that was edited by hand")
    parser.add_argument("--schemas", type=Path, help="read a saved getSchema JSON dump instead of Obsidian")
    args = parser.parse_args()

    text = args.note.read_text()
    before, inner, after, stored_hash = split_region(text)
    schemas = json.loads(args.schemas.read_text()) if args.schemas else fetch_schemas()
    body, warnings = render(schemas, existing_notes(inner))
    for warning in warnings:
        print(f"warning: {warning}", file=sys.stderr)

    if inner == body:
        print("Up to date.")
        return
    if args.check:
        sys.exit("Out of date with Fileclass.")
    hand_edited = stored_hash != digest(inner)
    if hand_edited and not args.force:
        sys.exit("The generated region was edited by hand (only the notes column survives). "
                 "Move other changes into Fileclass, then rerun with --force.")
    args.note.write_text(f"{before}{START}\n{body}\n%% fileclass:generated end sha256={digest(body)} %%{after}")
    print(f"Updated {args.note}.")


if __name__ == "__main__":
    main()
