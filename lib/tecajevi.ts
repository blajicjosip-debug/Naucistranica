import fs from "node:fs";
import path from "node:path";
import type { SazetakTecaja, Tecaj } from "./tipovi";
import { MINUTA_KVIZ } from "./plan";

const MAPA = path.join(process.cwd(), "content", "tecajevi");

export function sviTecajevi(): Tecaj[] {
  return fs
    .readdirSync(MAPA)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(MAPA, f), "utf8")) as Tecaj)
    .sort((a, b) => a.naslov.localeCompare(b.naslov, "hr"));
}

export function tecaj(slug: string): Tecaj | undefined {
  return sviTecajevi().find((t) => t.slug === slug);
}

export function ukupnoMinuta(t: Tecaj): number {
  return t.moduli.reduce(
    (s, m) => s + m.lekcije.reduce((x, l) => x + l.minuta, 0) + (m.kviz.length ? MINUTA_KVIZ : 0),
    0,
  );
}

export function sazeci(): SazetakTecaja[] {
  return sviTecajevi().map((t) => ({
    slug: t.slug,
    naslov: t.naslov,
    podnaslov: t.podnaslov,
    kategorija: t.kategorija,
    kljucneRijeci: t.kljucneRijeci,
    tezina: t.tezina,
    minDana: t.minDana,
    serija: t.serija,
    ukupnoMinuta: ukupnoMinuta(t),
  }));
}
