# Tech rules — AWS Certification Roadmap Generator

- Stack: plain HTML, CSS, vanilla ES-module JavaScript. No framework, no build step, no npm dependencies in v1.
- Keep engine logic (scripts/engine/) as pure functions: data in, plain objects out, no DOM access. Rendering lives only under scripts/ui/.
- Data lives in scripts/data/*.js as exported object arrays with comments; each entry carries verification metadata. Prefer editing data over editing code when content changes.
- Accessibility: semantic HTML elements, keyboard-navigable controls, visible focus states, color contrast that passes WCAG AA, layouts tested down to 360 px width.
- External links use `rel="noopener"` and verified URLs only.
- Export features must not require a paid library or backend: PDF via print stylesheet, checklist via Blob download.
- Hosting target: GitHub Pages (static files at repository root or /docs); keep all asset paths relative so the site works under the repository subpath.
- LocalStorage is used only for roadmap checkbox progress, under keys prefixed `certipath:`. Shareable links encode questionnaire answers in the URL hash via `ui/share.js`; never write user-typed free text into URLs or storage.
- Before merging changes: verify any edited certification facts against the official sources listed in that entry, and update `verifiedAsOf`.
