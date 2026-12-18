// Provjerava da svi izvori u tečajevima stvarno postoje (HTTP 200).
// Pokreni: node scripts/provjeri-linkove.mjs [mapa-teme]
import fs from "node:fs";
import path from "node:path";

const MAPA = path.join(process.cwd(), "content", "tecajevi");
const samo = process.argv[2];
const urlovi = new Map();
for (const tema of fs.readdirSync(MAPA)) {
  if (samo && tema !== samo) continue;
  for (const f of fs.readdirSync(path.join(MAPA, tema))) {
    const t = JSON.parse(fs.readFileSync(path.join(MAPA, tema, f), "utf8"));
    for (const m of t.moduli) for (const l of m.lekcije) for (const i of l.izvori) urlovi.set(i.url, `${tema}/${f}`);
  }
}
let losih = 0;
await Promise.all(
  [...urlovi].map(async ([url, gdje]) => {
    try {
      const r = await fetch(url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (provjera linkova)" } });
      if (r.status === 403 || r.status === 429) console.log(`⚠ ${r.status} ${url}  (stranica blokira automatske provjere, provjeri ručno)`);
      else if (!r.ok) { losih++; console.log(`✗ ${r.status} ${url}  (${gdje})`); }
    } catch (e) {
      losih++; console.log(`✗ ${e.cause?.code ?? e.message} ${url}  (${gdje})`);
    }
  }),
);
console.log(losih ? `\n${losih} neispravnih od ${urlovi.size}` : `✓ svih ${urlovi.size} linkova radi`);
process.exit(losih ? 1 : 0);
