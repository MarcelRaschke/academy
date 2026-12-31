import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
import build_archive  # noqa: E402


def tracklist(date, *tracks):
    lines = [f"Blue Dimension, {date} 00:00 bis 06:00 Europe/Zurich",
             "Quelle: Rekordbox-History. Reihenfolge ohne Uhrzeiten.", ""]
    lines += [f"{i:03d}  {track}" for i, track in enumerate(tracks, 1)]
    return "\n".join(lines) + "\n"


class BuildArchiveTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.folder = self.root / "tracklists"
        self.folder.mkdir()
        (self.folder / "README.md").write_text("docs\n", encoding="utf-8")

    def add(self, name, text):
        (self.folder / name).write_text(text, encoding="utf-8")

    def names(self):
        return sorted(p.name for p in self.folder.iterdir())

    def archive(self):
        return json.loads((self.root / "archive.json").read_text(encoding="utf-8"))["episodes"]

    def assert_refused(self, message):
        before = self.names()
        with self.assertRaisesRegex(ValueError, message):
            build_archive.build(self.root)
        self.assertEqual(self.names(), before, "a refused build must not rename files")
        self.assertFalse((self.root / "archive.json").exists(), "a refused build must not write")

    def test_uploads_are_renamed_and_listed_newest_first(self):
        self.add("tracklist.txt", tracklist("2026-12-18", "A - One"))
        self.add("other.TXT", tracklist("2026-12-25", "B - Two", "Ünïcode - Drei"))
        build_archive.build(self.root)
        self.assertEqual(self.names(), ["2026-12-18.txt", "2026-12-25.txt", "README.md"])
        self.assertEqual([e["date"] for e in self.archive()], ["2026-12-25", "2026-12-18"])
        self.assertEqual(self.archive()[0]["tracks"], ["B - Two", "Ünïcode - Drei"])

    def test_building_twice_gives_the_same_result(self):
        self.add("tracklist.txt", tracklist("2026-12-25", "A - One"))
        build_archive.build(self.root)
        first = (self.root / "archive.json").read_bytes()
        build_archive.build(self.root)
        self.assertEqual((self.root / "archive.json").read_bytes(), first)

    def test_empty_folder_gives_empty_archive(self):
        build_archive.build(self.root)
        self.assertEqual(self.archive(), [])

    def test_check_writes_nothing(self):
        self.add("tracklist.txt", tracklist("2026-12-25", "A - One"))
        self.assertEqual(build_archive.main(["--check", "--root", str(self.root)]), 0)
        self.assertEqual(self.names(), ["README.md", "tracklist.txt"])
        self.assertFalse((self.root / "archive.json").exists())

    def test_second_upload_of_a_date_is_refused(self):
        self.add("2026-12-25.txt", tracklist("2026-12-25", "A - One"))
        self.add("1.txt", tracklist("2026-12-25", "B - Two"))
        self.assert_refused("^1.txt: 2026-12-25 already exists as 2026-12-25.txt")

    def test_not_a_friday(self):
        self.add("tracklist.txt", tracklist("2026-12-26", "A - One"))
        self.assert_refused("not a Friday")

    def test_impossible_date(self):
        self.add("tracklist.txt", tracklist("2026-02-30", "A - One"))
        self.assert_refused("^tracklist.txt: ")

    def test_file_name_disagrees_with_first_line(self):
        self.add("2026-12-18.txt", tracklist("2026-12-25", "A - One"))
        self.assert_refused("file name says 2026-12-18")

    def test_open_track(self):
        self.add("tracklist.txt", tracklist("2026-12-25", "[Artist offen] - One"))
        self.assert_refused("still open")

    def test_malformed_line_is_not_dropped(self):
        self.add("tracklist.txt", tracklist("2026-12-25", "A - One") + "808 State - Pacific\n")
        self.assert_refused("line 5 is not")

    def test_no_tracks(self):
        self.add("tracklist.txt", tracklist("2026-12-25"))
        self.assert_refused("no numbered tracks")

    def test_raw_utf16_export(self):
        (self.folder / "history.txt").write_text("#\tTrack Title\tArtist\n", encoding="utf-16")
        self.assert_refused("not a UTF-8 tracklist")

    def test_other_file_types(self):
        self.add("history.m3u8", "#EXTM3U\n")
        self.assert_refused("only tracklist .txt files")


if __name__ == "__main__":
    unittest.main()
