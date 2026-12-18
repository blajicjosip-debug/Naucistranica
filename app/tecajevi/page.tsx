import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { teme } from "@/lib/tecajevi";
import { bojaKategorije } from "@/lib/boje";
import { formatMinuta } from "@/lib/plan";

export const metadata: Metadata = {
  title: "Svi tečajevi · Svemir znanja",
  description: "Popis svih tečajeva na Svemiru znanja, po predmetima.",
};

function tecajRijec(n: number) {
  const d = n % 10, s = n % 100;
  if (d === 1 && s !== 11) return "tečaj";
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return "tečaja";
  return "tečajeva";
}

export default function SviTecajevi() {
  const sve = teme();
  const poKategoriji = new Map<string, typeof sve>();
  for (const t of sve) poKategoriji.set(t.kategorija, [...(poKategoriji.get(t.kategorija) ?? []), t]);
  const kategorije = [...poKategoriji.entries()].sort((a, b) => a[0].localeCompare(b[0], "hr"));

  return (
    <main className="knjiga katalog">
      <div className="katalog-sadrzaj">
        <Link href="/" className="katalog-natrag">
          ← Svemir znanja
        </Link>
        <h1>Svi tečajevi</h1>
        <p className="katalog-uvod">
          {sve.length} {tecajRijec(sve.length)} iz {kategorije.length} predmeta. Ne nalaziš što trebaš? Upiši temu u tražilicu na
          naslovnoj i pošalji zahtjev.
        </p>

        {kategorije.map(([kategorija, popis]) => {
          const boja = bojaKategorije(kategorija);
          return (
            <section
              key={kategorija}
              className="katalog-predmet"
              style={{ "--naglasak": boja.glavna, "--naglasak-svijetli": boja.svijetla } as CSSProperties}
            >
              <h2>
                <span className="katalog-tocka" aria-hidden />
                {kategorija}
                <span className="katalog-broj">{popis.length}</span>
              </h2>
              <ul>
                {popis.map((t) => (
                  <li key={t.tema}>
                    <Link href={`/tecaj/${t.tema}`} className="katalog-kartica">
                      <strong>{t.naslov}</strong>
                      <span>{t.podnaslov}</span>
                      <small>
                        {t.inacice.length > 1
                          ? t.inacice.map((i) => i.naziv).join(" · ")
                          : `${formatMinuta(t.inacice[0].minuta)} čitanja`}
                      </small>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
