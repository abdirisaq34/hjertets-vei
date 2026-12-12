// Lagrer en fil hos brukeren. Bruker claude.ai sin nedlastingsfunksjon når siden
// kjører som artefakt, ellers en vanlig nedlasting i nettleseren.
let api = null;
let asked = false;
async function downloads() {
  if (asked) return api;
  asked = true;
  try {
    if (typeof window !== "undefined" && window.claude && typeof window.claude.use === "function") api = await window.claude.use("downloads");
  } catch { api = null; }
  return api;
}

export async function saveFile(filename, data, type = "text/plain") {
  const dl = await downloads();
  if (dl) { await dl.save({ filename, data }); return; }
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const today = () => new Date().toISOString().slice(0, 10);
