const KEY = "aroundkosova-saved";

export function getSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function setSaved(ids) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(ids)]));
  window.dispatchEvent(new CustomEvent("saved-changed"));
}

export function isSaved(id) {
  return getSaved().includes(id);
}

export function toggleSaved(id) {
  const ids = getSaved();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  setSaved(next);
  return next.includes(id);
}

export function clearSaved() {
  setSaved([]);
}
