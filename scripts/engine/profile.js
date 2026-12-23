// Questionnaire answers -> starting profile. Pure function, no DOM.

// answers: { certId, priorCerts: [certId...], awsLevel, experience }
// awsLevel:   'none' | 'conceptual' | 'hands-on-some' | 'hands-on-daily'
// experience: 'none' | 'programming' | 'it-ops' | 'cloud-other'
export function deriveProfile(answers) {
  const prior = (answers.priorCerts || []).filter((id) => id !== answers.certId);
  let score = 0;

  if (answers.awsLevel === "conceptual") score += 1;
  if (answers.awsLevel === "hands-on-some") score += 2;
  if (answers.awsLevel === "hands-on-daily") score += 3;

  if (answers.experience === "programming") score += 1;
  if (answers.experience === "it-ops") score += 1;
  if (answers.experience === "cloud-other") score += 2;

  score += Math.min(prior.length, 2);

  const profile = score >= 5 ? "experienced" : score >= 2 ? "intermediate" : "novice";

  // Holders of Cloud Practitioner skip cloud fundamentals for any later exam.
  const holdsFoundational = prior.includes("clf-c02");
  return {
    profile,
    skipFundamentals: profile !== "novice" || (holdsFoundational && answers.certId !== "clf-c02"),
    priorCount: prior.length,
  };
}

export const PROFILE_LABELS = {
  novice: "Starting from the fundamentals",
  intermediate: "Some relevant background — fundamentals shortened",
  experienced: "Experienced — fundamentals skipped, extra practice weight",
};
