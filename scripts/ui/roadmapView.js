// Roadmap view: renders the generated plan, warnings, resource cards, day
// checklist with local progress, and the export/share actions.

import { findCert } from "../data/certifications.js";
import { deriveProfile, PROFILE_LABELS } from "../engine/profile.js";
import { computeSchedule } from "../engine/schedule.js";
import { buildRoadmap } from "../engine/roadmap.js";
import { getProgress, setDayDone } from "../services/storage.js";
import { planLink, encodeAnswers } from "./share.js";
import { downloadChecklist } from "../export/checklist.js";
import { printRoadmap } from "../export/printPdf.js";
import { go } from "./router.js";

export function renderPlan(root, answers) {
  const cert = findCert(answers.certId);
  if (!cert || cert.status !== "active" || !cert.dataComplete) {
    root.innerHTML = `
      <section class="card narrow">
        <h1>Roadmap not available yet</h1>
        <p>This certification is verified in the catalog, but its detailed resource pack is still being checked against official AWS sources. Roadmaps generate only for exams with fully verified packs.</p>
        <a class="btn btn-secondary" href="#/browse">Back to certifications</a>
      </section>`;
    return;
  }

  const profileResult = deriveProfile(answers);
  const schedule = computeSchedule(cert, profileResult, answers);
  const roadmap = buildRoadmap(cert, answers, profileResult, schedule);

  root.innerHTML = `
    <section class="plan-head card">
      <div class="plan-title">
        <span class="badge level-${cert.level}">${cert.code}</span>
        <h1>${cert.name}</h1>
      </div>
      <div class="chips">
        <span class="chip">Exam date: <strong>${answers.examDate}</strong></span>
        <span class="chip chip-accent">${roadmap.countdownDays} days to go</span>
        <span class="chip">Profile: ${PROFILE_LABELS[roadmap.profile]}</span>
        <span class="chip">Plan hours: ~${schedule.requiredHours} h of ~${schedule.availableHours} h available</span>
      </div>
      ${schedule.feasible ? "" : warningBlock(schedule)}
      <div class="hero-actions no-print">
        <button id="act-copy" class="btn btn-secondary">Copy share link</button>
        <button id="act-checklist" class="btn btn-secondary">Download checklist</button>
        <button id="act-print" class="btn btn-primary">Print / save as PDF</button>
        <a class="btn btn-secondary" href="#/quiz?cert=${cert.id}">Start over</a>
      </div>
    </section>

    <section class="card">
      <h2>Study phases</h2>
      ${roadmap.phases.map((p) => `
        <div class="phase">
          <h3>${p.label} <span class="pill">~${p.plannedHours} h</span></h3>
          <div class="resource-grid">
            ${p.resources.map((r) => resourceCard(r)).join("")}
          </div>
        </div>`).join("")}
    </section>

    <section class="card">
      <h2>Day-by-day plan</h2>
      <p class="fineprint">Tick items as you finish them — progress is saved in this browser only.</p>
      <ul class="days">
        ${roadmap.days.map((d) => `
          <li class="day" data-date="${d.date}">
            <label><input type="checkbox" data-day="${d.date}"> <span class="day-date">${d.date}</span> · ${d.hours} h · ${d.label}</label>
          </li>`).join("")}
      </ul>
    </section>

    <section class="card">
      <h2>Weekly milestones</h2>
      <ul class="milestones">
        ${roadmap.milestones.map((m) => `<li><strong>${m.title}</strong> — ${m.hours} h — ${m.focus}</li>`).join("")}
      </ul>
    </section>

    <section class="card">
      <h2>Exam facts and sources</h2>
      <ul class="facts">
        ${cert.examDetails.questionFormat ? `<li>Question format: ${cert.examDetails.questionFormat}</li>` : ""}
        ${cert.examDetails.scoredQuestions ? `<li>${cert.examDetails.scoredQuestions} scored questions plus ${cert.examDetails.unscoredQuestions} unscored (per the official exam guide)</li>` : ""}
        ${cert.examDetails.passingScore ? `<li>Passing: ${cert.examDetails.passingScore}</li>` : ""}
        <li>Recommended background: ${cert.prereqNote}</li>
        ${cert.domains.map((d) => `<li>Domain: ${d.name} — ${d.weightPercent}% of scored content</li>`).join("")}
      </ul>
      <p class="fineprint">Sources: ${cert.sources.map((s) => `<a class="link" href="${s}" target="_blank" rel="noopener">${s}</a>`).join(" · ")}</p>
      <p class="fineprint">Facts verified as of ${cert.verifiedAsOf}. Preparation hours are AWS CertiPath estimates.</p>
    </section>`;

  hydrateProgress(root, roadmap);
  root.querySelector("#act-copy").addEventListener("click", async () => {
    const link = planLink(answers);
    try { await navigator.clipboard.writeText(link); root.querySelector("#act-copy").textContent = "Link copied"; }
    catch { window.prompt("Copy your share link:", link); }
  });
  root.querySelector("#act-checklist").addEventListener("click", () => downloadChecklist(roadmap));
  root.querySelector("#act-print").addEventListener("click", printRoadmap);
  const adopt = root.querySelector("#adopt-date");
  if (adopt) adopt.addEventListener("click", () => {
    const updated = Object.assign({}, answers, { examDate: schedule.suggestedDate });
    go("#/plan?a=" + encodeAnswers(updated));
  });
}

function warningBlock(schedule) {
  return `
    <div class="warning">
      <h3>Heads-up: this pace is short of a realistic plan</h3>
      <p>You are about <strong>${schedule.shortfallHours} study hours</strong> short for this exam at your profile.
         At ${schedule.dailyHours} h/day on ${schedule.studyDaysPerWeek} days/week, a comfortable target date is
         <strong>${schedule.suggestedDate}</strong> (roughly ${schedule.suggestedWeeks} weeks from now).</p>
      <button id="adopt-date" class="btn btn-primary">Use the suggested date</button>
    </div>`;
}

function resourceCard(r) {
  return `
    <article class="resource ${r.official ? "" : "resource-optional"}">
      <div class="cert-top">
        <span class="badge">${r.platform}</span>
        ${r.official ? `<span class="pill pill-ready">Official</span>` : `<span class="pill pill-pending">Optional · community</span>`}
      </div>
      <h4>${r.name}</h4>
      <p><strong>Learn:</strong> ${r.teaches}</p>
      <p><strong>Why it matters:</strong> ${r.why}</p>
      <p class="fineprint">${r.pricing} · ${r.styles.join(", ")}</p>
      <a class="link" href="${r.url}" target="_blank" rel="noopener">Open resource</a>
    </article>`;
}

function hydrateProgress(root, roadmap) {
  const saved = getProgress(roadmap.id);
  root.querySelectorAll("[data-day]").forEach((box) => {
    const date = box.dataset.day;
    if (saved[date]) box.checked = true;
    box.addEventListener("change", () => {
      setDayDone(roadmap.id, date, box.checked);
      box.closest(".day").classList.toggle("day-done", box.checked);
    });
    if (saved[date]) box.closest(".day").classList.add("day-done");
  });
}
