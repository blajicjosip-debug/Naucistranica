import type { RazinaId } from "./tipovi";

export const RAZINE: { id: RazinaId; naziv: string; opis: string }[] = [
  { id: "osnovno", naziv: "Osnovno", opis: "Kreni od nule, bez predznanja" },
  { id: "napredno", naziv: "Napredno", opis: "Imaš osnove, ideš dublje" },
  { id: "strucno", naziv: "Stručno", opis: "Detalji i iznimke koje znaju profesionalci" },
];

export const ID_RAZINA = RAZINE.map((r) => r.id);

export function razina(id: RazinaId) {
  return RAZINE.find((r) => r.id === id)!;
}
