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

The archive section lists released shows from `archive.json`. That file is generated: the source is one tracklist per show in `tracklists/`.

To publish a show, upload its `tracklist.txt` into `tracklists/` on github.com. The workflow in `.github/workflows/archive.yml` validates it, renames it to the broadcast date and commits the new `archive.json`. Steps and format: [tracklists/README.md](tracklists/README.md). No audio is stored in this repository.

`npm test` runs the builder tests; `python3 tools/build_archive.py --check` validates the tracklists without writing (Python 3.8+).
