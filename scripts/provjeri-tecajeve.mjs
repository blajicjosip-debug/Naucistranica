// Provjerava da su svi tečajevi u content/tecajevi ispravno složeni.
// Pokreni: npm run provjeri   (pokreće se i automatski prije svakog builda)
import fs from "node:fs";
import path from "node:path";

const MAPA = path.join(process.cwd(), "content", "tecajevi");
let gresaka = 0;

function greska(datoteka, poruka) {
  gresaka++;
  console.error(`✗ ${datoteka}: ${poruka}`);
}

const datoteke = [];
for (const e of fs.readdirSync(MAPA, { withFileTypes: true })) {
  if (e.isDirectory()) {
    for (const f of fs.readdirSync(path.join(MAPA, e.name)))
      if (f.endsWith(".json")) datoteke.push(`${e.name}/${f}`);
  } else if (e.name.endsWith(".json")) {
    greska(e.name, `mora biti u mapi teme, npr. content/tecajevi/<tema>/tecaj.json`);
  }
}

for (const f of datoteke) {
  const prijeGresaka = gresaka;
  let t;
  try {
    t = JSON.parse(fs.readFileSync(path.join(MAPA, f), "utf8"));
  } catch (e) {
    greska(f, `nije ispravan JSON (${e.message})`);
    continue;
  }
  const g = (p) => greska(f, p);
  const [mapaTeme, datoteka] = f.split("/");

  for (const k of ["tema", "naslov", "podnaslov", "kategorija", "azurirano"])
    if (typeof t[k] !== "string" || !t[k].trim()) g(`nedostaje "${k}"`);
  if (t.tema && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.tema)) g(`tema "${t.tema}" smije imati samo mala slova bez kvačica, brojeve i crtice`);
  if (t.tema && t.tema !== mapaTeme) g(`"tema" je "${t.tema}", a mapa se zove "${mapaTeme}". Moraju biti isti.`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.json$/.test(datoteka)) g(`ime datoteke smije imati samo mala slova bez kvačica, brojeve i crtice`);
  const uTemi = datoteke.filter((d) => d.startsWith(`${mapaTeme}/`)).length;
  if (uTemi > 1 && (typeof t.inacica !== "string" || !t.inacica.trim()))
    g(`tema "${mapaTeme}" ima više tečajeva, pa svaki treba "inacica" (npr. "Osnovno" ili "B kategorija")`);
  if (t.inacica !== undefined && typeof t.inacica !== "string") g(`"inacica" mora biti tekst`);
  if (t.redoslijed !== undefined && !Number.isInteger(t.redoslijed)) g(`"redoslijed" mora biti cijeli broj`);
  if (!Number.isInteger(t.minDana) || t.minDana < 1) g(`"minDana" mora biti cijeli broj ≥ 1`);
  if (!Array.isArray(t.za)) g(`"za" mora biti popis`);
  if (!Array.isArray(t.kljucneRijeci)) g(`"kljucneRijeci" mora biti popis`);
  if (Number.isNaN(Date.parse(t.azurirano))) g(`"azurirano" mora biti datum, npr. 2026-12-18`);
  if (!Array.isArray(t.moduli) || !t.moduli.length) { g(`nema modula`); continue; }

  const ids = new Set();
  t.moduli.forEach((m, mi) => {
    const gm = (p) => g(`modul ${mi + 1}: ${p}`);
    if (!m.naslov) gm(`nedostaje naslov`);
    if (!Array.isArray(m.lekcije) || !m.lekcije.length) gm(`nema lekcija`);
    for (const l of m.lekcije ?? []) {
      const gl = (p) => gm(`lekcija "${l.naslov ?? l.id}": ${p}`);
      if (!l.id || !/^[a-z0-9-]+$/.test(l.id)) gl(`neispravan "id"`);
      if (ids.has(l.id)) gl(`id "${l.id}" se ponavlja`);
      ids.add(l.id);
      if (!l.naslov) gl(`nedostaje naslov`);
      if (!Number.isInteger(l.minuta) || l.minuta < 1) gl(`"minuta" mora biti cijeli broj`);
      if (typeof l.sadrzaj !== "string" || l.sadrzaj.length < 200) gl(`sadržaj je prekratak ili ga nema`);
      if (!Array.isArray(l.izvori)) gl(`"izvori" mora biti popis`);
      for (const i of l.izvori ?? []) if (!i.naziv || !/^https?:\/\//.test(i.url ?? "")) gl(`neispravan izvor ${JSON.stringify(i)}`);
    }
    if (!Array.isArray(m.kviz)) gm(`"kviz" mora biti popis (može biti prazan)`);
    (m.kviz ?? []).forEach((p, pi) => {
      const gp = (x) => gm(`kviz pitanje ${pi + 1}: ${x}`);
      if (!p.pitanje) gp(`nedostaje pitanje`);
      if (!Array.isArray(p.odgovori) || p.odgovori.length < 2) gp(`treba barem 2 odgovora`);
      if (!Number.isInteger(p.tocno) || p.tocno < 0 || p.tocno >= (p.odgovori?.length ?? 0)) gp(`"tocno" mora biti indeks postojećeg odgovora (od 0)`);
      if (!p.objasnjenje) gp(`nedostaje objašnjenje`);
    });
  });

  if (gresaka === prijeGresaka) console.log(`✓ ${f}`);
}

if (gresaka) {
  console.error(`\n${gresaka} greš${gresaka === 1 ? "ka" : "aka"}. Ispravi ih pa pokreni ponovno.`);
  process.exit(1);
}
