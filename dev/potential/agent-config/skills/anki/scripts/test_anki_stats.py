import sqlite3
import time

import anki_stats

NOW_MS = int(time.time() * 1000)


def make_collection(path):
    con = sqlite3.connect(path)
    con.executescript("""
        create table decks (id integer, name text);
        create table notes (id integer, tags text, flds text);
        create table cards (id integer, nid integer, did integer, odid integer, ivl integer, lapses integer,
                            queue integer, type integer, data text);
        create table revlog (id integer, cid integer, ease integer, lastIvl integer, time integer, type integer);
    """)
    con.executemany("insert into decks values (?, ?)", [(1, "Notes"), (2, "Notes\x1fSub"), (3, "Other")])
    con.executemany("insert into notes values (?, ?, ?)", [
        (10, " #Bio::Metab::Glyc leech ", "What makes <b>ATP</b>? {{c1::glycolysis}}\x1fextra"),
        (11, " #Bio::Metab::TCA ", "TCA {{c1::cycle}}\x1f"),
        (12, " #Chem::Acids ", "pKa {{c1::x}}\x1f"),
    ])
    con.executemany("insert into cards values (?, ?, ?, ?, ?, ?, ?, ?, ?)", [
        (100, 10, 1, 0, 5, 9, 2, 2, '{"s":4.0,"d":8.0}'),
        (101, 11, 2, 0, 40, 0, 2, 2, '{"s":60.0,"d":3.0}'),
        (102, 12, 3, 0, 0, 0, -1, 0, ""),
    ])
    reviews = [(NOW_MS - i, 100, 1, 3, 9000, 1) for i in range(1, 4)]
    reviews += [(NOW_MS - 10 - i, 101, 3, 30, 4000, 1) for i in range(20)]
    reviews += [(NOW_MS - 400 * anki_stats.DAY_MS, 101, 1, 30, 4000, 1)]
    con.executemany("insert into revlog values (?, ?, ?, ?, ?, ?)", reviews)
    con.commit()
    return con


def test_filters_by_deck_and_tag_prefix(tmp_path):
    con = make_collection(tmp_path / "c.db")
    assert {c.id for c in anki_stats.load_cards(con, deck="notes")} == {100, 101}
    assert {c.id for c in anki_stats.load_cards(con, tag="#Bio::Metab")} == {100, 101}
    assert anki_stats.load_cards(con, tag="#Bio::Met") == []


def test_card_text_is_plain(tmp_path):
    con = make_collection(tmp_path / "c.db")
    card = next(c for c in anki_stats.load_cards(con) if c.id == 100)
    assert card.text == "What makes ATP ? {{c1::glycolysis}}"


def test_summary_splits_retention_and_ranks_problems(tmp_path):
    con = make_collection(tmp_path / "c.db")
    cards = anki_stats.load_cards(con)
    reviews = anki_stats.load_reviews(con, {c.id for c in cards}, NOW_MS - 30 * anki_stats.DAY_MS)
    stats = anki_stats.summarize(cards, reviews, topic_depth=2)
    assert stats["reviews"] == 23
    assert stats["retention_young"] == 0.0
    assert stats["retention_mature"] == 1.0
    assert stats["leeches"] == 1 and stats["suspended"] == 1 and stats["new"] == 1
    assert stats["problem_cards"][0]["id"] == 100
    assert stats["weak_topics"] == [{"topic": "#Bio::Metab", "reviews": 23, "retention": 0.87, "again_rate": 0.13}]


def test_live_file_is_not_modified(tmp_path):
    source = tmp_path / "collection.anki2"
    make_collection(source).close()
    before = source.read_bytes()
    work = tmp_path / "work"
    work.mkdir()
    anki_stats.copy_collection(source, work).execute("delete from cards")
    assert source.read_bytes() == before
