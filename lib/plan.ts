import type { Tecaj } from "./tipovi";

export const MINUTA_KVIZ = 5;

export type Stavka =
  | { vrsta: "lekcija"; id: string; naslov: string; minuta: number; modul: number }
  | { vrsta: "kviz"; id: string; naslov: string; minuta: number; modul: number };

export type Dan = { broj: number; stavke: Stavka[]; minuta: number };

export const TEMPI = [
  { minuta: 15, naziv: "Lagano", opis: "15 min dnevno" },
  { minuta: 30, naziv: "Redovito", opis: "30 min dnevno" },
  { minuta: 60, naziv: "Intenzivno", opis: "1 sat dnevno" },
  { minuta: 120, naziv: "Pred ispit", opis: "2 sata dnevno" },
] as const;

export function stavke(t: Tecaj): Stavka[] {
  const out: Stavka[] = [];
  t.moduli.forEach((m, mi) => {
    m.lekcije.forEach((l) =>
      out.push({ vrsta: "lekcija", id: l.id, naslov: l.naslov, minuta: l.minuta, modul: mi }),
    );
    if (m.kviz.length)
      out.push({ vrsta: "kviz", id: `kviz-${mi}`, naslov: `Kviz: ${m.naslov}`, minuta: MINUTA_KVIZ, modul: mi });
  });
  return out;
}

/**
 * Raspoređuje gradivo po danima prema dnevnom vremenu.
 * Ako bi ispalo manje dana od t.minDana, gradivo se razvlači na minDana
 * (npr. vozački se ne može naučiti u jednom danu, koliko god vremena imao).
 */
export function napraviPlan(t: Tecaj, minutaDnevno: number): Dan[] {
  const sve = stavke(t);

  // 1) Pakiranje po dnevnom vremenu
  const dani: Stavka[][] = [];
  let tren: Stavka[] = [];
  let zbroj = 0;
  for (const s of sve) {
    if (tren.length && zbroj + s.minuta > minutaDnevno) {
      dani.push(tren);
      tren = [];
      zbroj = 0;
    }
    tren.push(s);
    zbroj += s.minuta;
  }
  if (tren.length) dani.push(tren);

  // 2) Poštuj minimalni broj dana
  const ciljDana = Math.min(Math.max(dani.length, t.minDana), sve.length);
  const raspored = dani.length >= ciljDana ? dani : rasporediRavnomjerno(sve, ciljDana);

  return raspored.map((st, i) => ({
    broj: i + 1,
    stavke: st,
    minuta: st.reduce((x, s) => x + s.minuta, 0),
  }));
}

function rasporediRavnomjerno(sve: Stavka[], brojDana: number): Stavka[][] {
  const ukupno = sve.reduce((x, s) => x + s.minuta, 0);
  const poDanu = ukupno / brojDana;
  const dani: Stavka[][] = [];
  let tren: Stavka[] = [];
  let zbroj = 0;
  sve.forEach((s, i) => {
    const preostaloStavki = sve.length - i;
    const preostaloDana = brojDana - dani.length;
    // novi dan ako je ovaj pun, ili ako inače ne bi ostalo dovoljno stavki za ostale dane
    if (tren.length && (zbroj + s.minuta / 2 > poDanu || preostaloStavki < preostaloDana)) {
      dani.push(tren);
      tren = [];
      zbroj = 0;
    }
    tren.push(s);
    zbroj += s.minuta;
  });
  if (tren.length) dani.push(tren);
  return dani;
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
