// Assembles the day-by-day plan. Pure: inputs in, plain object out.

import { isoDate, phaseWeights } from "./schedule.js";
import { resourcesFor } from "../data/resources.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const PHASES = [
  { key: "fundamentals", label: "Fundamentals" },
  { key: "core", label: "Core learning (official courses)" },
  { key: "handsOn", label: "Hands-on labs and console practice" },
  { key: "practice", label: "Topic-wise practice questions" },
  { key: "mock", label: "Mock exams and gap-list review" },
  { key: "revision", label: "Final revision and exam logistics" },
];

// Choose study dates spread across each ISO week so weekly quotas hold.
function pickStudyDates(today, exam, perWeek) {
  const dates = [];
  const totalDays = Math.round((exam - today) / DAY_MS);
  const step = Math.max(1, Math.floor(7 / perWeek));
  for (let offset = 1; offset <= totalDays - 1; offset += step) {
    dates.push(new Date(today.getTime() + offset * DAY_MS));
  }
  // Keep the two calendar days before the exam as light revision.
  return dates.slice(0, Math.max(0, dates.length - 2));
}

function dayLabel(phaseKey, cert, index) {
  const domain = cert.domains && cert.domains.length
    ? cert.domains[index % cert.domains.length]
    : null;
  switch (phaseKey) {
    case "fundamentals":
      return "Cloud fundamentals — AWS Cloud Practitioner Essentials course segment";
    case "core":
      return domain ? `Official course study — focus: ${domain.name} (task statements in the exam guide)` : "Official course study";
    case "handsOn":
      return domain ? `Lab day — build and break a scenario around: ${domain.name}` : "Lab day in the AWS console";
    case "practice":
      return domain ? `Practice questions — topic block: ${domain.name}` : "Practice question block";
    case "mock":
      return "Timed mock exam, then write every wrong answer into your gap list and re-study it";
    case "revision":
      return "Light revision from the official exam guide; no new material";
    default:
      return "Study session";
  }
}

export function buildRoadmap(cert, answers, profileResult, schedule, resourcesLookup = resourcesFor) {
  const weights = scheduleWeights(profileResult, schedule);

  const phases = PHASES.filter((p) => weights[p.key] > 0).map((p) => ({
    key: p.key,
    label: p.label,
    plannedHours: Math.round(schedule.requiredHours * weights[p.key]),
    resources: resourcesLookup(cert.id, phaseResourceKey(p.key)),
  }));

  const studyDates = pickStudyDates(schedule.today, schedule.exam, schedule.studyDaysPerWeek);
  const totalPlanHours = phases.reduce((sum, p) => sum + p.plannedHours, 0) || 1;
  const perDayHours = Math.max(0.5, Math.round((totalPlanHours / Math.max(studyDates.length, 1)) * 10) / 10);

  const days = [];
  let phaseIdx = 0;
  let hoursLeftInPhase = phases.length ? phases[0].plannedHours : 0;

  studyDates.forEach((date, i) => {
    let phase = phases[phaseIdx];
    while (phase && hoursLeftInPhase <= 0) {
      phaseIdx += 1;
      phase = phases[phaseIdx];
      hoursLeftInPhase = phase ? phase.plannedHours : 0;
    }
    const key = phase ? phase.key : "revision";
    const label = i === studyDates.length - 1
      ? "Final light revision and exam logistics: verify ID, test the proctoring setup, sleep early"
      : dayLabel(key, cert, i);
    days.push({
      date: isoDate(date),
      phaseKey: key,
      hours: key === "revision" ? Math.min(perDayHours, 1) : perDayHours,
      label,
    });
    hoursLeftInPhase -= perDayHours;
  });

  // Un-allocated phase content is folded into the final study day's label.
  if (phaseIdx < phases.length - 1 && days.length) {
    const last = days[days.length - 1];
    last.label += " (include any unfinished phase items here)";
  }

  const milestones = buildMilestones(days, cert);
  const roadmapId = cert.id + "-" + simpleHash(JSON.stringify(answers));

  return {
    id: roadmapId,
    cert,
    answers,
    profile: profileResult.profile,
    schedule,
    phases,
    days,
    milestones,
    countdownDays: schedule.daysLeft,
  };
}

function scheduleWeights(profileResult, schedule) {
  return phaseWeights(profileResult, schedule.surplusRatio);
}

function phaseResourceKey(engineKey) {
  return { fundamentals: "fundamentals", core: "core", handsOn: "hands-on", practice: "practice", mock: "mock", revision: "revision" }[engineKey];
}

function buildMilestones(days, cert) {
  const byWeek = new Map();
  days.forEach((d) => {
    const wk = isoWeekKey(d.date);
    if (!byWeek.has(wk)) byWeek.set(wk, []);
    byWeek.get(wk).push(d);
  });
  return [...byWeek.entries()].map(([wk, list], i) => ({
    title: `Week ${i + 1} (${wk})`,
    hours: Math.round(list.reduce((s, d) => s + d.hours, 0) * 10) / 10,
    focus: [...new Set(list.map((d) => PHASES.find((p) => p.key === d.phaseKey)?.label || "Study"))].join(" → "),
  }));
}

function isoWeekKey(dateStr) {
  // Key = ISO Monday of the day's week, so milestone grouping is weekly.
  const d = new Date(dateStr + "T00:00:00Z");
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

function simpleHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
