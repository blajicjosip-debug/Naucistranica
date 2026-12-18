import Link from "next/link";
import Svemir from "@/components/Svemir";
import Trazilica from "@/components/Trazilica";
import { teme } from "@/lib/tecajevi";

/** Prijedlozi ispod tražilice: po jedan iz različitih predmeta, ako postoje. */
const ISTAKNUTI = ["kvadratna-jednadzba", "python", "engleska-glagolska-vremena", "newtonovi-zakoni", "prvi-svjetski-rat", "seminarski-rad"];

export default function Naslovna() {
  const tecajevi = teme();
  const istaknuti = [
    ...ISTAKNUTI.map((tema) => tecajevi.find((t) => t.tema === tema)).filter((t) => t !== undefined),
    ...tecajevi.filter((t) => !ISTAKNUTI.includes(t.tema)),
  ].slice(0, 6);

  return (
    <main className="naslovna">
      <Svemir />
      <header className="zaglavlje">
        <span className="logo">Svemir znanja</span>
        <span className="zaglavlje-oznaka">za učenike i studente</span>
      </header>

      <section className="sredina">
        <h1>Što želiš naučiti?</h1>
        <p className="podnaslov">Tečajevi na hrvatskom, od osnova do stručnjaka.</p>
        <Trazilica tecajevi={tecajevi} />

        {tecajevi.length > 0 && (
          <nav className="prijedlozi" aria-label="Dostupni tečajevi">
            {istaknuti.map((t) => (
              <Link key={t.tema} href={`/tecaj/${t.tema}`} className="oznaka">
                {t.naslov}
              </Link>
            ))}
            <Link href="/tecajevi" className="oznaka oznaka-svi">
              Svi tečajevi ({tecajevi.length}) →
            </Link>
          </nav>
        )}
      </section>
    </main>
  );
}
