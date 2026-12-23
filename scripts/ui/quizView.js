// Questionnaire flow: one question per step, back/next navigation.

import { activeCerts, findCert } from "../data/certifications.js";
import { encodeAnswers } from "./share.js";
import { go } from "./router.js";

export function renderQuiz(root, params) {
  const certs = activeCerts();
  const state = {
    certId: params.cert && findCert(params.cert) ? params.cert : "",
    examDate: "",
    priorCerts: [],
    awsLevel: "none",
    experience: "none",
    dailyHours: 1,
    studyDaysPerWeek: 5,
    style: "mixed",
  };
  let step = 0;
  const steps = [
    { title: "Which AWS certification are you planning to take?", body: certPicker },
    { title: "What is your planned exam date?", body: datePicker },
    { title: "Have you attempted or completed related AWS certifications?", body: priorPicker },
    { title: "What is your current AWS knowledge level?", body: awsPicker },
    { title: "Do you have previous cloud or programming experience?", body: expPicker },
    { title: "How much time can you dedicate to studying?", body: hoursPicker },
    { title: "How do you prefer to learn?", body: stylePicker },
  ];

  root.innerHTML = `
    <section class="card narrow">
      <h1>Build my roadmap</h1>
      <div class="stepline" id="quiz-stepline"></div>
      <h2 id="quiz-title"></h2>
      <div id="quiz-body"></div>
      <p id="quiz-error" class="warn-inline" hidden></p>
      <div class="wizard-nav">
        <button id="quiz-back" class="btn btn-secondary">Back</button>
        <button id="quiz-next" class="btn btn-primary">Next</button>
      </div>
    </section>`;

  const titleEl = root.querySelector("#quiz-title");
  const bodyEl = root.querySelector("#quiz-body");
  const errEl = root.querySelector("#quiz-error");
  const nextBtn = root.querySelector("#quiz-next");

  function draw() {
    titleEl.textContent = steps[step].title;
    errEl.hidden = true;
    bodyEl.innerHTML = steps[step].body(state, certs);
    bodyEl.querySelectorAll("[data-bind]").forEach((el) => {
      el.addEventListener("change", () => {
        const key = el.dataset.bind;
        if (el.type === "checkbox") {
          const set = new Set(state[key]);
          if (el.checked) set.add(el.value); else set.delete(el.value);
          state[key] = [...set];
        } else {
          state[key] = el.value;
        }
      });
    });
    nextBtn.textContent = step === steps.length - 1 ? "Generate my roadmap" : "Next";
    drawStepline();
  }

  function drawStepline() {
    root.querySelector("#quiz-stepline").innerHTML = steps
      .map((_, i) => `<span class="dot ${i <= step ? "dot-on" : ""}"></span>`).join("");
  }

  root.querySelector("#quiz-back").addEventListener("click", () => {
    if (step > 0) { step -= 1; draw(); }
    else go("#/browse");
  });
  nextBtn.addEventListener("click", () => {
    if (!validate()) return;
    if (step < steps.length - 1) { step += 1; draw(); return; }
    const encoded = encodeAnswers(state);
    go("#/plan?a=" + encoded);
  });

  function validate() {
    if (step === 0 && !state.certId) return fail("Pick a certification to continue.");
    if (step === 1) {
      const chosen = new Date(state.examDate + "T00:00:00");
      const tomorrow = new Date(); tomorrow.setHours(0, 0, 0, 0);
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (!(state.examDate && chosen >= tomorrow)) return fail("Choose an exam date at least one day ahead.");
    }
    return true;
  }
  function fail(msg) { errEl.textContent = msg; errEl.hidden = false; return false; }

  draw();
}

const opt = (value, label, selected) =>
  `<label class="choice"><input type="radio" data-bind="${selected.bind}" name="${selected.bind}" value="${value}" ${String(selected.state[selected.bind]) === value ? "checked" : ""}> ${label}</label>`;

function certPicker(state, certs) {
  return certs.map((c) => `
    <label class="choice">
      <input type="radio" data-bind="certId" name="certId" value="${c.id}" ${state.certId === c.id ? "checked" : ""}>
      <span><strong>${c.name}</strong> <span class="badge">${c.code}</span>
      <span class="pill ${c.dataComplete ? "pill-ready" : "pill-pending"}">${c.dataComplete ? "ready" : "pack pending"}</span></span>
    </label>`).join("");
}

function datePicker(state) {
  const min = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return `<label class="field">Exam date<input type="date" data-bind="examDate" min="${min}" value="${state.examDate}"></label>`;
}

function priorPicker(state, certs) {
  return `<p class="fineprint">Select any you already hold or have attempted — none is fine.</p>` +
    certs.filter((c) => c.id !== state.certId).map((c) => `
      <label class="choice">
        <input type="checkbox" data-bind="priorCerts" value="${c.id}" ${state.priorCerts.includes(c.id) ? "checked" : ""}>
        ${c.name} (${c.code})
      </label>`).join("");
}

function awsPicker(state) {
  const opts = [["none", "No AWS knowledge yet"], ["conceptual", "Conceptual only — read about services"], ["hands-on-some", "Hands-on with some AWS services"], ["hands-on-daily", "Daily hands-on with AWS"]];
  return opts.map(([v, l]) => opt(v, l, { bind: "awsLevel", state })).join("");
}

function expPicker(state) {
  const opts = [["none", "No cloud or programming experience"], ["programming", "Programming / development"], ["it-ops", "IT operations, systems or networking"], ["cloud-other", "Cloud professional on another platform"]];
  return opts.map(([v, l]) => opt(v, l, { bind: "experience", state })).join("");
}

function hoursPicker(state) {
  return `
    <label class="field">Study hours per day: <output id="hrs-out">${state.dailyHours}</output>
      <input type="range" data-bind="dailyHours" min="0.5" max="8" step="0.5" value="${state.dailyHours}" oninput="document.getElementById('hrs-out').value=this.value">
    </label>
    <label class="field">Study days per week: <output id="days-out">${state.studyDaysPerWeek}</output>
      <input type="range" data-bind="studyDaysPerWeek" min="1" max="7" step="1" value="${state.studyDaysPerWeek}" oninput="document.getElementById('days-out').value=this.value">
    </label>`;
}

function stylePicker(state) {
  const opts = [["video", "Video courses"], ["docs", "Documentation and reading"], ["labs", "Hands-on labs and projects"], ["mixed", "A combination of all"]];
  return opts.map(([v, l]) => opt(v, l, { bind: "style", state })).join("");
}
