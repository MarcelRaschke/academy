# Publishing a show

This works from a tablet browser. No terminal is needed.

1. Check the `tracklist.txt` written by the `sendungsarchiv` skill.
2. On github.com open this folder, choose "Add file", then "Upload files", pick the file and commit to the default branch.
3. Open "Actions" and wait for the "archive" run. Green means the show is in `archive.json`, and the file is renamed to its broadcast date. Red means nothing was published; the log names the file and the line.

Correct a show by editing its file here. Remove one by deleting the file.

Upload only shows you have cleared: this repository is public, so an upload is already a publication, and Git keeps the history.

## Format

```text
Blue Dimension, 2026-12-25 00:00 bis 06:00 Europe/Zurich
Quelle: Rekordbox-History. Reihenfolge ohne Uhrzeiten.

001  Artist - Title
002  Artist - Title
```

Track lines are three digits, two spaces, then the track.
