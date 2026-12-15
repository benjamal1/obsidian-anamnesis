#!/usr/bin/env python3
"""Write one lesson and its atomic notes, then review and fix the lesson with separate agent calls.

    extract (slide images + text) -> write -> [review -> fix] x rounds

Each agent call sees only what this script passes it. Run records (prompts, replies, reviews)
are kept next to progress.md under runs/<lesson>/ for inspection. Prints a JSON summary on stdout.
"""
import argparse
import json
import shutil
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from agents import AGENTS, AgentError, run_agent  # noqa: E402
import lesson_io as lio  # noqa: E402

PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"
DEFAULT_ROUNDS = 1


def log(message):
    print(f"[write_lesson] {message}", file=sys.stderr, flush=True)


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--topic-dir", required=True, help="topic folder; lessons/ and atomic/ live here")
    parser.add_argument("--progress", required=True, help="the topic's progress.md")
    parser.add_argument("--lesson", required=True, type=int, help="lesson number from progress.md")
    parser.add_argument("--name", required=True, help="dash-case lesson name")
    parser.add_argument("--concepts", required=True, help="what this lesson covers")
    parser.add_argument("--source", action="append", default=[], help="file.pdf:pages, repeatable")
    parser.add_argument("--source-file", action="append", default=[], help="code or text file, repeatable")
    parser.add_argument("--agent", choices=AGENTS, default="claude")
    parser.add_argument("--model", help="model name for the agent CLI (optional)")
    parser.add_argument("--review-agent", choices=AGENTS,
                        help="agent for reviews (default: --agent); a different model catches more gaps")
    parser.add_argument("--rounds", type=int, default=DEFAULT_ROUNDS, help="max review/fix rounds")
    parser.add_argument("--overwrite", action="store_true", help="replace an existing lesson file")
    parser.add_argument("--keep-images", action="store_true")
    args = parser.parse_args()
    if not lio.SLUG.fullmatch(args.name):
        parser.error("--name must be lowercase dash-case")
    if not args.source and not args.source_file:
        parser.error("give at least one --source or --source-file")
    return args


def save(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def remove_own_atomic_notes(atomic_dir, lesson_name):
    """Before rewriting a lesson, delete the atomic notes it created last time."""
    removed = []
    for path in atomic_dir.glob("*.md") if atomic_dir.is_dir() else []:
        frontmatter = path.read_text(encoding="utf-8").split("\n---", 1)[0]
        if f"[[{lesson_name}]]" in frontmatter:
            path.unlink()
            removed.append(str(path))
    return removed


def write_atomic_notes(files, atomic_dir, lesson_name):
    """Write new atomic notes; never overwrite one that belongs to another lesson."""
    written, skipped = [], []
    for key, body in files.items():
        if key == "lesson":
            continue
        path = atomic_dir / key.removeprefix("atomic/")
        if path.exists() and f"[[{lesson_name}]]" not in path.read_text(encoding="utf-8"):
            skipped.append(str(path))
            continue
        save(path, body)
        written.append(str(path))
    return written, skipped


def build_context(args, topic_dir, lesson_name, image_dir):
    sources = [lio.parse_source(spec) for spec in args.source]
    extracted = [item for pdf, pages in sources for item in lio.extract_pages(pdf, pages, image_dir)]
    obsidian_markdown = lio.find_obsidian_markdown(topic_dir)
    if obsidian_markdown is None:
        raise lio.SourceError("obsidian-markdown skill not found; install it (see SKILL.md, Prerequisite)")
    progress = Path(args.progress)
    return {
        "images": [image for _, image, _ in extracted],
        "values": {
            "LESSON_FILE": f"lessons/{lesson_name}.md",
            "LESSON_NAME": lesson_name,
            "CONCEPTS": args.concepts,
            "DATE": date.today().isoformat(),
            "PROGRESS": progress.read_text(encoding="utf-8") if progress.is_file() else "No progress file yet.",
            "KNOWN": lio.known_notes(topic_dir / "atomic", lesson_name),
            "PREVIOUS_LESSON": lio.previous_lesson(topic_dir / "lessons", args.lesson),
            "SOURCE_LINKS": lio.source_links([pdf for pdf, _ in sources]),
            "OBSIDIAN_MARKDOWN": obsidian_markdown.read_text(encoding="utf-8"),
            "IMAGE_LIST": ", ".join(label for label, _, _ in extracted) or "none",
            "SLIDE_TEXT": lio.slide_text_block(extracted) or "None.",
            "SOURCE_FILES": lio.source_files_block(args.source_file),
        },
    }


def call(args, run_dir, step, prompt, images, agent=None):
    agent = agent or args.agent
    model = args.model if agent == args.agent else None
    save(run_dir / f"{step}.prompt.md", prompt)
    log(f"{step}: calling {agent}")
    reply = run_agent(agent, prompt, images, run_dir, model)
    save(run_dir / f"{step}.reply.md", reply)
    return reply


def review_and_fix(args, run_dir, context, lesson_path):
    values, images = context["values"], context["images"]
    review_template = (PROMPTS_DIR / "review.md").read_text(encoding="utf-8")
    fix_template = (PROMPTS_DIR / "fix.md").read_text(encoding="utf-8")
    counts, review = [], ""
    for round_number in range(1, args.rounds + 2):
        text = lesson_path.read_text(encoding="utf-8")
        lesson = lio.number_lines(text)
        agent_review = call(args, run_dir, f"review-{round_number}", lio.fill(review_template, {**values, "LESSON": lesson}), [],
                            args.review_agent)
        review = agent_review
        counts.append(lio.gap_count(review))
        log(f"review {round_number}: {counts[-1]} gaps")
        if counts[-1] == 0 or round_number > args.rounds:
            break
        fix_prompt = lio.fill(fix_template, {**values, "LESSON": lesson, "GAPS": review})
        fixed = lio.parse_files(call(args, run_dir, f"fix-{round_number}", fix_prompt, images))
        save(lesson_path, fixed["lesson"])
    return counts, review


def main():
    args = parse_args()
    topic_dir = Path(args.topic_dir).expanduser().resolve()
    lesson_name = f"{args.lesson:02d}-{args.name}"
    lesson_path = topic_dir / "lessons" / f"{lesson_name}.md"
    if lesson_path.exists() and not args.overwrite:
        sys.exit(f"error: {lesson_path} exists; pass --overwrite to replace it")
    run_dir = Path(args.progress).expanduser().resolve().parent / "runs" / lesson_name
    image_dir = run_dir / "images"
    image_dir.mkdir(parents=True, exist_ok=True)

    try:
        context = build_context(args, topic_dir, lesson_name, image_dir)
        write_prompt = lio.fill((PROMPTS_DIR / "write.md").read_text(encoding="utf-8"), context["values"])
        files = lio.parse_files(call(args, run_dir, "write", write_prompt, context["images"]))
        removed = remove_own_atomic_notes(topic_dir / "atomic", lesson_name) if args.overwrite else []
        save(lesson_path, files["lesson"])
        written, skipped = write_atomic_notes(files, topic_dir / "atomic", lesson_name)
        counts, last_review = review_and_fix(args, run_dir, context, lesson_path)
    except (lio.SourceError, AgentError, ValueError) as error:
        sys.exit(f"error: {error} (run records: {run_dir})")
    finally:
        if not args.keep_images:
            shutil.rmtree(image_dir, ignore_errors=True)

    print(json.dumps({
        "lesson": str(lesson_path),
        "atomic_notes": written,
        "atomic_notes_skipped_existing": skipped,
        "atomic_notes_removed_from_previous_run": removed,
        "gaps_per_review": counts,
        "remaining_gaps": last_review.strip() if counts and counts[-1] else "",
        "run_records": str(run_dir),
    }, indent=2))


if __name__ == "__main__":
    main()
