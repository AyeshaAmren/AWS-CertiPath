// Hash router: #/browse (default), #/recommend, #/quiz?cert=ID, #/plan?a=ENCODED

import { renderCatalog } from "./catalogView.js";
import { renderRecommend } from "./recommendView.js";
import { renderQuiz } from "./quizView.js";
import { renderPlan } from "./roadmapView.js";
import { decodeAnswers } from "./share.js";

export function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

export function init() {
  window.addEventListener("hashchange", route);
  route();
}

function route() {
  const root = document.getElementById("view");
  const hash = location.hash || "#/browse";
  const [path, queryString] = hash.split("?");
  const params = new URLSearchParams(queryString || "");

  setActiveNav(path);
  if (path === "#/recommend") renderRecommend(root);
  else if (path === "#/quiz") renderQuiz(root, { cert: params.get("cert") });
  else if (path === "#/plan") {
    const answers = decodeAnswers(params.get("a") || "");
    if (!answers) renderQuiz(root, {});
    else renderPlan(root, answers);
  } else renderCatalog(root);
  window.scrollTo(0, 0);
}

function setActiveNav(path) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const active = a.getAttribute("href") === path || (path === "#/browse" && a.getAttribute("href") === "#/browse");
    a.classList.toggle("nav-active", active);
  });
}
