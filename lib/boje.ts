/** Svaka kategorija dobiva svoju boju, da se tečajevi razlikuju na prvi pogled. */
const PALETA = [
  { glavna: "#4f46e5", svijetla: "#eef0ff", tamna: "#312e81" }, // indigo
  { glavna: "#059669", svijetla: "#e7f8f1", tamna: "#064e3b" }, // smaragdna
  { glavna: "#ea580c", svijetla: "#fff1e8", tamna: "#7c2d12" }, // narančasta
  { glavna: "#db2777", svijetla: "#fdecf4", tamna: "#831843" }, // ružičasta
  { glavna: "#0284c7", svijetla: "#e8f5fd", tamna: "#0c4a6e" }, // nebeska
  { glavna: "#7c3aed", svijetla: "#f3edff", tamna: "#4c1d95" }, // ljubičasta
];

const POZNATE: Record<string, number> = {
  "vještine učenja": 0,
  matematika: 4,
  programiranje: 1,
  vozački: 2,
  "hrvatski jezik": 3,
  povijest: 5,
};

export function bojaKategorije(kategorija: string) {
  const k = kategorija.toLowerCase();
  if (k in POZNATE) return PALETA[POZNATE[k]];
  let h = 0;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETA[h % PALETA.length];
}
