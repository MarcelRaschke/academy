#!/usr/bin/env python3
"""Add an approved Blue Dimension tracklist.txt (from sendungsarchiv) to archive.json."""

import argparse
import datetime
import json
import re
import sys
from pathlib import Path

ARCHIVE = Path(__file__).resolve().parent.parent / "archive.json"
HEADER = re.compile(r"Blue Dimension, (\d{4}-\d{2}-\d{2}) ")
TRACK = re.compile(r"\d{3,}  (.+)")
OPEN_MARKERS = ("[Artist offen]", "[Titel offen]")


def read_tracklist(path):
    lines = Path(path).read_text(encoding="utf-8-sig").splitlines()
    header = HEADER.match(lines[0]) if lines else None
    if not header:
        raise ValueError("first line must look like 'Blue Dimension, YYYY-MM-DD 00:00 ...'")
    date = datetime.date.fromisoformat(header[1])
    if date.weekday() != 4:
        raise ValueError(f"{date} is not a Friday, the day the show starts")
    tracks = [m[1].strip() for line in lines[1:] if (m := TRACK.fullmatch(line))]
    if not tracks:
        raise ValueError("no numbered tracks found")
    unfinished = [str(i) for i, t in enumerate(tracks, 1) if any(x in t for x in OPEN_MARKERS)]
    if unfinished:
        raise ValueError(f"fill in the open tracks first (or write ID): {', '.join(unfinished)}")
    return {"date": date.isoformat(), "tracks": tracks}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tracklist", help="tracklist.txt that you have checked and approved")
    args = parser.parse_args()
    try:
        episode = read_tracklist(args.tracklist)
        archive = json.loads(ARCHIVE.read_text(encoding="utf-8"))
        if any(e["date"] == episode["date"] for e in archive["episodes"]):
            raise ValueError(f"{episode['date']} is already in the archive")
    except (OSError, ValueError) as error:
        print(f"Not added: {error}", file=sys.stderr)
        return 1
    archive["episodes"] = sorted(archive["episodes"] + [episode], key=lambda e: e["date"], reverse=True)
    ARCHIVE.write_text(json.dumps(archive, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Added {episode['date']} with {len(episode['tracks'])} tracks.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
