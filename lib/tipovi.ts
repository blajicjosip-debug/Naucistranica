export type Izvor = { naziv: string; url: string };

export type Lekcija = {
  id: string;
  naslov: string;
  /** Procijenjeno vrijeme učenja u minutama */
  minuta: number;
  /** Sadržaj lekcije u Markdownu */
  sadrzaj: string;
  izvori: Izvor[];
};

export type PitanjeKviza = {
  pitanje: string;
  odgovori: string[];
  /** Indeks točnog odgovora (od 0) */
  tocno: number;
  objasnjenje: string;
};

export type Modul = {
  naslov: string;
  lekcije: Lekcija[];
  kviz: PitanjeKviza[];
};

export type Tecaj = {
  slug: string;
  naslov: string;
  podnaslov: string;
  kategorija: string;
  /** Kome je namijenjen, npr. ["srednja škola", "fakultet"] */
  za: string[];
  tezina: "početno" | "srednje" | "napredno";
  /** Minimalan broj dana, gradivo se nikad ne raspoređuje na manje od ovoga */
  minDana: number;
  /** Realna očekivanja, npr. "Za samostalno programiranje treba 1–2 godine." */
  napomena?: string;
  /** Ako je tečaj dio veće cjeline (npr. Python 1. dio od 4) */
  serija?: { naziv: string; dio: number; ukupno?: number };
  kljucneRijeci: string[];
  azurirano: string;
  moduli: Modul[];
};

export type SazetakTecaja = Pick<
  Tecaj,
  "slug" | "naslov" | "podnaslov" | "kategorija" | "kljucneRijeci" | "tezina" | "minDana" | "serija"
> & { ukupnoMinuta: number };
