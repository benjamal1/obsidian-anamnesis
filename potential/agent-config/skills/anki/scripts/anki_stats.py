#!/usr/bin/env python3
"""Read-only Anki stats: retention, Again rate, time, leeches, problem cards, weak topics (stdlib only).

    anki_stats.py                                  # whole collection, last 30 days
    anki_stats.py --tag "#Biochemistry" --days 90
    anki_stats.py --deck Notes --topic-depth 3 --json

The script copies the collection to a temp folder and reads the copy, so Anki can stay open
and the live file is never touched. Retention follows Search Stats Extended's "true retention":
the pass rate on review-type reviews, split by young (<21 day interval) and mature cards.
"""
import argparse
import json
import re
import shutil
import sqlite3
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path

DEFAULT_COLLECTION = Path.home() / "Library/Application Support/Anki2/User 1/collection.anki2"
MATURE_DAYS = 21
REVIEW_TYPE = 1
AGAIN = 1
DAY_MS = 86_400_000
FIELD_SEP = "\x1f"
SUSPENDED_QUEUE = -1
NEW_TYPE = 0
TOPIC_PREFIX = "#"
LEECH_TAG = "leech"
MIN_TOPIC_REVIEWS = 20
HTML_TAG = re.compile(r"<[^>]+>")


@dataclass
class Card:
    id: int
    deck: str
    tags: list
    text: str
    ivl: int
    lapses: int
    queue: int
    type: int
    stability: float | None
    difficulty: float | None


@dataclass
class Review:
    cid: int
    ease: int
    last_ivl: int
    ms: int
    type: int


def copy_collection(path, workdir):
    for suffix in ("", "-wal"):
        source = Path(f"{path}{suffix}")
        if source.exists():
            shutil.copy2(source, Path(workdir) / f"collection.anki2{suffix}")
    return sqlite3.connect(Path(workdir) / "collection.anki2")


def has_prefix(name, prefix):
    name, prefix = name.lower(), prefix.lower()
    return name == prefix or name.startswith(prefix + "::")


def load_cards(con, deck=None, tag=None):
    decks = {did: name.replace(FIELD_SEP, "::") for did, name in con.execute("select id, name from decks")}
    rows = con.execute("select c.id, c.did, c.odid, c.ivl, c.lapses, c.queue, c.type, c.data, n.tags, n.flds"
                       " from cards c join notes n on n.id = c.nid")
    cards = []
    for cid, did, odid, ivl, lapses, queue, ctype, data, tags, fields in rows:
        deck_name = decks.get(odid or did, "")
        tag_list = tags.split()
        if deck and not has_prefix(deck_name, deck):
            continue
        if tag and not any(has_prefix(t, tag) for t in tag_list):
            continue
        memory = json.loads(data) if data.startswith("{") else {}
        text = HTML_TAG.sub(" ", fields.split(FIELD_SEP)[0]).replace("&nbsp;", " ")
        cards.append(Card(cid, deck_name, tag_list, " ".join(text.split()), ivl, lapses, queue, ctype,
                          memory.get("s"), memory.get("d")))
    return cards


def load_reviews(con, card_ids, since_ms):
    rows = con.execute("select cid, ease, lastIvl, time, type from revlog where id >= ? and ease > 0", (since_ms,))
    return [Review(*row) for row in rows if row[0] in card_ids]


def rate(passed, total):
    return round(passed / total, 3) if total else None


def retention(reviews):
    graded = [r for r in reviews if r.type == REVIEW_TYPE]
    return rate(sum(r.ease > AGAIN for r in graded), len(graded))


def mean(values):
    values = [v for v in values if v is not None]
    return round(sum(values) / len(values), 2) if values else None


def topic(tags, depth):
    topics = [t for t in tags if t.startswith(TOPIC_PREFIX)]
    return "::".join(topics[0].split("::")[:depth]) if topics else None


def summarize(cards, reviews, top=20, topic_depth=3):
    by_card = {}
    for review in reviews:
        by_card.setdefault(review.cid, []).append(review)
    graded = [r for r in reviews if r.type == REVIEW_TYPE]
    seen = [c for c in cards if c.type != NEW_TYPE]

    def problem_score(card):
        own = by_card.get(card.id, [])
        return card.lapses, sum(r.ease == AGAIN for r in own)

    problems = sorted((c for c in seen if c.lapses or by_card.get(c.id)), key=problem_score, reverse=True)[:top]
    topics = {}
    for card in seen:
        name = topic(card.tags, topic_depth)
        if name:
            topics.setdefault(name, []).extend(by_card.get(card.id, []))
    weak_topics = sorted(
        ({"topic": name, "reviews": len(rs), "retention": retention(rs),
          "again_rate": rate(sum(r.ease == AGAIN for r in rs), len(rs))}
         for name, rs in topics.items() if len(rs) >= MIN_TOPIC_REVIEWS and retention(rs) is not None),
        key=lambda t: t["retention"])[:top]
    return {
        "cards": len(cards),
        "new": sum(c.type == NEW_TYPE for c in cards),
        "suspended": sum(c.queue == SUSPENDED_QUEUE for c in cards),
        "leeches": sum(LEECH_TAG in (t.lower() for t in c.tags) for c in cards),
        "reviews": len(reviews),
        "retention": retention(reviews),
        "retention_young": retention([r for r in graded if r.last_ivl < MATURE_DAYS]),
        "retention_mature": retention([r for r in graded if r.last_ivl >= MATURE_DAYS]),
        "again_rate": rate(sum(r.ease == AGAIN for r in reviews), len(reviews)),
        "seconds_per_review": round(sum(r.ms for r in reviews) / 1000 / len(reviews), 1) if reviews else None,
        "minutes_total": round(sum(r.ms for r in reviews) / 60_000),
        "mean_stability_days": mean(c.stability for c in seen),
        "mean_difficulty": mean(c.difficulty for c in seen),
        "problem_cards": [
            {"id": c.id, "lapses": c.lapses, "again_in_window": problem_score(c)[1], "leech": LEECH_TAG in c.tags,
             "topic": topic(c.tags, topic_depth), "text": c.text[:120]} for c in problems],
        "weak_topics": weak_topics,
    }


def render(stats, days):
    lines = [f"Cards {stats['cards']} | new {stats['new']} | suspended {stats['suspended']} | leeches {stats['leeches']}",
             f"Last {days} days: {stats['reviews']} reviews, {stats['minutes_total']} min, "
             f"{stats['seconds_per_review']} s/review",
             f"True retention {stats['retention']} (young {stats['retention_young']}, "
             f"mature {stats['retention_mature']}) | Again rate {stats['again_rate']}",
             f"FSRS mean stability {stats['mean_stability_days']} d | mean difficulty {stats['mean_difficulty']}",
             "", "Problem cards (lapses, Again in window):"]
    lines += [f"  {c['lapses']:>3} {c['again_in_window']:>3} {'L' if c['leech'] else ' '} {c['id']}  {c['text']}"
              for c in stats["problem_cards"]]
    lines += ["", f"Weakest topics (>= {MIN_TOPIC_REVIEWS} reviews):"]
    lines += [f"  {t['retention']:.2f} ret | {t['again_rate']:.2f} again | {t['reviews']:>5} rev  {t['topic']}"
              for t in stats["weak_topics"]]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--collection", default=DEFAULT_COLLECTION, type=Path)
    parser.add_argument("--deck", help="deck name; includes subdecks")
    parser.add_argument("--tag", help="tag; includes child tags (A::B)")
    parser.add_argument("--days", type=int, default=30)
    parser.add_argument("--top", type=int, default=20)
    parser.add_argument("--topic-depth", type=int, default=3)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    if not args.collection.exists():
        raise SystemExit(f"error: collection not found: {args.collection}")
    with tempfile.TemporaryDirectory() as workdir:
        con = copy_collection(args.collection, workdir)
        cards = load_cards(con, args.deck, args.tag)
        since_ms = int(time.time() * 1000) - args.days * DAY_MS
        reviews = load_reviews(con, {c.id for c in cards}, since_ms)
        con.close()
    stats = summarize(cards, reviews, args.top, args.topic_depth)
    print(json.dumps(stats, indent=2) if args.json else render(stats, args.days))


if __name__ == "__main__":
    main()
