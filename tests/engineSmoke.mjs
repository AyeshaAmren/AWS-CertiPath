// Headless smoke test for the pure engine: profiles, scheduling feasibility,
// roadmap assembly and share-link round-trip. Run with: npm test (or node tests/engineSmoke.mjs)

import { CERTS, findCert } from "../scripts/data/certifications.js";
import { resourcesFor } from "../scripts/data/resources.js";
import { deriveProfile } from "../scripts/engine/profile.js";
import { computeSchedule } from "../scripts/engine/schedule.js";
import { buildRoadmap } from "../scripts/engine/roadmap.js";
import { encodeAnswers, decodeAnswers } from "../scripts/ui/share.js";

let failures = 0;
function check(name, condition) {
  if (condition) console.log("PASS " + name);
  else { failures += 1; console.error("FAIL " + name); }
}

function examDateInDays(days) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

// 1) Data integrity: every active cert has hours, domains, sources and a full resource pack.
const active = CERTS.filter((c) => c.status === "active");
check("13 active certifications present", active.length === 13);
active.forEach((cert) => {
  const hours = cert.hoursByProfile;
  check(cert.code + " has hour estimates for all profiles", !!hours && hours.novice > hours.experienced);
  check(cert.code + " has domains and sources", cert.domains.length > 0 && cert.sources.length >= 1);
  ["core", "hands-on", "practice", "mock", "revision"].forEach((phase) => {
    check(cert.code + " has a " + phase + " resource", resourcesFor(cert.id, phase).length > 0);
  });
  const fundamentals = resourcesFor(cert.id, "fundamentals").length > 0;
  check(cert.code + " has a fundamentals resource", fundamentals);
});

// 2) Beginner, tight timeline -> infeasible with a suggested date.
const clf = findCert("clf-c02");
const noviceAnswers = {
  certId: "clf-c02", examDate: examDateInDays(21),
  priorCerts: [], awsLevel: "none", experience: "none",
  dailyHours: "1", studyDaysPerWeek: "5", style: "mixed",
};
const noviceProfile = deriveProfile(noviceAnswers);
check("absolute beginner derives novice profile", noviceProfile.profile === "novice");
const tightSchedule = computeSchedule(clf, noviceProfile, noviceAnswers);
check("21 days at 1h/5d is flagged infeasible for CLF novice", tightSchedule.feasible === false && tightSchedule.shortfallHours > 0);
check("suggested date returned", typeof tightSchedule.suggestedDate === "string" && tightSchedule.suggestedDate.length === 10);

// 3) Comfortable timeline -> feasible roadmap with full structure.
const comfyAnswers = Object.assign({}, noviceAnswers, { examDate: examDateInDays(90) });
const comfySchedule = computeSchedule(clf, noviceProfile, comfyAnswers);
check("90 days at 1h/5d is feasible for CLF novice", comfySchedule.feasible === true);
const comfyRoadmap = buildRoadmap(clf, comfyAnswers, noviceProfile, comfySchedule);
check("roadmap has study days", comfyRoadmap.days.length > 10);
check("novice roadmap includes fundamentals phase", comfyRoadmap.phases.some((p) => p.key === "fundamentals"));
check("every phase lists resources", comfyRoadmap.phases.every((p) => p.resources.length > 0));
check("every day has positive hours and a date", comfyRoadmap.days.every((d) => d.hours > 0 && /^\d{4}-\d{2}-\d{2}$/.test(d.date)));
check("final day covers exam logistics", /logistics/i.test(comfyRoadmap.days[comfyRoadmap.days.length - 1].label));
check("milestones group days weekly (fewer milestones than days)", comfyRoadmap.milestones.length < comfyRoadmap.days.length);
check("countdown matches exam distance", comfyRoadmap.countdownDays >= 88 && comfyRoadmap.countdownDays <= 90);

// 4) Experienced holder of CLF skips fundamentals on a later exam.
const saa = findCert("saa-c03");
const expAnswers = {
  certId: "saa-c03", examDate: examDateInDays(120),
  priorCerts: ["clf-c02"], awsLevel: "hands-on-daily", experience: "cloud-other",
  dailyHours: "2", studyDaysPerWeek: "6", style: "labs",
};
const expProfile = deriveProfile(expAnswers);
check("hands-on daily + prior cert derives experienced profile", expProfile.profile === "experienced");
check("experienced CLF holder skips fundamentals", expProfile.skipFundamentals === true);
const expRoadmap = buildRoadmap(saa, expAnswers, expProfile, computeSchedule(saa, expProfile, expAnswers));
check("experienced roadmap omits fundamentals phase", !expRoadmap.phases.some((p) => p.key === "fundamentals"));

// 5) Share-link round trip preserves answers.
const encoded = encodeAnswers(expAnswers);
const decoded = decodeAnswers(encoded);
check("share encoding round-trips answers", decoded && decoded.certId === "saa-c03" && decoded.examDate === expAnswers.examDate);

// 6) Retired exams are never roadmapped.
check("retired DVA-C02 points to successor", findCert("dva-c02").upgradedTo === "dva-c03");

console.log(failures === 0 ? "\nAll engine checks passed." : "\n" + failures + " check(s) failed.");
process.exit(failures === 0 ? 0 : 1);
