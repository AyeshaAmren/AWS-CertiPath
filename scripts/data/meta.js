// Global product metadata, level labels and the recommender option tables.
// Kept free of DOM code so the engine stays testable outside the browser.

export const META = {
  appName: "AWS CertiPath",
  tagline: "Choose your AWS certification, set your exam date, get a day-by-day plan.",
  // Month in which official AWS sources were re-opened and checked for the entries below.
  verifiedAsOf: "2026-12",
  verificationSource: "https://docs.aws.amazon.com/aws-certification/latest/examguides/aws-certification-exam-guides.html",
  levels: [
    { id: "business", label: "Business" },
    { id: "foundational", label: "Foundational" },
    { id: "associate", label: "Associate" },
    { id: "professional", label: "Professional" },
    { id: "specialty", label: "Specialty" },
  ],
};

// Recommender wizard options. Suggestions are advisory only; the user can always
// pick any certification manually (see steering/product.md).
export const GOALS = [
  { id: "foundations", label: "Start a cloud career / prove overall cloud understanding" },
  { id: "architect", label: "Design cloud architectures" },
  { id: "build", label: "Build, deploy or operate cloud applications" },
  { id: "data", label: "Build data pipelines or AI/ML solutions" },
  { id: "ai-business", label: "Drive AI adoption as a business decision maker" },
  { id: "network-security", label: "Specialize deeply in networking or security" },
];

// goal id -> candidate certification ids, most fitting first.
export const GOAL_TO_CERTS = {
  foundations: ["clf-c02", "aif-c01"],
  architect: ["saa-c03", "sap-c03"],
  build: ["dva-c03", "soa-c03", "dop-c02"],
  data: ["dea-c01", "mla-c02", "aip-c01"],
  "ai-business": ["aib-c01", "aif-c01"],
  "network-security": ["ans-c01", "scs-c03"],
};

export const BACKGROUNDS = [
  { id: "none", label: "No IT or cloud background" },
  { id: "programming", label: "Programming / software development" },
  { id: "it-ops", label: "IT operations, systems or networking" },
  { id: "cloud-other", label: "Cloud professional on another platform" },
];

export const DEPTHS = [
  { id: "hands-on", label: "I want lots of hands-on labs and projects" },
  { id: "balanced", label: "A balance of reading, videos and labs" },
];
