"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Kviz from "@/components/Kviz";
import PrijaviGresku from "@/components/PrijaviGresku";
import { TEMPI, formatMinuta, napraviPlan, stavke } from "@/lib/plan";
import type { Tecaj } from "@/lib/tipovi";

type Napredak = { tempo: number; zavrseno: string[]; trenutno?: string };

function ucitaj(slug: string): Napredak {
  try {
    const s = localStorage.getItem(`sz:${slug}`);
    if (s) return JSON.parse(s);
  } catch {}
  return { tempo: 30, zavrseno: [] };
}

export default function TecajPregled({ tecaj }: { tecaj: Tecaj }) {
  const [napredak, setNapredak] = useState<Napredak>({ tempo: 30, zavrseno: [] });
  const [ucitano, setUcitano] = useState(false);

  useEffect(() => {
    setNapredak(ucitaj(tecaj.slug));
    setUcitano(true);
  }, [tecaj.slug]);

  useEffect(() => {
    if (ucitano) localStorage.setItem(`sz:${tecaj.slug}`, JSON.stringify(napredak));
  }, [napredak, ucitano, tecaj.slug]);

  const plan = useMemo(() => napraviPlan(tecaj, napredak.tempo), [tecaj, napredak.tempo]);
  const sve = useMemo(() => stavke(tecaj), [tecaj]);
  const zavrseno = new Set(napredak.zavrseno);
  const trenutnoId = napredak.trenutno ?? sve.find((s) => !zavrseno.has(s.id))?.id ?? sve[0].id;
  const trenutno = sve.find((s) => s.id === trenutnoId) ?? sve[0];
  const indeks = sve.indexOf(trenutno);
  const postotak = Math.round((zavrseno.size / sve.length) * 100);
  const ukupno = sve.reduce((x, s) => x + s.minuta, 0);

  const modul = tecaj.moduli[trenutno.modul];
  const lekcija = trenutno.vrsta === "lekcija" ? modul.lekcije.find((l) => l.id === trenutno.id) : undefined;

  function idiNa(id: string) {
    setNapredak((n) => ({ ...n, trenutno: id }));
    document.getElementById("sadrzaj")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function oznaci(id: string, dalje: boolean) {
    setNapredak((n) => {
      const z = new Set(n.zavrseno);
      z.add(id);
      const sljedeci = sve[sve.findIndex((s) => s.id === id) + 1];
      return { ...n, zavrseno: [...z], trenutno: dalje && sljedeci ? sljedeci.id : n.trenutno };
    });
    if (dalje) document.getElementById("sadrzaj")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function odznaci(id: string) {
    setNapredak((n) => ({ ...n, zavrseno: n.zavrseno.filter((x) => x !== id) }));
  }

  return (
    <div className="tecaj">
      <header className="tecaj-zaglavlje">
        <Link href="/" className="natrag">
          ← Svemir znanja
        </Link>
        {tecaj.serija && (
          <p className="serija">
            {tecaj.serija.naziv} · {tecaj.serija.dio}. dio{tecaj.serija.ukupno ? ` od ${tecaj.serija.ukupno}` : ""}
          </p>
        )}
        <h1>{tecaj.naslov}</h1>
        <p className="podnaslov">{tecaj.podnaslov}</p>
        <ul className="cipovi">
          <li>{tecaj.kategorija}</li>
          <li>{tecaj.tezina}</li>
          <li>ukupno {formatMinuta(ukupno)}</li>
          <li>
            min. {tecaj.minDana} {tecaj.minDana === 1 ? "dan" : "dana"}
          </li>
        </ul>
        {tecaj.napomena && <p className="napomena">{tecaj.napomena}</p>}
      </header>

      <section className="tempo" aria-labelledby="tempo-naslov">
        <h2 id="tempo-naslov">Koliko vremena imaš dnevno?</h2>
        <div className="tempo-izbor" role="radiogroup">
          {TEMPI.map((t) => (
            <button
              key={t.minuta}
              type="button"
              role="radio"
              aria-checked={napredak.tempo === t.minuta}
              className={napredak.tempo === t.minuta ? "odabrano" : ""}
              onClick={() => setNapredak((n) => ({ ...n, tempo: t.minuta }))}
            >
              <strong>{t.naziv}</strong>
              <span>{t.opis}</span>
            </button>
          ))}
        </div>
        <p className="tempo-sazetak">
          Plan: <strong>{plan.length} {plan.length === 1 ? "dan" : "dana"}</strong>
          {plan.length === tecaj.minDana && ukupno / napredak.tempo < tecaj.minDana
            ? ` (gradivo treba slegnuti, pa ga ne sabijamo u manje od ${tecaj.minDana} dana)`
            : ""}
        </p>
        <div className="traka" aria-label={`Napredak ${postotak}%`}>
          <div style={{ width: `${postotak}%` }} />
        </div>
        <p className="tiho">
          {zavrseno.size}/{sve.length} završeno · {postotak}%
        </p>
      </section>

      <div className="tecaj-tijelo">
        <aside className="plan" aria-label="Plan po danima">
          {plan.map((d) => {
            const gotov = d.stavke.every((s) => zavrseno.has(s.id));
            return (
              <div key={d.broj} className={`dan ${gotov ? "gotov" : ""}`}>
                <h3>
                  Dan {d.broj} <span>{formatMinuta(d.minuta)}</span>
                </h3>
                <ul>
                  {d.stavke.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        className={`${s.id === trenutno.id ? "aktivan" : ""} ${zavrseno.has(s.id) ? "zavrseno" : ""}`}
                        onClick={() => idiNa(s.id)}
                        aria-current={s.id === trenutno.id ? "step" : undefined}
                      >
                        <span className="kvacica" aria-hidden="true">
                          {zavrseno.has(s.id) ? "●" : "○"}
                        </span>
                        <span className="sr-only">{zavrseno.has(s.id) ? "Završeno: " : ""}</span>
                        {s.naslov}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </aside>

        <article className="sadrzaj" id="sadrzaj">
          <p className="modul-oznaka">
            Modul {trenutno.modul + 1}: {modul.naslov}
          </p>

          {lekcija ? (
            <>
              <h2>{lekcija.naslov}</h2>
              <p className="tiho">{formatMinuta(lekcija.minuta)} čitanja</p>
              <div className="markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{lekcija.sadrzaj}</ReactMarkdown>
              </div>
              {lekcija.izvori.length > 0 && (
                <div className="izvori">
                  <h3>Izvori i dodatno čitanje</h3>
                  <ul>
                    {lekcija.izvori.map((i) => (
                      <li key={i.url}>
                        <a href={i.url} target="_blank" rel="noopener noreferrer">
                          {i.naziv}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="lekcija-gumbi">
                {zavrseno.has(lekcija.id) ? (
                  <>
                    <button type="button" className="gumb-obrub" onClick={() => odznaci(lekcija.id)}>
                      Vrati u nenaučeno
                    </button>
                    {sve[indeks + 1] && (
                      <button type="button" className="gumb" onClick={() => idiNa(sve[indeks + 1].id)}>
                        Sljedeće →
                      </button>
                    )}
                  </>
                ) : (
                  <button type="button" className="gumb" onClick={() => oznaci(lekcija.id, true)}>
                    Naučio sam, dalje →
                  </button>
                )}
                <PrijaviGresku tecaj={tecaj.slug} lekcija={lekcija.naslov} />
              </div>
            </>
          ) : (
            <>
              <Kviz
                key={trenutno.id}
                pitanja={modul.kviz}
                naslov={trenutno.naslov}
                naProlaz={() => oznaci(trenutno.id, false)}
              />
              <div className="lekcija-gumbi">
                {sve[indeks + 1] && zavrseno.has(trenutno.id) && (
                  <button type="button" className="gumb" onClick={() => idiNa(sve[indeks + 1].id)}>
                    Sljedeći modul →
                  </button>
                )}
                <PrijaviGresku tecaj={tecaj.slug} lekcija={trenutno.naslov} />
              </div>
            </>
          )}

          {postotak === 100 && (
            <div className="cestitka">
              <h3>Tečaj završen 🎓</h3>
              <p>Bravo! Za par dana prođi ponovno kvizove, to je najbolji način da gradivo ostane u glavi.</p>
            </div>
          )}
        </article>
      </div>

      <footer className="tecaj-podnozje tiho">
        Ažurirano {new Date(tecaj.azurirano).toLocaleDateString("hr-HR")} · Sadržaj je sažet iz navedenih izvora. Ako
        nađeš grešku, prijavi je.
      </footer>
    </div>
  );
}
