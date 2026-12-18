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

/**
 * Jedan tečaj = jedna datoteka content/tecajevi/<tema>/<id>.json.
 * Tema može imati više inačica (npr. razine "Osnovno"/"Napredno" ili kategorije "B kategorija"),
 * a može imati i samo jednu datoteku bez inačice.
 */
export type Tecaj = {
  tema: string;
  /** Naziv inačice, npr. "Osnovno" ili "B kategorija". Izostavljeno ako tema ima samo jedan tečaj. */
  inacica?: string;
  /** Redoslijed inačica unutar teme (manji ide prvi) */
  redoslijed?: number;
  /** Ime datoteke bez .json; puni ga učitavač, ne piše se u JSON */
  id: string;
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
  inacice: { id: string; naziv?: string; minuta: number }[];
};
