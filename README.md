# TEMPO — DJ Academy

A responsive, dependency-free front-end MVP for a DJ learning platform. Browse six sample courses, open course previews, mark lesson previews complete, and track progress in the current browser. Search includes course topics and mentors; the profile name and progress are stored locally.

The profile is a local demo, not an authentication system. Lessons are previews without connected video, payments, or cloud sync.

## Run locally

```bash
npm start
```

Open `http://localhost:4173`.

Run `npm run check` to validate the JavaScript syntax.

## Blue Dimension archive

The archive section lists released shows from `archive.json`. To publish one:

1. Create `tracklist.txt` from the Rekordbox history with the `sendungsarchiv` skill and check it.
2. Run `python3 tools/add_episode.py path/to/tracklist.txt` (Python 3.8+).
3. Commit `archive.json`.

The script takes the date from the first line, accepts only Fridays (the night starts Thursday at midnight), refuses duplicates and refuses tracks still marked as open. Publish only shows you have cleared for release. No audio is stored in this repository.
