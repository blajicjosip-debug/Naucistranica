"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { adresa, formatMinuta, normaliziraj } from "@/lib/plan";
import { posaljiPrijavu } from "@/lib/posalji";
import type { SazetakTeme } from "@/lib/tipovi";

export default function Trazilica({ tecajevi }: { tecajevi: SazetakTeme[] }) {
  const router = useRouter();
  const listaId = useId();
  const [upit, setUpit] = useState("");
  const [aktivan, setAktivan] = useState(0);
  const [zahtjev, setZahtjev] = useState<"ne" | "salje" | "poslano" | string>("ne");

  const rezultati = useMemo(() => {
    const q = normaliziraj(upit);
    if (!q) return [];
    const rijeci = q.split(/\s+/);
    return tecajevi
      .map((t) => {
        const tekst = normaliziraj(
          [t.naslov, t.podnaslov, t.kategorija, ...t.kljucneRijeci].join(" "),
        );
        const pogodaka = rijeci.filter((r) => tekst.includes(r)).length;
        const bonus = normaliziraj(t.naslov).includes(q) ? 2 : 0;
        return { t, bodovi: pogodaka + bonus };
      })
      .filter((x) => x.bodovi > 0)
      .sort((a, b) => b.bodovi - a.bodovi)
      .slice(0, 6)
      .map((x) => x.t);
  }, [upit, tecajevi]);

  const prazno = upit.trim().length > 1 && rezultati.length === 0;

  function promijeni(v: string) {
    setUpit(v);
    setAktivan(0);
    setZahtjev("ne");
  }

  function naTipku(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAktivan((a) => Math.min(a + 1, rezultati.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAktivan((a) => Math.max(a - 1, 0));
    } else if (e.key === "Escape") {
      promijeni("");
    }
  }

  function naSlanje(e: React.FormEvent) {
    e.preventDefault();
    const odabran = rezultati[aktivan];
    if (odabran) router.push(`/tecaj/${odabran.tema}`);
  }

  async function zatrazi() {
    setZahtjev("salje");
    const r = await posaljiPrijavu({ tip: "zahtjev", poruka: upit.trim() });
    setZahtjev(r.ok ? "poslano" : r.poruka);
  }

  return (
    <div className="trazilica">
      <form onSubmit={naSlanje} role="search">
        <label htmlFor="upit" className="sr-only">
          Što želiš naučiti?
        </label>
        <div className="trazilica-polje">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            id="upit"
            type="text"
            autoComplete="off"
            autoFocus
            placeholder="npr. vozački ispit, derivacije, Python…"
            value={upit}
            onChange={(e) => promijeni(e.target.value)}
            onKeyDown={naTipku}
            role="combobox"
            aria-expanded={rezultati.length > 0}
            aria-controls={listaId}
            aria-activedescendant={rezultati.length ? `${listaId}-${aktivan}` : undefined}
          />
        </div>
      </form>

      {rezultati.length > 0 && (
        <ul className="rezultati" id={listaId} role="listbox">
          {rezultati.map((t, i) => (
            <li
              key={t.tema}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={i === aktivan}
              className={`rez ${i === aktivan ? "aktivan" : ""}`}
              onMouseEnter={() => setAktivan(i)}
            >
              <Link href={`/tecaj/${t.tema}`} className="rez-glavni">
                <span className="rez-naslov">{t.naslov}</span>
                <span className="rez-meta">
                  {t.kategorija}
                  {t.inacice.length === 1 && <> · {formatMinuta(t.inacice[0].minuta)} čitanja</>}
                </span>
              </Link>
              {t.inacice.length > 1 && (
                <div className="rez-inacice">
                  {t.inacice.map((n) => (
                    <Link key={n.id} href={adresa(t.tema, n.id, t.inacice.length)} className="rez-inacica">
                      {n.naziv ?? n.id}
                      <span>{formatMinuta(n.minuta)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {prazno && (
        <div className="nema">
          {zahtjev === "poslano" ? (
            <p>Zabilježeno! Tečaj o „{upit.trim()}” ide na popis za izradu.</p>
          ) : (
            <>
              <p>Još nemamo tečaj o „{upit.trim()}”.</p>
              <button type="button" className="gumb-obrub" onClick={zatrazi} disabled={zahtjev === "salje"}>
                {zahtjev === "salje" ? "Šaljem…" : "Zatraži ovu temu"}
              </button>
              {zahtjev !== "ne" && zahtjev !== "salje" && <p className="greska-tekst">{zahtjev}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
