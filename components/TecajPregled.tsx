"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Kviz from "@/components/Kviz";
import PrijaviGresku from "@/components/PrijaviGresku";
import { bojaKategorije } from "@/lib/boje";
import { TEMPI, formatMinuta, napraviPlan, stavke } from "@/lib/plan";
import remarkMarker from "@/lib/remark-marker";
import type { Tecaj } from "@/lib/tipovi";

type Napredak = { tempo: number; zavrseno: string[]; trenutno?: string };

const KRATKO: Record<number, string> = { 15: "15 min", 30: "30 min", 60: "1 h", 120: "2 h" };

function ucitaj(slug: string): Napredak {
  try {
    const s = localStorage.getItem(`sz:${slug}`);
    if (s) return JSON.parse(s);
  } catch {}
  return { tempo: 30, zavrseno: [] };
}

const Ikona = {
  sat: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  kalendar: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  ),
  razina: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19v-5M12 19V9M19 19V5" />
    </svg>
  ),
  kvaka: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
  kviz: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01" />
    </svg>
  ),
};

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

  const boja = bojaKategorije(tecaj.kategorija);
  const plan = useMemo(() => napraviPlan(tecaj, napredak.tempo), [tecaj, napredak.tempo]);
  const sve = useMemo(() => stavke(tecaj), [tecaj]);
  const zavrseno = new Set(napredak.zavrseno);
  const trenutnoId = napredak.trenutno ?? sve.find((s) => !zavrseno.has(s.id))?.id ?? sve[0].id;
  const trenutno = sve.find((s) => s.id === trenutnoId) ?? sve[0];
  const indeks = sve.indexOf(trenutno);
  const postotak = Math.round((zavrseno.size / sve.length) * 100);
  const ukupno = sve.reduce((x, s) => x + s.minuta, 0);
  const sabijeno = plan.length === tecaj.minDana && ukupno / napredak.tempo < tecaj.minDana;
  const danTrenutne = plan.find((d) => d.stavke.some((s) => s.id === trenutno.id))?.broj ?? 1;

  const modul = tecaj.moduli[trenutno.modul];
  const lekcija = trenutno.vrsta === "lekcija" ? modul.lekcije.find((l) => l.id === trenutno.id) : undefined;
  const sljedeca = sve[indeks + 1];

  function naVrh() {
    document.getElementById("stranica")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function idiNa(id: string) {
    setNapredak((n) => ({ ...n, trenutno: id }));
    (document.getElementById("plan-mobitel") as HTMLDetailsElement | null)?.removeAttribute("open");
    naVrh();
  }

  function oznaci(id: string, dalje: boolean) {
    setNapredak((n) => {
      const z = new Set(n.zavrseno);
      z.add(id);
      const slj = sve[sve.findIndex((s) => s.id === id) + 1];
      return { ...n, zavrseno: [...z], trenutno: dalje && slj ? slj.id : n.trenutno };
    });
    if (dalje) naVrh();
  }

  function odznaci(id: string) {
    setNapredak((n) => ({ ...n, zavrseno: n.zavrseno.filter((x) => x !== id) }));
  }

  const popisPlana = (
    <ol className="k-plan">
      {plan.map((d) => {
        const gotov = d.stavke.every((s) => zavrseno.has(s.id));
        const aktivanDan = d.broj === danTrenutne;
        return (
          <li key={d.broj} className={`k-dan ${gotov ? "gotov" : ""} ${aktivanDan ? "aktivan" : ""}`}>
            <div className="k-dan-zaglavlje">
              <span className="k-dan-broj">{gotov ? Ikona.kvaka : d.broj}</span>
              <span>Dan {d.broj}</span>
              <span className="k-dan-min">{formatMinuta(d.minuta)}</span>
            </div>
            <ul>
              {d.stavke.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`${s.id === trenutno.id ? "trenutna" : ""} ${zavrseno.has(s.id) ? "zavrsena" : ""}`}
                    onClick={() => idiNa(s.id)}
                    aria-current={s.id === trenutno.id ? "step" : undefined}
                  >
                    <span className="k-stavka-ikona" aria-hidden="true">
                      {zavrseno.has(s.id) ? Ikona.kvaka : s.vrsta === "kviz" ? Ikona.kviz : <span className="tocka" />}
                    </span>
                    <span>
                      {s.vrsta === "kviz" ? "Kviz" : s.naslov}
                      {zavrseno.has(s.id) && <span className="sr-only"> (završeno)</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div
      className="knjiga"
      style={
        {
          "--naglasak": boja.glavna,
          "--naglasak-svijetli": boja.svijetla,
          "--naglasak-tamni": boja.tamna,
        } as React.CSSProperties
      }
    >
      <header className="k-traka">
        <Link href="/" className="k-logo">
          <span aria-hidden="true">←</span> Svemir znanja
        </Link>
        <span className="k-traka-naslov">{tecaj.naslov}</span>
        <span className="k-traka-napredak" aria-label={`Napredak ${postotak}%`}>
          <span className="k-prsten" style={{ "--p": postotak } as React.CSSProperties} />
          {postotak}%
        </span>
      </header>

      <section className="k-uvod">
        <div className="k-uvod-sadrzaj">
          <p className="k-kategorija">
            {tecaj.kategorija}
            {tecaj.serija && (
              <>
                {" · "}
                {tecaj.serija.naziv}, {tecaj.serija.dio}. dio
                {tecaj.serija.ukupno ? ` od ${tecaj.serija.ukupno}` : ""}
              </>
            )}
          </p>
          <h1>{tecaj.naslov}</h1>
          <p className="k-podnaslov">{tecaj.podnaslov}</p>
          <ul className="k-meta">
            <li>
              {Ikona.sat}
              {formatMinuta(ukupno)}
            </li>
            <li>
              {Ikona.kalendar}
              {plan.length} {plan.length === 1 ? "dan" : "dana"}
            </li>
            <li>
              {Ikona.razina}
              {tecaj.tezina}
            </li>
          </ul>
        </div>

        <div className="k-tempo">
          <p className="k-tempo-pitanje" id="tempo-naslov">
            Koliko vremena imaš dnevno?
          </p>
          <div className="k-segment" role="radiogroup" aria-labelledby="tempo-naslov">
            {TEMPI.map((t) => (
              <button
                key={t.minuta}
                type="button"
                role="radio"
                aria-checked={napredak.tempo === t.minuta}
                className={napredak.tempo === t.minuta ? "odabrano" : ""}
                onClick={() => setNapredak((n) => ({ ...n, tempo: t.minuta }))}
                title={t.naziv}
              >
                {KRATKO[t.minuta] ?? t.opis}
              </button>
            ))}
          </div>
          <p className="k-tempo-rezultat">
            Gotov si za <strong>{plan.length} {plan.length === 1 ? "dan" : "dana"}</strong>
            {sabijeno && <span className="k-tempo-hint"> · brže ne ide, gradivo se mora slegnuti</span>}
          </p>
          {tecaj.napomena && (
            <details className="k-napomena">
              <summary>Savjet za ovaj tečaj</summary>
              <p>{tecaj.napomena}</p>
            </details>
          )}
        </div>
      </section>

      <div className="k-tijelo">
        <aside className="k-bocno" aria-label="Plan učenja">
          <p className="k-bocno-naslov">Plan učenja</p>
          {popisPlana}
        </aside>

        <main className="k-glavno">
          <details className="k-plan-mobitel" id="plan-mobitel">
            <summary>
              <span>
                <strong>Dan {danTrenutne}</strong> od {plan.length}
              </span>
              <span className="k-plan-mobitel-akcija">Plan učenja</span>
            </summary>
            {popisPlana}
          </details>

          <article className="k-stranica" id="stranica">
            <p className="k-modul">
              Modul {trenutno.modul + 1} · {modul.naslov}
            </p>

            {lekcija ? (
              <>
                <h2 className="k-naslov-lekcije">{lekcija.naslov}</h2>
                <p className="k-citanje">
                  {Ikona.sat}
                  {formatMinuta(lekcija.minuta)} čitanja
                </p>
                <div className="k-tekst">
                  <ReactMarkdown remarkPlugins={[remarkGfm, remarkMarker]}>{lekcija.sadrzaj}</ReactMarkdown>
                </div>

                {lekcija.izvori.length > 0 && (
                  <footer className="k-izvori">
                    <p>Izvori</p>
                    <ol>
                      {lekcija.izvori.map((i) => (
                        <li key={i.url}>
                          <a href={i.url} target="_blank" rel="noopener noreferrer">
                            {i.naziv}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </footer>
                )}

                <div className="k-akcije">
                  {zavrseno.has(lekcija.id) ? (
                    <>
                      {sljedeca && (
                        <button type="button" className="k-gumb" onClick={() => idiNa(sljedeca.id)}>
                          Sljedeće <span aria-hidden="true">→</span>
                        </button>
                      )}
                      <button type="button" className="k-gumb-sporedni" onClick={() => odznaci(lekcija.id)}>
                        Vrati u nenaučeno
                      </button>
                    </>
                  ) : (
                    <button type="button" className="k-gumb" onClick={() => oznaci(lekcija.id, true)}>
                      Naučio sam, dalje <span aria-hidden="true">→</span>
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
                  naslov={`Kviz: ${modul.naslov}`}
                  naProlaz={() => oznaci(trenutno.id, false)}
                />
                <div className="k-akcije">
                  {sljedeca && zavrseno.has(trenutno.id) && (
                    <button type="button" className="k-gumb" onClick={() => idiNa(sljedeca.id)}>
                      Sljedeći modul <span aria-hidden="true">→</span>
                    </button>
                  )}
                  <PrijaviGresku tecaj={tecaj.slug} lekcija={trenutno.naslov} />
                </div>
              </>
            )}

            {postotak === 100 && (
              <div className="k-cestitka">
                <p className="k-cestitka-naslov">Tečaj završen 🎓</p>
                <p>Bravo! Za par dana ponovno prođi kvizove. Tako gradivo ostaje u glavi.</p>
              </div>
            )}
          </article>

          <p className="k-podnozje">
            Ažurirano {new Date(tecaj.azurirano).toLocaleDateString("hr-HR")} · Sadržaj je sažet iz navedenih izvora.
          </p>
        </main>
      </div>
    </div>
  );
}
