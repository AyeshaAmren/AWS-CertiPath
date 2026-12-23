// Optional recommender wizard: advisory suggestion with reasoning, never a gate.

import { GOALS, BACKGROUNDS, DEPTHS, GOAL_TO_CERTS } from "../data/meta.js";
import { findCert } from "../data/certifications.js";
import { go } from "./router.js";

export function renderRecommend(root) {
  root.innerHTML = `
    <section class="card narrow">
      <h1>Find a certification to aim for</h1>
      <p>Three questions. The suggestion explains itself, and you can still pick any certification afterwards.</p>
      <label class="field">What is your main goal?
        <select id="rec-goal">${GOALS.map((g) => `<option value="${g.id}">${g.label}</option>`).join("")}</select>
      </label>
      <label class="field">Your background
        <select id="rec-bg">${BACKGROUNDS.map((b) => `<option value="${b.id}">${b.label}</option>`).join("")}</select>
      </label>
      <label class="field">How do you like to learn?
        <select id="rec-depth">${DEPTHS.map((d) => `<option value="${d.id}">${d.label}</option>`).join("")}</select>
      </label>
      <button id="rec-go" class="btn btn-primary">Suggest a certification</button>
      <div id="rec-result"></div>
      <p class="fineprint">Your background shapes the plan's starting point and hours, not which exams exist.</p>
    </section>`;

  root.querySelector("#rec-go").addEventListener("click", () => {
    const goal = root.querySelector("#rec-goal").value;
    const ids = GOAL_TO_CERTS[goal] || [];
    const pick = ids.map(findCert).find(Boolean);
    const alternates = ids.slice(1).map(findCert).filter(Boolean);
    const box = root.querySelector("#rec-result");
    if (!pick) {
      box.innerHTML = `<p class="warn-inline">No suggestion available yet — browse the full list instead.</p>`;
      return;
    }
    box.innerHTML = `
      <div class="suggestion card-accent">
        <h2>Suggested: ${pick.name} (${pick.code})</h2>
        <p>${pick.summary}</p>
        <p><strong>Why:</strong> this exam directly validates the goal you selected${pick.typicalRoles ? ` and matches roles such as ${pick.typicalRoles.join(", ")}` : ""}. Your background and learning preference tune the roadmap's pace and resource ordering, not the certification choice.</p>
        ${pick.dataComplete ? `<button class="btn btn-primary" id="rec-start">Start my roadmap for ${pick.code}</button>`
                           : `<p class="warn-inline">This exam's detailed resource pack is still being verified — you can browse its official guide now.</p>`}
        ${alternates.length ? `<p class="fineprint">Alternatives for the same goal: ${alternates.map((a) => `${a.name} (${a.code})`).join(", ")}.</p>` : ""}
        <a class="link" href="${pick.sources[0]}" target="_blank" rel="noopener">Read the official exam guide</a>
      </div>`;
    const start = box.querySelector("#rec-start");
    if (start) start.addEventListener("click", () => go("#/quiz?cert=" + pick.id));
  });
}
