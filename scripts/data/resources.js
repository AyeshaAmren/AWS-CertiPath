// Resource pool.
// - Official AWS resources form the core path; community items are badged
//   optional (official:false) and always render after official ones.
// - Cloud Practitioner and Solutions Architect Associate have hand-curated
//   packs; every other active exam gets a standardized official pack generated
//   from PACK_CONFIG below, so adding an exam needs only a config row.
// - Pricing is stated only where verifiable; otherwise "check current pricing".

const EXAM_PREP = "https://skillbuilder.aws/#exam-prep";
const SB_LEARN = "https://explore.skillbuilder.aws/learn";

// Certifications whose beginners start from cloud fundamentals.
const CLOUD_FUNDAMENTALS_CERTS = [
  "clf-c02", "saa-c03", "dva-c03", "soa-c03", "dea-c01", "mla-c02",
  "sap-c03", "dop-c02", "aip-c01", "ans-c01", "scs-c03",
];
// Certifications whose beginners start from AI/ML fundamentals.
const AI_FUNDAMENTALS_CERTS = ["aib-c01", "aif-c01", "mla-c02", "aip-c01"];

// id, exam display name, guide URL.
const PACK_CONFIG = [
  ["aib-c01", "AWS Certified AI Business Strategist (AIB-C01)", GUIDE("ai-business-strategist-01")],
  ["aif-c01", "AWS Certified AI Practitioner (AIF-C01)", GUIDE("ai-practitioner-01")],
  ["dva-c03", "AWS Certified Developer - Associate (DVA-C03)", GUIDE("developer-associate-03")],
  ["soa-c03", "AWS Certified CloudOps Engineer - Associate (SOA-C03)", GUIDE("sysops-administrator-associate-03")],
  ["dea-c01", "AWS Certified Data Engineer - Associate (DEA-C01)", GUIDE("data-engineer-associate-01")],
  ["mla-c02", "AWS Certified Machine Learning Engineer - Associate (MLA-C02)", GUIDE("machine-learning-engineer-associate-02")],
  ["sap-c03", "AWS Certified Solutions Architect - Professional (SAP-C03)", GUIDE("solutions-architect-professional-03")],
  ["dop-c02", "AWS Certified DevOps Engineer - Professional (DOP-C02)", GUIDE("devops-engineer-professional-02")],
  ["aip-c01", "AWS Certified Generative AI Developer - Professional (AIP-C01)", GUIDE("ai-professional-01")],
  ["ans-c01", "AWS Certified Advanced Networking - Specialty (ANS-C01)", GUIDE("advanced-networking-specialty-01")],
  ["scs-c03", "AWS Certified Security - Specialty (SCS-C03)", GUIDE("security-specialty-03")],
];

function GUIDE(slug) {
  return "https://docs.aws.amazon.com/aws-certification/latest/" + slug + "/" + slug + ".html";
}

const SUB_NOTE = "Free components; parts of the plan may need a subscription — check current pricing";

function packFor([id, label, guideUrl]) {
  return [
    {
      id: id + "-core", certs: [id], phase: "core", official: true, optional: false,
      platform: "AWS Skill Builder",
      name: "Exam Prep plan: " + label,
      url: EXAM_PREP,
      teaches: "Official Skill Builder exam-prep content sequenced across this exam's published content domains.",
      why: "Follows the official content outline for this exam; each domain's task statements map onto plan modules, so coverage can be checked against the guide.",
      pricing: SUB_NOTE, styles: ["video", "labs"],
    },
    {
      id: id + "-labs", certs: [id], phase: "hands-on", official: true, optional: false,
      platform: "AWS Skill Builder",
      name: "Hands-on labs inside the exam prep plan for " + label,
      url: EXAM_PREP,
      teaches: "Guided labs accompanying the official plan: exercise the exam's in-scope services in a sandbox console.",
      why: "The official target candidate is assumed to be hands-on with these services; labs close that gap faster than re-reading.",
      pricing: SUB_NOTE, styles: ["labs"],
    },
    {
      id: id + "-practice", certs: [id], phase: "practice", official: true, optional: false,
      platform: "AWS Skill Builder",
      name: "Official Practice Question Set for " + label,
      url: EXAM_PREP,
      teaches: "Official-style items with explanations tied to the published task statements, plus topic-level feedback.",
      why: "The closest public signal of real exam phrasing; its feedback drives the gap-list revision loop.",
      pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
    },
    {
      id: id + "-mock", certs: [id], phase: "mock", official: true, optional: false,
      platform: "AWS Skill Builder",
      name: "Official Practice Exam for " + label + " (timed)",
      url: EXAM_PREP,
      teaches: "A full-length timed run under exam conditions with a score report.",
      why: "Pacing rehearsal before booking; this plan treats 80%+ on consecutive mocks as the go-signal.",
      pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
    },
    {
      id: id + "-revision", certs: [id], phase: "revision", official: true, optional: false,
      platform: "AWS documentation",
      name: label + " exam guide — content outline, task statements, in-scope services",
      url: guideUrl,
      teaches: "The authoritative per-domain task statements plus the official in-scope and out-of-scope service lists.",
      why: "Final-week revision should mirror the published scope exactly; the out-of-scope list tells you what to stop worrying about.",
      pricing: "free", styles: ["docs"],
    },
  ];
}

export const RESOURCES = [
  // ---- shared fundamentals ----
  {
    id: "sb-cloud-essentials", certs: CLOUD_FUNDAMENTALS_CERTS, phase: "fundamentals",
    official: true, optional: false, platform: "AWS Skill Builder",
    name: "AWS Cloud Practitioner Essentials (Cloud Fundamentals)",
    url: SB_LEARN,
    teaches: "Cloud concepts, the AWS global infrastructure model, core compute/storage/network/database services, the shared responsibility model, security basics and pricing mechanics.",
    why: "Builds the vocabulary every later phase depends on. Novice profiles start here; skipped or shortened for experienced profiles.",
    pricing: "free", styles: ["video", "docs"],
  },
  {
    id: "sb-ai-fundamentals", certs: AI_FUNDAMENTALS_CERTS, phase: "fundamentals",
    official: true, optional: false, platform: "AWS Skill Builder",
    name: "AWS AI and ML fundamentals (Skill Builder foundational AI learning)",
    url: SB_LEARN,
    teaches: "AI, ML and generative AI concepts, model types and their business applications, plus responsible-AI basics.",
    why: "The AI-focused exams assume AI literacy before their domain content starts; this is the beginner on-ramp for those certifications.",
    pricing: "free", styles: ["video", "docs"],
  },

  // ---- Cloud Practitioner (hand-curated) ----
  {
    id: "sb-clf-essentials-core", certs: ["clf-c02"], phase: "core", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Cloud Practitioner Essentials — full course",
    url: SB_LEARN,
    teaches: "Each CLF-C02 domain end to end: cloud value, security and compliance, core technology services, billing and support plans.",
    why: "Maps one-to-one onto the four published exam domains, so study coverage can be checked against the official content outline.",
    pricing: "free", styles: ["video", "docs"],
  },
  {
    id: "sb-cloudquest", certs: ["clf-c02", "saa-c03"], phase: "hands-on", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Cloud Quest (Cloud Practitioner / Solutions Architect roles)",
    url: SB_LEARN,
    teaches: "Gamified real-console exercises: IAM users and policies, EC2 launches, S3 static hosting, VPC basics.",
    why: "Exam items describe services and their use cases; configuring them yourself makes those descriptions stick.",
    pricing: "Free tier available; some roles require a subscription — check current pricing", styles: ["labs"],
  },
  {
    id: "sb-clf-practice-qs", certs: ["clf-c02"], phase: "practice", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Certified Cloud Practitioner Official Practice Question Set (CLF-C02)",
    url: EXAM_PREP,
    teaches: "Official-style items with explanations tied to the published task statements, plus topic-level feedback.",
    why: "Official items are the closest public signal of real exam phrasing; their feedback drives your personal gap list.",
    pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
  },
  {
    id: "sb-clf-mock", certs: ["clf-c02"], phase: "mock", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Certified Cloud Practitioner Official Practice Exam (timed)",
    url: EXAM_PREP,
    teaches: "A full-length timed run under exam conditions with a score report.",
    why: "Builds pacing stamina. Target: 80%+ on consecutive attempts before exam day; review every wrong answer against the exam guide.",
    pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
  },
  {
    id: "guide-clf", certs: ["clf-c02"], phase: "revision", official: true, optional: false,
    platform: "AWS documentation",
    name: "CLF-C02 exam guide — content outline, task statements, in-scope services",
    url: GUIDE("cloud-practitioner-02"),
    teaches: "The authoritative per-domain task statements plus the official in-scope and out-of-scope service lists.",
    why: "Final-week revision should mirror the published scope exactly; anything outside this list is not examinable.",
    pricing: "free", styles: ["docs"],
  },
  {
    id: "udemy-clf-maarek", certs: ["clf-c02"], phase: "core", official: false, optional: true,
    platform: "Udemy",
    name: "Ultimate AWS Certified Cloud Practitioner CLF-C02 (community course)",
    url: "https://www.udemy.com/",
    teaches: "A structured video walkthrough of all CLF-C02 domains with worked examples.",
    why: "Popular community alternative for taught video pacing. Optional — the official free course covers the same scope.",
    pricing: "paid", styles: ["video"],
  },
  {
    id: "td-clf-mock", certs: ["clf-c02"], phase: "mock", official: false, optional: true,
    platform: "Tutorials Dojo",
    name: "CLF-C02 practice exam set (community)",
    url: "https://portal.tutorialsdojo.com/",
    teaches: "Additional timed mock exams with per-domain review mode.",
    why: "Optional extra mock volume beyond the official set. Confirm the set targets CLF-C02 before buying.",
    pricing: "paid", styles: ["mixed"],
  },

  // ---- Solutions Architect Associate (hand-curated) ----
  {
    id: "sb-saa-examprep", certs: ["saa-c03"], phase: "core", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "Exam Prep plan: AWS Certified Solutions Architect - Associate (SAA-C03)",
    url: EXAM_PREP,
    teaches: "Official courses and labs sequenced across all four SAA-C03 domains: secure, resilient, high-performing and cost-optimized design.",
    why: "Follows the published domain weightings directly, including the Well-Architected-based design tasks the exam validates.",
    pricing: SUB_NOTE, styles: ["video", "labs"],
  },
  {
    id: "sb-saa-practice-qs", certs: ["saa-c03"], phase: "practice", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Certified Solutions Architect - Associate Official Practice Question Set (SAA-C03)",
    url: EXAM_PREP,
    teaches: "Official-style scenario items with explanations mapped to the four design domains.",
    why: "SAA-C03 items are scenario-driven; official questions calibrate how deeply each scenario must be analyzed.",
    pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
  },
  {
    id: "sb-saa-mock", certs: ["saa-c03"], phase: "mock", official: true, optional: false,
    platform: "AWS Skill Builder",
    name: "AWS Certified Solutions Architect - Associate Official Practice Exam (timed)",
    url: EXAM_PREP,
    teaches: "A full-length timed run with score breakdown.",
    why: "The associate exam rewards disciplined pacing; 80%+ on consecutive mocks is this plan's go-signal.",
    pricing: "Included with an AWS Skill Builder subscription — check current pricing", styles: ["mixed"],
  },
  {
    id: "guide-saa", certs: ["saa-c03"], phase: "revision", official: true, optional: false,
    platform: "AWS documentation",
    name: "SAA-C03 exam guide — content outline, task statements, in-scope services",
    url: GUIDE("solutions-architect-associate-03"),
    teaches: "Authoritative per-domain task statements plus official in-scope and out-of-scope service lists for this exam version.",
    why: "Defines exactly what is examinable in the final revision week.",
    pricing: "free", styles: ["docs"],
  },
  {
    id: "udemy-saa-maarek", certs: ["saa-c03"], phase: "core", official: false, optional: true,
    platform: "Udemy",
    name: "Ultimate AWS Certified Solutions Architect Associate SAA-C03 (community course)",
    url: "https://www.udemy.com/",
    teaches: "Taught video coverage of all four design domains with architecture walkthroughs.",
    why: "Optional community favorite for video-first learners; the official exam prep plan covers the same scope.",
    pricing: "paid", styles: ["video"],
  },
  {
    id: "td-saa-mock", certs: ["saa-c03"], phase: "mock", official: false, optional: true,
    platform: "Tutorials Dojo",
    name: "SAA-C03 practice exam set (community)",
    url: "https://portal.tutorialsdojo.com/",
    teaches: "Additional scenario-heavy mocks with per-domain review.",
    why: "Optional extra mock volume. Confirm the set targets SAA-C03 before purchasing.",
    pricing: "paid", styles: ["mixed"],
  },
];

// Merge generated standardized packs for the remaining exams.
PACK_CONFIG.forEach((cfg) => {
  packFor(cfg).forEach((entry) => RESOURCES.push(entry));
});

export function resourcesFor(certId, phase) {
  return RESOURCES.filter((r) => r.certs.includes(certId) && r.phase === phase);
}
