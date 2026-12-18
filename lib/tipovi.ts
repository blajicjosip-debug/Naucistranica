export type Izvor = { naziv: string; url: string };

export type Lekcija = {
  id: string;
  naslov: string;
  /** Procijenjeno vrijeme čitanja u minutama */
  minuta: number;
  /** Sadržaj lekcije u Markdownu (==tekst== = marker) */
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

export type RazinaId = "osnovno" | "napredno" | "strucno";

/** Jedna razina jedne teme = jedna datoteka content/tecajevi/<tema>/<razina>.json */
export type Tecaj = {
  tema: string;
  razina: RazinaId;
  naslov: string;
  podnaslov: string;
  kategorija: string;
  /** Kome je namijenjen, npr. ["srednja škola", "fakultet"] */
  za: string[];
  /** Preporučeni najmanji broj dana za ovo gradivo */
  minDana: number;
  /** Realna očekivanja i savjet */
  napomena?: string;
  /** Ako je tečaj dio veće cjeline (npr. Python 1. dio od 4) */
  serija?: { naziv: string; dio: number; ukupno?: number };
  kljucneRijeci: string[];
  azurirano: string;
  moduli: Modul[];
};

export type SazetakTeme = {
  tema: string;
  naslov: string;
  podnaslov: string;
  kategorija: string;
  kljucneRijeci: string[];
  razine: { id: RazinaId; minuta: number }[];
};
