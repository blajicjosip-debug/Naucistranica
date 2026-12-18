import Link from "next/link";
import Svemir from "@/components/Svemir";
import Trazilica from "@/components/Trazilica";
import { teme } from "@/lib/tecajevi";

export default function Naslovna() {
  const tecajevi = teme();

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
            {tecajevi.slice(0, 6).map((t) => (
              <Link key={t.tema} href={`/tecaj/${t.tema}`} className="oznaka">
                {t.naslov}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
