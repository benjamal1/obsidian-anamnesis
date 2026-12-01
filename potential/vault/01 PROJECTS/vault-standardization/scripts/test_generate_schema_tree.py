import importlib.util, json, subprocess, sys, tempfile, unittest
from pathlib import Path
HERE = Path(__file__).parent
SCRIPT = HERE / "generate-schema-tree.py"
spec = importlib.util.spec_from_file_location("gen", SCRIPT); gen = importlib.util.module_from_spec(spec); spec.loader.exec_module(gen)
SCHEMAS = HERE / "fixtures" / "fileclass-schemas.json"
EMPTY = f"intro\n{gen.START}\n%% fileclass:generated end sha256={'0'*64} %%\noutro\n"

def run(note, *flags):
    return subprocess.run([sys.executable, "-I", str(SCRIPT), str(note), "--schemas", str(SCHEMAS), *flags], capture_output=True, text=True)

class GeneratorTests(unittest.TestCase):
    def setUp(self):
        self.note = Path(tempfile.mkdtemp()) / "note.md"
        self.note.write_text(EMPTY)
        self.assertEqual(run(self.note, "--force").returncode, 0)

    def test_check_passes_right_after_generation(self):
        self.assertEqual(run(self.note, "--check").returncode, 0)

    def test_text_outside_markers_is_kept(self):
        text = self.note.read_text()
        self.assertTrue(text.startswith("intro\n") and text.endswith("outro\n"))

    def test_notes_column_survives_and_does_not_trip_guard(self):
        text = self.note.read_text().replace("| `course` | Input |  |", "| `course` | Input | course code |")
        self.note.write_text(text)
        self.assertEqual(run(self.note).returncode, 0)
        self.assertIn("| `course` | Input | course code |", self.note.read_text())

    def test_hand_edited_tree_is_refused_without_force(self):
        text = self.note.read_text().replace("course: Input [1]", "course: Input", 1)
        self.note.write_text(text)
        result = run(self.note)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("edited by hand", result.stderr)
        self.assertEqual(self.note.read_text(), text)

    def test_check_fails_when_fileclass_changes(self):
        data = json.loads(SCHEMAS.read_text())
        field = next(f for f in data["class-note"]["fields"] if f["name"] == "term")
        field["options"]["required"] = not field["options"].get("required", False)
        changed = self.note.parent / "changed.json"; changed.write_text(json.dumps(data))
        result = subprocess.run([sys.executable, "-I", str(SCRIPT), str(self.note), "--schemas", str(changed), "--check"], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)

    def test_required_list_renders_one_or_more(self):
        self.assertIn("source: MultiInput [1]", self.note.read_text())

    def test_shared_field_is_listed_once_on_its_parent(self):
        tree = self.note.read_text().split("```text")[1].split("```")[0]
        note_block = tree.split("class-note")[0].split("note  (type = note)")[1]
        self.assertIn("source: MultiInput", note_block)
        class_block = tree.split("class-note")[1].split("meeting-note")[0]
        self.assertNotIn("source", class_block)

    def test_unknown_field_type_fails_loudly(self):
        with self.assertRaises(SystemExit):
            gen.describe({"name": "x", "type": "Formula", "options": {}})

if __name__ == "__main__":
    unittest.main()
