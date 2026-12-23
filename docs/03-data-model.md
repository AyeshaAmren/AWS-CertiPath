# Data Model and Certification Data Preparation Plan

Companion to docs/01-specification.md and docs/02-architecture.md.

## 1. Why JS data modules instead of JSON

The two data files (`certifications.js`, `resources.js`) export arrays of plain objects. ES-module imports avoid `fetch` + CORS edge cases on static hosts, keep the files editable by hand, and allow comments (JSON cannot hold comments). Each entry carries its own verification date so partial refreshes are safe.

## 2. Certification object (certifications.js)

```
{
  id: "clf-c02",
  code: "CLF-C02",
  name: "AWS Certified Cloud Practitioner",
  level: "foundational",            // business | foundational | associate | professional | specialty
  status: "active",                 // active | retiring | retired | beta
  upgradedTo: null,                 // set when status != active (e.g. DVA-C02 -> DVA-C03)
  summary: "One-sentence purpose of the exam.",
  examDetails: {
    durationMinutes: 90,
    questionCount: 65,
    questionFormat: "multiple choice / multiple response",
    passingScore: "scaled score of 700 out of 1000 (per official exam guide)",
    costUsd: 100,
    delivery: ["online proctored", "test center"],
    languages: ["EN", "..."]
  },
  domains: [
    { name: "Domain 1: Cloud Concepts", weightPercent: 24 }
    // ... exact names/weights copied from the official exam guide page
  ],
  prereqNote: "Officially there is no prerequisite; recommended prior exposure is ...",
  typicalRoles: ["cloud sales", "support", "junior cloud roles"],
  hoursByProfile: { novice: 45, intermediate: 30, experienced: 15 },
  verifiedAsOf: "2026-02-14",
  sources: [
    "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
    "https://aws.amazon.com/certification/certified-cloud-practitioner/"
  ]
}
```

Notes:

- `hoursByProfile` values are planning estimates owned by this project, derived from the official exam guide's recommended-experience wording plus community preparation reports; they are labeled "estimated preparation time" in the UI so they are never mistaken for AWS-published facts.
- All fields under `examDetails` must be copied from the official guide or certification page during verification; if a fact cannot be verified it is omitted rather than guessed.
- `status` exists because AWS upgrades exams (for example DVA-C02 → DVA-C03, SOA-C02 → SOA-C03, SAP-C02 → SAP-C03) and retires specialties; retired entries power a "this exam moved here" notice instead of a roadmap.

## 3. Resource object (resources.js)

```
{
  id: "skillbuilder-clf-essentials",
  certs: ["clf-c02"],
  phase: "core",                     // fundamentals | core | hands-on | practice | mock | revision
  official: true,
  platform: "AWS Skill Builder",
  name: "AWS Cloud Practitioner Essentials",
  url: "https://explore.skillbuilder.aws/learn",
  teaches: "Cloud concepts, AWS core services, security model, pricing basics.",
  why: "Maps directly to the Cloud Concepts and Billing domains of CLF-C02.",
  pricing: "free",                  // free | paid | subscription | "check current pricing"
  styles: ["video", "docs"],        // video | docs | labs | mixed
  optional: false                   // true renders an "optional/community" badge
}
```

Resource-pool rules:

- Each active certification needs, at minimum: fundamentals entry (for novice paths), core learning entries covering every exam domain, at least one hands-on/lab entry, practice-question entries, mock-exam entries, and revision material — official-first.
- Community/optional resources (for example widely used Udemy courses and practice-exam sets) are allowed with `official: false, optional: true` and are always rendered after official ones.
- Multi-cert resources (for example Skill Builder learning plans that cover several associate exams) list every applicable cert id.

## 4. Verification routine (to be executed for every cert entry)

1. Open the exam guide page from the official index (docs.aws.amazon.com/aws-certification/latest/examguides/) and copy exam facts, domains and weights.
2. Open the certification's aws.amazon.com/certification page for cost/delivery/language confirmation.
3. On AWS Skill Builder, locate the exam-prep learning plan and note its component courses; record links.
4. Locate hands-on options: Skill Builder labs, AWS Cloud Quest quests, AWS Workshop Studio content.
5. Where a community resource is included, open its page to confirm it targets the current exam code.
6. Stamp `verifiedAsOf` with the verification date; never backdate.

## 5. Worked example to validate the model (Cloud Practitioner)

To be produced during the data stage: the full CLF-C02 entry plus its resource pool, reviewed together before generating the remaining twelve entries, so any model correction costs one edit instead of thirteen.
