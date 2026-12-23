# Product rules — AWS CertiPath

- The product's public name is **AWS CertiPath**; docs may subtitle it "AWS Certification Roadmap Generator".

- The product converts a questionnaire (certification, exam date, prior knowledge, hours per day, learning style) into a personalized day-by-day preparation roadmap.
- Accuracy is the core value: certification facts come only from official AWS sources (aws.amazon.com/certification, docs.aws.amazon.com exam guides, AWS Skill Builder, AWS Workshop Studio, AWS Builder Center). Never guess an exam fact, price or link; omit anything unverified.
- Every certification entry carries `verifiedAsOf` and `sources`, and the UI shows them.
- Official AWS resources form the core recommended path. Third-party/community resources are allowed but must be marked `official: false, optional: true` and rendered after official ones; they are never framed as exam requirements.
- Preparation-hour figures are project estimates; the UI labels them "estimated preparation time".
- v1 is a static public site with no login and no data collection; user answers stay in the browser tab.
- All active AWS certifications across Business, Foundational, Associate, Professional and Specialty levels are in scope; retired exams appear only as redirects to their successors.
- The certification recommender is advisory only: it must show its reasoning and never block manual selection of any certification.
- Shared roadmap links may encode questionnaire answers in the URL hash, nothing else; no free text or personal data may enter a URL.
- Progress checkboxes persist in localStorage only, under keys prefixed `certipath:`; the site collects and transmits nothing.
