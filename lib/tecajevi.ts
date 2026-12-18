import fs from "node:fs";
import path from "node:path";
import { ukupnoMinuta } from "./plan";
import type { SazetakTeme, Tecaj } from "./tipovi";

const MAPA = path.join(process.cwd(), "content", "tecajevi");

/** Svi tečajevi. Struktura: content/tecajevi/<tema>/<id>.json */
export function sviTecajevi(): Tecaj[] {
  const out: Tecaj[] = [];
  for (const tema of fs.readdirSync(MAPA, { withFileTypes: true })) {
    if (!tema.isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(MAPA, tema.name))) {
      if (!f.endsWith(".json")) continue;
      const t = JSON.parse(fs.readFileSync(path.join(MAPA, tema.name, f), "utf8"));
      out.push({ ...t, id: f.replace(/\.json$/, "") });
    }
  }
  return out;
}

function poRedu(a: Tecaj, b: Tecaj) {
  return (a.redoslijed ?? 99) - (b.redoslijed ?? 99) || (a.inacica ?? "").localeCompare(b.inacica ?? "", "hr");
}

/** Svi tečajevi jedne teme, redom. */
export function inaciceTeme(tema: string): Tecaj[] {
  return sviTecajevi()
    .filter((t) => t.tema === tema)
    .sort(poRedu);
}

export function tecaj(tema: string, id: string): Tecaj | undefined {
  return inaciceTeme(tema).find((t) => t.id === id);
}

export function teme(): SazetakTeme[] {
  const grupe = new Map<string, Tecaj[]>();
  for (const t of sviTecajevi()) grupe.set(t.tema, [...(grupe.get(t.tema) ?? []), t]);
  return [...grupe.values()]
    .map((sve) => {
      sve.sort(poRedu);
      const prva = sve[0];
      return {
        tema: prva.tema,
        naslov: prva.naslov,
        podnaslov: prva.podnaslov,
        kategorija: prva.kategorija,
        kljucneRijeci: [...new Set(sve.flatMap((t) => [...t.kljucneRijeci, t.inacica ?? ""]))].filter(Boolean),
        inacice: sve.map((t) => ({ id: t.id, naziv: t.inacica, minuta: ukupnoMinuta(t) })),
      };
    })
    .sort((a, b) => a.naslov.localeCompare(b.naslov, "hr"));
}

