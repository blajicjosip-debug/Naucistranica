import Link from "next/link";
import Svemir from "@/components/Svemir";
import Trazilica from "@/components/Trazilica";
import { sazeci } from "@/lib/tecajevi";

export default function Naslovna() {
  const tecajevi = sazeci();

  return (
    <main className="naslovna">
      <Svemir />
      <header className="zaglavlje">
        <span className="logo">Svemir znanja</span>
        <span className="zaglavlje-oznaka">za učenike i studente</span>
      </header>

      <section className="sredina">
        <h1>Što želiš naučiti?</h1>
        <p className="podnaslov">Tečajevi na hrvatskom, složeni po danima, u tvom tempu.</p>
        <Trazilica tecajevi={tecajevi} />

        {tecajevi.length > 0 && (
          <nav className="prijedlozi" aria-label="Dostupni tečajevi">
            {tecajevi.slice(0, 6).map((t) => (
              <Link key={t.slug} href={`/tecaj/${t.slug}`} className="oznaka">
                {t.naslov}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
