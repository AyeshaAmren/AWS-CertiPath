// Encodes questionnaire answers into the URL hash and back again.
// Answers only — never free text or personal data (steering/product.md).

export function encodeAnswers(answers) {
  try {
    return btoa(unescape(encodeURIComponent(JSON.stringify(answers))));
  } catch {
    return "";
  }
}

export function decodeAnswers(encoded) {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded))));
    return parsed && parsed.certId && parsed.examDate ? parsed : null;
  } catch {
    return null;
  }
}

export function planLink(answers) {
  const encoded = encodeAnswers(answers);
  return location.origin + location.pathname + "#/plan?a=" + encoded;
}
