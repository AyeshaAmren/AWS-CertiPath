// Namespaced localStorage helpers. Progress checkboxes only, never answers.

const PREFIX = "certipath:";

function safeStore() {
  try { return window.localStorage; } catch { return null; }
}

export function getProgress(roadmapId) {
  const store = safeStore();
  if (!store) return {};
  try {
    return JSON.parse(store.getItem(PREFIX + "progress:" + roadmapId) || "{}");
  } catch {
    return {};
  }
}

export function setDayDone(roadmapId, dayDate, done) {
  const store = safeStore();
  if (!store) return;
  const all = getProgress(roadmapId);
  if (done) all[dayDate] = true; else delete all[dayDate];
  try {
    store.setItem(PREFIX + "progress:" + roadmapId, JSON.stringify(all));
  } catch {
    /* storage unavailable: progress simply does not persist */
  }
}
