import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import anki_push  # noqa: E402
import lesson_io  # noqa: E402
import write_lesson  # noqa: E402

LESSON = "---\ntitle: T\n---\n\n# T\n"


class ParseSourceTests(unittest.TestCase):
    def test_parses_ranges_and_single_pages(self):
        self.assertEqual(lesson_io.parse_pages("3-5,9"), [3, 4, 5, 9])

    def test_splits_on_last_colon(self):
        path, pages = lesson_io.parse_source("/a/b:c/deck.pdf:2")
        self.assertEqual((str(path), pages), ("/a/b:c/deck.pdf", [2]))

    def test_rejects_missing_pages(self):
        with self.assertRaises(lesson_io.SourceError):
            lesson_io.parse_source("deck.pdf")

    def test_rejects_backwards_range(self):
        with self.assertRaises(lesson_io.SourceError):
            lesson_io.parse_pages("5-3")


class ParseFilesTests(unittest.TestCase):
    def test_splits_lesson_and_atomic_notes(self):
        reply = f"<<<FILE lesson>>>\n{LESSON}<<<FILE atomic/linker-role.md>>>\n---\ntitle: L\n---\nbody\n"
        files = lesson_io.parse_files(reply)
        self.assertEqual(sorted(files), ["atomic/linker-role.md", "lesson"])
        self.assertTrue(files["lesson"].startswith("---\n"))

    def test_strips_markdown_fence_around_a_file(self):
        files = lesson_io.parse_files(f"<<<FILE lesson>>>\n```markdown\n{LESSON}```\n")
        self.assertEqual(files["lesson"], LESSON)

    def test_keeps_code_block_that_ends_the_lesson(self):
        body = LESSON + "```cpp\nint x;\n```\n"
        self.assertEqual(lesson_io.parse_files(f"<<<FILE lesson>>>\n{body}")["lesson"], body)

    def test_rejects_bad_slug(self):
        with self.assertRaises(ValueError):
            lesson_io.parse_files(f"<<<FILE lesson>>>\n{LESSON}<<<FILE atomic/Bad Name.md>>>\nx\n")

    def test_requires_lesson(self):
        with self.assertRaises(ValueError):
            lesson_io.parse_files("<<<FILE atomic/a.md>>>\nx\n")


class GapCountTests(unittest.TestCase):
    def test_uses_final_gaps_line(self):
        self.assertEqual(lesson_io.gap_count("line 3 — x\nline 9 — y\nGAPS: 2"), 2)

    def test_zero(self):
        self.assertEqual(lesson_io.gap_count("GAPS: 0"), 0)

    def test_falls_back_to_counting_items(self):
        self.assertEqual(lesson_io.gap_count("1. line 3 — x\n2. line 9 — y"), 2)


class ContextTests(unittest.TestCase):
    def test_known_notes_excludes_current_lesson(self):
        with tempfile.TemporaryDirectory() as tmp:
            atomic = Path(tmp)
            (atomic / "old.md").write_text('---\ntitle: Old idea\nsource:\n  - "[[01-a]]"\n---\n> [!abstract] Definition\n> Old summary.\n')
            (atomic / "new.md").write_text('---\ntitle: New idea\nsource:\n  - "[[02-b]]"\n---\n')
            known = lesson_io.known_notes(atomic, "02-b")
        self.assertIn("[[old|Old idea]] — Old summary.", known)
        self.assertNotIn("New idea", known)

    def test_previous_lesson_picks_highest_lower_number(self):
        with tempfile.TemporaryDirectory() as tmp:
            lessons = Path(tmp)
            for name in ("01-a.md", "02-b.md", "03-c.md"):
                (lessons / name).write_text(name)
            self.assertEqual(lesson_io.previous_lesson(lessons, 3), "02-b.md")
            self.assertIn("first lesson", lesson_io.previous_lesson(lessons, 1))

    def test_fill_rejects_unfilled_placeholder(self):
        with self.assertRaises(ValueError):
            lesson_io.fill("{{A}} {{B}}", {"A": "x"})


class AtomicNoteFileTests(unittest.TestCase):
    def test_overwrite_removes_only_this_lessons_notes(self):
        with tempfile.TemporaryDirectory() as tmp:
            atomic = Path(tmp)
            (atomic / "mine.md").write_text('---\nsource:\n  - "[[02-b]]"\n---\nlinks [[01-a]]\n')
            (atomic / "other.md").write_text('---\nsource:\n  - "[[01-a]]"\n---\nmentions [[02-b]] in body\n')
            removed = write_lesson.remove_own_atomic_notes(atomic, "02-b")
            self.assertEqual([Path(path).name for path in removed], ["mine.md"])
            self.assertTrue((atomic / "other.md").exists())

    def test_never_overwrites_another_lessons_note(self):
        with tempfile.TemporaryDirectory() as tmp:
            atomic = Path(tmp)
            (atomic / "shared.md").write_text('---\nsource:\n  - "[[01-a]]"\n---\noriginal\n')
            written, skipped = write_lesson.write_atomic_notes(
                {"lesson": "x", "atomic/shared.md": "new", "atomic/fresh.md": "new"}, atomic, "02-b")
            self.assertEqual((atomic / "shared.md").read_text(), '---\nsource:\n  - "[[01-a]]"\n---\noriginal\n')
            self.assertEqual([Path(path).name for path in written], ["fresh.md"])
            self.assertEqual([Path(path).name for path in skipped], ["shared.md"])


def card(**overrides):
    return {"id": "note.prompt", "text": "X is {{c1::Y}}.", "extra": "", "tags": ["t"], **overrides}


class ManifestTests(unittest.TestCase):
    def check(self, *cards):
        anki_push.validate({"deck": "D", "cards": list(cards)})

    def test_accepts_valid_card(self):
        self.check(card())

    def test_rejects_namespace_inside_deletion(self):
        with self.assertRaises(anki_push.ManifestError):
            self.check(card(text="Use {{c1::std::vector}}."))

    def test_allows_namespace_before_deletion(self):
        self.check(card(text="Use <code>std::{{c1::vector}}&lt;int&gt;</code> for a growable array."))

    def test_rejects_braces_inside_deletion(self):
        with self.assertRaises(anki_push.ManifestError):
            self.check(card(text="Write {{c1::int x{5}}}."))

    def test_rejects_missing_c1(self):
        with self.assertRaises(anki_push.ManifestError):
            self.check(card(text="No deletion here."))

    def test_rejects_duplicate_ids(self):
        with self.assertRaises(anki_push.ManifestError):
            self.check(card(), card(text="Other {{c1::thing}}."))

    def test_rejects_bad_id(self):
        with self.assertRaises(anki_push.ManifestError):
            self.check(card(id="no-dot"))


class FrontmatterTests(unittest.TestCase):
    def test_creates_anki_ids(self):
        out = anki_push.add_ids_to_frontmatter("---\ntitle: A\n---\nbody\n", ["a.b"])
        self.assertEqual(out, "---\ntitle: A\nanki-ids:\n  - a.b\n---\nbody\n")

    def test_appends_without_duplicates(self):
        text = "---\ntitle: A\nanki-ids:\n  - a.b\ndate: x\n---\nbody\n"
        out = anki_push.add_ids_to_frontmatter(text, ["a.b", "a.c"])
        self.assertEqual(out, "---\ntitle: A\nanki-ids:\n  - a.b\n  - a.c\ndate: x\n---\nbody\n")


if __name__ == "__main__":
    unittest.main()
