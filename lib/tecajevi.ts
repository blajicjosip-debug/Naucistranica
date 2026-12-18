import fs from "node:fs";
import path from "node:path";
import { ukupnoMinuta } from "./plan";
import { ID_RAZINA } from "./razine";
import type { RazinaId, SazetakTeme, Tecaj } from "./tipovi";

const MAPA = path.join(process.cwd(), "content", "tecajevi");

/** Sve razine svih tema. Struktura: content/tecajevi/<tema>/<razina>.json */
export function sviTecajevi(): Tecaj[] {
  const out: Tecaj[] = [];
  for (const tema of fs.readdirSync(MAPA, { withFileTypes: true })) {
    if (!tema.isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(MAPA, tema.name))) {
      if (f.endsWith(".json")) out.push(JSON.parse(fs.readFileSync(path.join(MAPA, tema.name, f), "utf8")));
    }
  }
  return out;
}

const redRazine = (r: RazinaId) => ID_RAZINA.indexOf(r);

export function razineTeme(tema: string): Tecaj[] {
  return sviTecajevi()
    .filter((t) => t.tema === tema)
    .sort((a, b) => redRazine(a.razina) - redRazine(b.razina));
}

export function tecaj(tema: string, razina: string): Tecaj | undefined {
  return razineTeme(tema).find((t) => t.razina === razina);
}

export function teme(): SazetakTeme[] {
  const grupe = new Map<string, Tecaj[]>();
  for (const t of sviTecajevi()) grupe.set(t.tema, [...(grupe.get(t.tema) ?? []), t]);
  return [...grupe.values()]
    .map((razine) => {
      razine.sort((a, b) => redRazine(a.razina) - redRazine(b.razina));
      const prva = razine[0];
      return {
        tema: prva.tema,
        naslov: prva.naslov,
        podnaslov: prva.podnaslov,
        kategorija: prva.kategorija,
        kljucneRijeci: [...new Set(razine.flatMap((r) => r.kljucneRijeci))],
        razine: razine.map((r) => ({ id: r.razina, minuta: ukupnoMinuta(r) })),
      };
    })
    .sort((a, b) => a.naslov.localeCompare(b.naslov, "hr"));
}
