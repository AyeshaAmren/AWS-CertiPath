// Browse view: hero plus certification cards grouped by level.

import { CERTS } from "../data/certifications.js";
import { META } from "../data/meta.js";
import { go } from "./router.js";

export function renderCatalog(root) {
  const retired = CERTS.filter((c) => c.status === "retired");
  let html = `
    <section class="hero card">
      <h1>${META.appName}</h1>
      <p class="tagline">${META.tagline}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/recommend">Not sure which certification? Find my path</a>
        <a class="btn btn-secondary" href="#/quiz">Build my roadmap</a>
      </div>
      <p class="fineprint">Facts verified against official AWS sources as of ${META.verifiedAsOf}.</p>
    </section>`;

  META.levels.forEach((level) => {
    const certs = CERTS.filter((c) => c.level === level.id && c.status === "active");
    if (!certs.length) return;
    html += `<section class="level-block"><h2 class="level-title level-${level.id}">${level.label} level</h2><div class="card-grid">`;
    certs.forEach((c) => {
      const ready = c.dataComplete;
      html += `
        <article class="cert-card card">
          <div class="cert-top">
            <span class="badge level-${level.id}">${c.code}</span>
            <span class="pill ${ready ? "pill-ready" : "pill-pending"}">${ready ? "Roadmap ready" : "Resource pack in verification"}</span>
          </div>
          <h3>${c.name}</h3>
          <p>${c.summary || ""}</p>
          <div class="cert-foot">
            ${ready ? `<button class="btn btn-primary" data-plan="${c.id}">Plan this exam</button>`
                    : `<button class="btn btn-primary" disabled title="Detailed resources are still being verified">Plan this exam</button>`}
            <a class="link" href="${c.sources[0]}" target="_blank" rel="noopener">Official exam guide</a>
          </div>
          <p class="fineprint">Verified ${c.verifiedAsOf}</p>
        </article>`;
    });
    html += `</div></section>`;
  });

  html += `<section class="level-block">
    <h2 class="level-title">Older exam versions</h2>
    <p class="fineprint">${retired.map((r) => `${r.code} → ${r.upgradedTo.toUpperCase()}`).join(" &nbsp;•&nbsp; ")}. The planner always targets current exam codes.</p>
  </section>`;

  root.innerHTML = html;
  root.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => go("#/quiz?cert=" + btn.dataset.plan));
  });
}
