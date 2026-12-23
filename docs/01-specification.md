# AWS CertiPath — Product Specification

Product name: **AWS CertiPath** (AWS Certification Roadmap Generator)

Version: 0.2 (draft for review)
Status: stage 2 of the staged build plan. No application code exists yet.

## 1. Problem statement

AWS offers many certifications across Foundational, Associate, Professional and Specialty levels. Learners routinely do not know:

- Which certification matches their background and goal.
- What knowledge is assumed before starting a given exam.
- Which specific resources teach that exam's domains.
- Where to practise hands-on, and how much preparation is realistic.
- How to turn an exam date into a day-by-day plan.

The application converts a short questionnaire into a personalized, day-by-day preparation roadmap that names exact resources, with official AWS sources preferred.

## 2. Users and personas

- **Beginner Rita** — no cloud or IT background, targets Cloud Practitioner. Needs fundamentals first, plain language, and a pace she can keep.
- **Career switcher Sam** — some IT or programming experience, targets Solutions Architect Associate. Needs skipped fundamentals and an architecture-focused path.
- **Developer Dana** — builds apps, targets Developer Associate or Data Engineer Associate. Learns fastest through labs and code.
- **Experienced Eddie** — holds an Associate cert, targets Professional or Specialty. Needs advanced content, practice exams and a plan that respects his limited hours.

## 3. Scope

### In scope for v1

- Static, public web application; no backend, no login, no accounts.
- Catalog of all currently active AWS certifications (see section 4), browsable by level.
- Personalization questionnaire (section 5).
- Schedule engine that converts exam date + daily hours + background into a day-by-day plan (sections 6 and 7).
- Roadmap output on screen with phase breakdown, weekly milestones, resource cards, mock-exam dates, final checklist.
- Download as PDF (browser print stylesheet) and as a plain checklist file.
- "Last verified" date and source list per certification, visible in the UI.
- Responsive layout for desktop, tablet and mobile.
- Certification recommender: an optional short wizard ("not sure which certification?") that maps the user's goal, current background and preferred hands-on depth to a suggested certification, with reasoning shown and every other certification still one click away.
- Shareable roadmap links: questionnaire answers are encoded into the page URL, so a generated plan can be reopened later or sent to someone else with no backend involved.
- Local progress tracking: roadmap day entries carry checkboxes whose state persists in the browser's localStorage only, and the roadmap header shows a live exam countdown badge.

### Out of scope for v1 (planned later)

- User accounts and server-side saved roadmaps or dashboards (planned as a later AWS-backed phase). Browser-local checkbox progress is in scope for v1 and never leaves the user's device.
- Backend API, database, server-side PDF rendering.
- Localization beyond English.
- Guaranteeing exam pass or republishing AWS-copyrighted exam content.

## 4. Certification scope (verified against official AWS exam guides)

Source: AWS Certification Exam Guides index (docs.aws.amazon.com/aws-certification/latest/examguides/aws-certification-exam-guides.html), checked during drafting of this spec. Each entry in the data file records its own `verifiedAsOf` date.

**Business level (1):**
- AWS Certified AI Business Strategist — AIB-C01

**Foundational level (2):**
- AWS Certified Cloud Practitioner — CLF-C02
- AWS Certified AI Practitioner — AIF-C01

**Associate level (5):**
- AWS Certified Solutions Architect Associate — SAA-C03
- AWS Certified Developer Associate — DVA-C03
- AWS Certified CloudOps Engineer Associate — SOA-C03
- AWS Certified Data Engineer Associate — DEA-C01
- AWS Certified Machine Learning Engineer Associate — MLA-C02

**Professional level (3):**
- AWS Certified Solutions Architect Professional — SAP-C03
- AWS Certified DevOps Engineer Professional — DOP-C02
- AWS Certified Generative AI Developer Professional — AIP-C01

**Specialty level (2):**
- AWS Certified Advanced Networking — ANS-C01
- AWS Certified Security — SCS-C03

Retired or replaced exams (for example DVA-C02, SOA-C02, SAP-C02, and the retired Database and SAP on AWS specialties) are stored with `status: "retired"` and an `upgradedTo` pointer so the UI can redirect users, but no roadmap is generated for them.

Adding a future exam means appending one object to the data file; nothing else in the application changes.

## 5. Personalization questionnaire

Asked before generation, one screen per group, with back/forward navigation:

1. Target certification (from active list above).
2. Planned exam date (date picker; must be in the future).
3. Related AWS certifications already attempted or completed (multi-select from the catalog).
4. Current AWS knowledge level (none / conceptual only / hands-on with some services / daily hands-on).
5. Previous cloud or programming experience (none / some programming / IT ops or networking / cloud professional on another platform).
6. Study hours available per day (0.5–8, in 0.5 steps) and study days per week (1–7).
7. Preferred learning style (videos / documentation / hands-on labs / mixed).

Answers 3, 4 and 5 determine the starting profile (novice, intermediate, experienced) which selects the entry point of the learning path and the estimated required hours. Answer 7 weights which optional resources are surfaced first, never removing core resources. Answer 6 plus the exam date determine feasibility and pacing.

For users who arrive undecided, an optional recommender wizard precedes the questionnaire. It asks three questions (primary goal, current background, intended hands-on depth) and maps them to a suggested active certification, shows why that exam fits, and links straight into the questionnaire with that certification preselected. Users can always ignore the suggestion and pick any certification manually.

## 6. Roadmap content requirements

Every generated roadmap contains these phases, sized by available time:

1. **Fundamentals** (skipped or shortened for experienced profiles).
2. **Core learning** — specific AWS Skill Builder courses and learning plans, plus the official exam guide domains.
3. **Hands-on practice** — specific labs: AWS Skill Builder labs, AWS Cloud Quest, workshops hosted under AWS Workshop Studio, and guided free-tier console exercises, plus a small project where relevant.
4. **Practice questions** — topic-wise practice sets, official AWS sample questions first.
5. **Mock exams** — timed full-length mocks with a score target and gap-list review routine.
6. **Final revision and exam-day checklist.**

For every recommended resource the UI shows: exact name, platform, direct link, what the learner will learn, why it matters for the selected exam, and free/paid status where verifiable.

Rules:

- Official AWS resources (Skill Builder, docs, Workshop Studio, AWS Builder Center content) form the core path.
- Third-party resources (for example a Udemy video course or a community practice-exam set) are permitted and often valuable, but are always labeled **optional / community** and are never presented as exam requirements.
- Paid status is stated only when verifiable at verification time; otherwise it says "check current pricing".
- No resource is recommended that is only rumored to exist; every entry carries a link that was opened during verification.

## 7. Scheduling rules

- Required study hours are stored per certification, per starting profile (for example CLF-C02 novice ≈ 45 h, intermediate ≈ 30 h, experienced ≈ 15 h; exact tables live in the data file, one per exam).
- Available hours = daily hours × study days per week × weeks remaining, reduced by a 15% buffer for missed days.
- If available hours < required hours, the app shows a clear warning: how many hours short, the realistic earliest exam date at this pace, and a one-click "use suggested date" action.
- If time is plentiful, the app lengthens hands-on and practice phases and marks extra depth as optional rather than inventing filler.
- Day-level entries aggregate into weekly milestones; the last 2 days before the exam are always light revision plus logistics (ID check, testing environment for online proctoring).
- Every roadmap lists exam logistics facts (duration, question count, delivery options, cost) from official pages.

## 8. Non-functional requirements

- Usable without JavaScript knowledge; no install; works from a public URL.
- Keyboard navigable, semantic HTML, sufficient color contrast, readable on a 360 px-wide phone.
- Fast: a static site with no framework build step; target well under one second to interactive on typical connections.
- No personal data collected or transmitted; answers stay in the browser tab and vanish on close (v1).
- Every certification page cites its official sources and its `verifiedAsOf` date.

## 9. Acceptance criteria (v1)

1. A user can browse all active certifications grouped by level and open details for each.
2. Completing the questionnaire for any active certification produces a day-by-day roadmap ending on the exam date.
3. Changing only the exam date changes the pacing; changing only the background changes the starting phase and required hours.
4. A too-close exam date triggers the feasibility warning with a suggested date.
5. Roadmap exports work as PDF (print) and as a checklist file.
6. Every resource card shows name, platform, link, learning outcome, relevance and free/paid status.
7. The site is reachable from a public URL and passes a mobile-width layout check.
8. The data file's `verifiedAsOf` dates render in the UI.
9. The recommender wizard produces a reasoned suggestion for any combination of goal and background, and the user can still select any other certification.
10. Opening a shared roadmap link reproduces the same personalized roadmap as the original session.
11. Checking a day's checkbox persists across page reloads on the same browser, and clearing site data removes it.

## 10. Verification and maintenance process

- Certification facts are verified only against: aws.amazon.com/certification, docs.aws.amazon.com exam guides, AWS Skill Builder, AWS Workshop Studio, AWS Builder Center, and official AWS docs.
- Each certification entry stores `verifiedAsOf` and a `sources` array of URLs.
- A "data refresh" pass re-opens each link, updates codes and statuses (AWS periodically launches new versions such as DVA-C03 or retires exams), and updates dates. This pass is a documented routine, not automated scraping.
