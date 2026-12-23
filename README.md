# AWS CertiPath

A static web app that turns a short questionnaire — target AWS certification, exam date, prior knowledge, hours per day, learning preference — into a personalized day-by-day preparation roadmap built from official AWS resources.

Not affiliated with AWS. Exam facts come from official AWS exam guides; each certification card shows its verification date and sources.

## Run locally

ES modules do not load over `file://`, so serve the folder:

```
npm start        # runs: npx serve .
```

or `python -m http.server` from this folder, then open the printed localhost URL.

## Test the engine

```
npm test         # runs: node tests/engineSmoke.mjs
```

The smoke test checks data integrity (every active exam has domains, sources, hour estimates and a full resource pack), profile derivation, feasibility math, roadmap assembly, and share-link round-tripping. It runs headlessly with Node and never touches the browser.

## Deploy publicly

1. Create a GitHub repository and push this folder's contents to `main`.
2. In the repository settings, enable Pages with source `main` / root.
3. The site is published at `https://<user>.github.io/<repo>/`.

All asset paths are relative, so the site works under the repository subpath.

## Project layout

- `docs/` — specification, architecture and data-model documents.
- `scripts/data/` — certification facts and the resource pool (edit data, not code, when AWS changes exams).
- `scripts/engine/` — pure scheduling and roadmap logic (no DOM).
- `scripts/ui/` — views, router, share-link encoding.
- `scripts/export/` — checklist download and print-to-PDF.
- `scripts/services/storage.js` — local-only checkbox progress (`certipath:` localStorage keys).
- `.kiro/steering/` — project rules applied to every change.
