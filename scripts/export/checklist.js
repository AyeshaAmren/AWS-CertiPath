// Builds the downloadable text checklist from the same roadmap object the
// screen view and the PDF export render, so exports can never diverge.

export function buildChecklistText(roadmap) {
  const lines = [];
  lines.push(`AWS CertiPath — preparation checklist`);
  lines.push(`${roadmap.cert.name} (${roadmap.cert.code})`);
  lines.push(`Exam date: ${roadmap.answers.examDate}  |  Exam in ${roadmap.countdownDays} days`);
  lines.push(`Profile: ${roadmap.profile}`);
  lines.push("");

  roadmap.phases.forEach((phase) => {
    lines.push(`== ${phase.label} (~${phase.plannedHours} h) ==`);
    phase.resources.forEach((r) => {
      lines.push(`  [ ] ${r.name} — ${r.platform} — ${r.url}`);
      lines.push(`      Learn: ${r.teaches}`);
    });
    roadmap.days.filter((d) => d.phaseKey === phase.key).forEach((d) => {
      lines.push(`  [ ] ${d.date} (${d.hours} h): ${d.label}`);
    });
    lines.push("");
  });

  lines.push("Official sources for this certification:");
  roadmap.cert.sources.forEach((s) => lines.push("  - " + s));
  lines.push(`Facts verified as of ${roadmap.cert.verifiedAsOf}. Preparation hours are AWS CertiPath estimates.`);
  return lines.join("\n");
}

export function downloadChecklist(roadmap) {
  const blob = new Blob([buildChecklistText(roadmap)], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `aws-certipath-${roadmap.cert.code}-plan.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}
