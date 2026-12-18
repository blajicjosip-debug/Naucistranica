import type { Tecaj } from "./tipovi";

export const MINUTA_KVIZ = 5;

export type Stavka = {
  vrsta: "lekcija" | "kviz";
  id: string;
  naslov: string;
  minuta: number;
  modul: number;
};

/** Sve lekcije i kvizovi tečaja, redom. */
export function stavke(t: Tecaj): Stavka[] {
  const out: Stavka[] = [];
  t.moduli.forEach((m, mi) => {
    m.lekcije.forEach((l) =>
      out.push({ vrsta: "lekcija", id: l.id, naslov: l.naslov, minuta: l.minuta, modul: mi }),
    );
    if (m.kviz.length)
      out.push({ vrsta: "kviz", id: `kviz-${mi}`, naslov: "Kviz", minuta: MINUTA_KVIZ, modul: mi });
  });
  return out;
}

export function ukupnoMinuta(t: Tecaj): number {
  return stavke(t).reduce((x, s) => x + s.minuta, 0);
}

export function formatMinuta(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function normaliziraj(s: string): string {
  return s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Poveznica na tečaj: tema s jednim tečajem nema dodatni dio adrese. */
export function adresa(tema: string, id: string, brojInacica: number) {
  return brojInacica > 1 ? `/tecaj/${tema}/${id}` : `/tecaj/${tema}`;
}
