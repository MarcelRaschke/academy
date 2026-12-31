#!/usr/bin/env python3
"""Build archive.json from the approved Blue Dimension tracklists in tracklists/."""

import argparse
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEADER = re.compile(r"Blue Dimension, (\d{4}-\d{2}-\d{2})(?:\s|$)")
TRACK = re.compile(r"\d{3}  (.+)")  # exactly what sendungsarchiv writes
DATE_NAME = re.compile(r"\d{4}-\d{2}-\d{2}")
OPEN_MARKERS = ("[Artist offen]", "[Titel offen]")


def read_tracklist(path):
    try:
        lines = path.read_text(encoding="utf-8-sig").splitlines()
    except UnicodeDecodeError:
        raise ValueError("not a UTF-8 tracklist (run a raw Rekordbox export through sendungsarchiv first)") from None
    header = HEADER.match(lines[0]) if lines else None
    if not header:
        raise ValueError("line 1 must look like 'Blue Dimension, YYYY-MM-DD 00:00 ...'")
    date = datetime.date.fromisoformat(header[1])
    if date.weekday() != 4:
        raise ValueError(f"{date} is not a Friday, the day the show starts")

    tracks = []
    for number, line in enumerate(lines[1:], 2):
        line = line.rstrip()
        if not line or line.startswith("Quelle:"):
            continue
        match = TRACK.fullmatch(line)
        if not match:  # never drop a line silently
            raise ValueError(f"line {number} is not '001  Artist - Title' (three digits, two spaces)")
        if any(marker in match[1] for marker in OPEN_MARKERS):
            raise ValueError(f"line {number} is still open: fill it in or write ID")
        tracks.append(match[1].strip())
    if not tracks:
        raise ValueError("no numbered tracks found")
    return {"date": date.isoformat(), "tracks": tracks}


def collect(folder):
    """Return {date: (path, episode)}. Any problem raises ValueError naming the file."""
    found = {}
    # Dated files first, so that a second upload of a date is the one reported.
    for path in sorted(folder.iterdir(), key=lambda p: (not DATE_NAME.fullmatch(p.stem), p.name)):
        if path.name == "README.md" or path.name.startswith("."):
            continue
        try:
            if path.suffix.lower() != ".txt" or not path.is_file():
                raise ValueError("only tracklist .txt files belong in this folder")
            episode = read_tracklist(path)
            date = episode["date"]
            if DATE_NAME.fullmatch(path.stem) and path.stem != date:
                raise ValueError(f"file name says {path.stem}, line 1 says {date}")
            if date in found:
                raise ValueError(f"{date} already exists as {found[date][0].name}: edit that file instead")
        except ValueError as error:
            raise ValueError(f"{path.name}: {error}") from None
        found[date] = (path, episode)
    return found


def build(root, check_only=False):
    """Validate every tracklist first, so that one bad file changes nothing."""
    folder = root / "tracklists"
    found = collect(folder)
    if check_only:
        return found
    for date, (path, _) in found.items():
        target = folder / f"{date}.txt"
        if path != target:  # the next upload called tracklist.txt must not overwrite this one
            path.rename(target)
    episodes = [found[date][1] for date in sorted(found, reverse=True)]
    text = json.dumps({"episodes": episodes}, ensure_ascii=False, indent=2) + "\n"
    (root / "archive.json").write_text(text, encoding="utf-8")
    return found


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="validate only, write nothing")
    parser.add_argument("--root", type=Path, default=ROOT, help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    try:
        found = build(args.root, args.check)
    except (OSError, ValueError) as error:
        print(f"Not published: {error}", file=sys.stderr)
        return 1
    print(f"{'Checked' if args.check else 'Built'} {len(found)} show(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
