// Feasibility and pacing math. Pure functions, no DOM.

const DAY_MS = 24 * 60 * 60 * 1000;

export function computeSchedule(cert, profileResult, answers) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(answers.examDate + "T00:00:00");

  const daysLeft = Math.max(0, Math.round((exam - today) / DAY_MS));
  const weeksLeft = daysLeft / 7;

  const daily = Number(answers.dailyHours) || 1;
  const perWeek = Number(answers.studyDaysPerWeek) || 5;

  // 15% buffer absorbs missed days.
  const availableHours = daily * perWeek * weeksLeft * 0.85;
  const requiredHours = (cert.hoursByProfile || {})[profileResult.profile] || 0;
  const feasible = availableHours >= requiredHours && daysLeft >= 7;

  const shortfallHours = Math.max(0, requiredHours - availableHours);
  const suggestedWeeks = requiredHours > 0
    ? Math.ceil(requiredHours / (daily * perWeek * 0.85))
    : 1;
  const suggestedDate = new Date(today.getTime() + suggestedWeeks * 7 * DAY_MS);

  return {
    today,
    exam,
    daysLeft,
    weeksLeft,
    availableHours: round1(availableHours),
    requiredHours,
    feasible,
    shortfallHours: round1(shortfallHours),
    suggestedDate: isoDate(suggestedDate),
    suggestedWeeks,
    studyDays: Math.max(1, Math.floor(weeksLeft * perWeek)),
    surplusRatio: requiredHours > 0 ? round1(availableHours / requiredHours) : 0,
    dailyHours: daily,
    studyDaysPerWeek: perWeek,
  };
}

// Phase hour weights per profile; each table sums to 1.
function baseWeights(profileName) {
  if (profileName === "novice") {
    return { fundamentals: 0.12, core: 0.38, handsOn: 0.22, practice: 0.08, mock: 0.12, revision: 0.08 };
  }
  if (profileName === "intermediate") {
    return { fundamentals: 0.04, core: 0.34, handsOn: 0.26, practice: 0.10, mock: 0.14, revision: 0.12 };
  }
  return { fundamentals: 0, core: 0.28, handsOn: 0.28, practice: 0.12, mock: 0.18, revision: 0.14 };
}

export function phaseWeights(profileResult, surplusRatio) {
  const w = baseWeights(profileResult.profile);
  // Comfortable timelines deepen hands-on time instead of inventing filler.
  if (surplusRatio >= 1.4) {
    w.core -= 0.06;
    w.handsOn += 0.06;
  }
  if (profileResult.skipFundamentals) w.fundamentals = 0;
  return w;
}

export function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

export function round1(n) {
  return Math.round(n * 10) / 10;
}
