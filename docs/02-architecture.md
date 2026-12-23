# AWS CertiPath — Architecture

Version: 0.1 (draft for review)
Companion to docs/01-specification.md.

## 1. Overall shape

A **static single-page application**: plain HTML, CSS and JavaScript, no build step, no framework, no backend. Reasons:

- The whole product is input → compute → render, with no persistence in v1.
- The user (project owner) is a beginner and wants to read every file; vanilla code maximizes that.
- Deployment becomes "upload files to a static host", which keeps the public-URL requirement trivial.

Later phases (accounts, saved roadmaps, dashboards) can add AWS Amplify or S3 + CloudFront + Cognito behind an API without touching the v1 logic, because all logic lives in pure functions separated from rendering.

## 2. Folder structure (planned)

```
aws-cert-roadmap/
├─ index.html                 # single page; all views are sections swapped by JS
├─ styles/
│  └─ main.css                # responsive layout + @media print rules for PDF export
├─ scripts/
│  ├─ data/
│  │  ├─ certifications.js    # all exams: facts, statuses, hours tables, domains
│  │  ├─ resources.js         # resource pool keyed by cert + phase + style
│  │  └─ meta.js              # global verification dates, category labels
│  ├─ engine/
│  │  ├─ profile.js           # questionnaire answers → starting profile
│  │  ├─ schedule.js          # date math, feasibility, phase sizing (pure functions)
│  │  └─ roadmap.js            # phase → day-by-day plan assembly (pure functions)
│  ├─ ui/
│  │  ├─ catalogView.js       # browse certifications by level
│  │  ├─ recommendView.js     # "not sure which certification?" wizard
│  │  ├─ quizView.js          # questionnaire flow
│  │  ├─ roadmapView.js       # render plan, milestones, resource cards, checkboxes
│  │  ├─ share.js             # encode/decode questionnaire answers in the URL hash
│  │  └─ router.js            # hash-based view switching (#/browse, #/quiz, #/plan)
│  ├─ services/
│  │  └─ storage.js           # namespaced localStorage helpers (progress only)
│  ├─ export/
│  │  ├─ checklist.js         # build checklist text, trigger Blob download
│  │  └─ printPdf.js          # print-stylesheet trigger for "Download PDF"
│  └─ app.js                  # entry point, wires modules together
├─ docs/
│  ├─ 01-specification.md
│  ├─ 02-architecture.md
│  └─ 03-data-model.md
└─ .kiro/
   ├─ steering/               # project rules (product accuracy + tech conventions)
   └─ specs/aws-roadmap/      # Kiro spec workflow: requirements → design → tasks
```

All modules use ES modules (`<script type="module" src="scripts/app.js">`). Data files are plain JS arrays/objects (not JSON files) so they are importable without `fetch`, which also works when the site is opened as a static host path — one less moving part than JSON loading.

## 3. Data model (summary; full schema in docs/03-data-model.md)

- `certifications.js`: one object per exam — `id`, `code`, `name`, `level`, `status`, `upgradedTo`, `examDetails` (durationMinutes, questionCount, costUsd, delivery, format), `domains[]`, `prereqNote`, `hoursByProfile { novice, intermediate, experienced }`, `verifiedAsOf`, `sources[]`.
- `resources.js`: one object per resource — `id`, `certs[]` it applies to, `phase` (fundamentals/core/hands-on/practice/mock/revision), `platform`, `name`, `url`, `teaches`, `why`, `pricing` (free / paid / subscription), `styles` (video/docs/labs/mixed), `official: true|false`. Optional/community items always set `official: false` and render with an "optional" badge.

## 4. Roadmap generation algorithm

1. **Profile selection** (`profile.js`): answers about prior certs, AWS exposure and general IT/programming experience map to one of three starting profiles. Prior certification completion can also mark whole phases skippable.
2. **Feasibility** (`schedule.js`):
   - `daysLeft = examDate − today`
   - `availableHours = dailyHours × studyDaysPerWeek × weeksLeft × 0.85`
   - `requiredHours = cert.hoursByProfile[profile]`
   - If `availableHours < requiredHours`: emit warning with shortfall, suggested date = today + ceil(requiredHours / (dailyHours × studyDaysPerWeek × 0.85)) weeks, and offer to adopt it.
   - If surplus exceeds 40%: extend hands-on/practice phases and tag extra depth optional.
3. **Phase sizing** (`schedule.js`): base weights fundamentals 10% (0% when skipped), core learning 35%, hands-on 25%, practice questions 10%, mocks 12%, revision 8%; weights shift by profile (experienced profiles move weight from fundamentals to practice/mocks).
4. **Day assignment** (`roadmap.js`): study days only (per user's days-per-week answer). Each phase consumes its hours across consecutive study days; day entries get phase-specific content (course chapters, lab names, question-set targets, mock exam with score target). Weeks produce milestone summaries; the final two days are reserved revision/logistics.
5. **Resource selection** (`roadmap.js` + `resources.js`): core = official resources filtered by cert and phase; ordering within a phase is by learning-style preference; optional/community items render after official ones, clearly badged.

All engine functions are pure (input in, output object out, no DOM), which makes them directly unit-testable in the browser console and later by any test runner without refactoring.

### 4.1 Additional v1 features

- **Certification recommender** (`recommendView.js`): a small scoring table maps wizard answers (goal, background, hands-on depth) to active certifications, using each certification's `typicalRoles` and level fields from the data file. The suggestion is always advisory: reasoning is displayed and all certifications remain selectable.
- **Shareable roadmap links** (`share.js`): the questionnaire answers are serialized into the URL hash (for example `#/plan?a=<encoded answers>`). Opening such a URL re-runs the same pure generation functions and reproduces the identical roadmap. The hash contains questionnaire answers only — never free text — and carries no personal data.
- **Local progress** (`storage.js` + `roadmapView.js`): each rendered day checkbox writes a single boolean keyed by the roadmap's deterministic id (cert + answers hash) under localStorage keys prefixed `certipath:`. Data stays on-device, and clearing browser site data removes it. The roadmap header also derives a live countdown of days remaining to the exam date from the same answers object.

## 5. PDF and checklist export

- **PDF**: dedicated print stylesheet (`@media print`) hides navigation and chrome, breaks pages at phases, and prints the roadmap cleanly; the button calls `window.print()` and the browser's "Save as PDF" produces the file. No library, works everywhere.
- **Checklist**: `checklist.js` builds a plain-text/markdown checklist (phases, per-day lines, resource links) and downloads it via a Blob anchor. Both exports share one roadmap-data object so they can never diverge.

## 6. Hosting and deployment (public URL)

Recommendation for v1: **GitHub Pages** (or Netlify Drop as an equally simple alternative).

- The repository holds the static folder contents; GitHub Pages publishes them at `https://<user>.github.io/aws-cert-roadmap/` with HTTPS and global CDN included, no server to run.
- Deployment = push to main (or an action that copies the folder). Custom domain can be attached later.
- A later AWS-native phase can mirror the same files to **S3 + CloudFront** (or AWS Amplify Hosting) when accounts/saved roadmaps arrive; the site itself needs no changes because it is environment-agnostic static content.

Chosen deliberately over S3 hosting for v1 because it removes AWS account setup, billing and permissions from the beginner's critical path while still teaching git-based deployment.

## 7. Extension points for later phases

- Replace in-tab answers with AWS Cognito login and DynamoDB-persisted roadmaps: only `ui/quizView.js` and a new `services/` module change; the engine stays untouched.
- Progress tracking: roadmap day entries already carry stable ids, so a checkbox state can later be persisted per user.
- Data refresh: certifications/resources files are independently editable; a spec task will document the re-verification routine.

## 8. Security and safety posture for v1

- No secrets, no backend, no cookies in v1; the app collects nothing and sends nothing.
- All external links open with `rel="noopener"`; all user-supplied strings (there are almost none — a nickname field, if added later) will be escaped before insertion into the DOM.
- Resource links point only to verified official or well-known community destinations; the data files are reviewed in the steering rules before merge.
