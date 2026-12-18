"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Kviz from "@/components/Kviz";
import PrijaviGresku from "@/components/PrijaviGresku";
import { bojaKategorije } from "@/lib/boje";
import { formatMinuta, stavke } from "@/lib/plan";
import { posaljiPrijavu } from "@/lib/posalji";
import { RAZINE, razina as podaciRazine } from "@/lib/razine";
import remarkMarker from "@/lib/remark-marker";
import type { RazinaId, Tecaj } from "@/lib/tipovi";

type Napredak = { zavrseno: string[]; trenutno?: string };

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
  knjiga: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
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
  dolje: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
};

export default function TecajPregled({ tecaj, dostupneRazine }: { tecaj: Tecaj; dostupneRazine: RazinaId[] }) {
  const kljuc = `sz:${tecaj.tema}:${tecaj.razina}`;
  const [napredak, setNapredak] = useState<Napredak>({ zavrseno: [] });
  const [ucitano, setUcitano] = useState(false);
  const [otvoren, setOtvoren] = useState(false);
  const traka = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem(kljuc);
      if (s) setNapredak(JSON.parse(s));
    } catch {}
    setUcitano(true);
  }, [kljuc]);

  useEffect(() => {
    if (ucitano) localStorage.setItem(kljuc, JSON.stringify(napredak));
  }, [napredak, ucitano, kljuc]);

  // zatvori izbornik na Escape ili klik izvan njega
  useEffect(() => {
    if (!otvoren) return;
    const naTipku = (e: KeyboardEvent) => e.key === "Escape" && setOtvoren(false);
    const naKlik = (e: MouseEvent) => !traka.current?.contains(e.target as Node) && setOtvoren(false);
    document.addEventListener("keydown", naTipku);
    document.addEventListener("mousedown", naKlik);
    return () => {
      document.removeEventListener("keydown", naTipku);
      document.removeEventListener("mousedown", naKlik);
    };
  }, [otvoren]);

  const boja = bojaKategorije(tecaj.kategorija);
  const sve = useMemo(() => stavke(tecaj), [tecaj]);
  const zavrseno = new Set(napredak.zavrseno);
  const trenutnoId = napredak.trenutno ?? sve.find((s) => !zavrseno.has(s.id))?.id ?? sve[0].id;
  const trenutno = sve.find((s) => s.id === trenutnoId) ?? sve[0];
  const indeks = sve.indexOf(trenutno);
  const postotak = Math.round((zavrseno.size / sve.length) * 100);
  const ukupno = sve.reduce((x, s) => x + s.minuta, 0);
  const brojLekcija = sve.filter((s) => s.vrsta === "lekcija").length;

  const modul = tecaj.moduli[trenutno.modul];
  const lekcija = trenutno.vrsta === "lekcija" ? modul.lekcije.find((l) => l.id === trenutno.id) : undefined;
  const sljedeca = sve[indeks + 1];
  const naziv = trenutno.vrsta === "kviz" ? `Kviz: ${modul.naslov}` : trenutno.naslov;

  function naVrh() {
    document.getElementById("stranica")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function idiNa(id: string) {
    setNapredak((n) => ({ ...n, trenutno: id }));
    setOtvoren(false);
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
      {/* ---------- sticky traka s planom ---------- */}
      <header className={`k-traka ${otvoren ? "otvoren" : ""}`} ref={traka}>
        <button
          type="button"
          className="k-traka-gumb"
          aria-expanded={otvoren}
          aria-controls="k-izbornik"
          onClick={() => setOtvoren((o) => !o)}
        >
          <span className="k-prsten" style={{ "--p": postotak } as React.CSSProperties} aria-hidden="true" />
          <span className="k-traka-tekst">
            <span className="k-traka-naslov">{tecaj.naslov}</span>
            <span className="k-traka-sad">
              {naziv} · {postotak}%
            </span>
          </span>
          <span className="k-traka-strelica">{Ikona.dolje}</span>
        </button>

        <div className="k-izbornik" id="k-izbornik" hidden={!otvoren}>
          <div className="k-izbornik-vrh">
            <div className="k-izbornik-brojke">
              <strong>{postotak}% dovršeno</strong>
              <span>
                {zavrseno.size}/{sve.length} · {podaciRazine(tecaj.razina).naziv}
              </span>
            </div>
            <div className="k-traka-crta">
              <div style={{ width: `${postotak}%` }} />
            </div>
          </div>

          <ol className="k-sadrzaj-popis">
            {tecaj.moduli.map((m, mi) => {
              const stavkeModula = sve.filter((s) => s.modul === mi);
              const gotovo = stavkeModula.filter((s) => zavrseno.has(s.id)).length;
              return (
                <li key={mi} className="k-poglavlje">
                  <p className="k-poglavlje-naslov">
                    <span>
                      {mi + 1}. {m.naslov}
                    </span>
                    <span className="k-poglavlje-broj">
                      {gotovo}/{stavkeModula.length}
                    </span>
                  </p>
                  <ul>
                    {stavkeModula.map((s) => (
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
                          <span className="k-stavka-naslov">
                            {s.naslov}
                            {zavrseno.has(s.id) && <span className="sr-only"> (završeno)</span>}
                          </span>
                          {s.id === trenutno.id && <span className="k-ovdje">sad</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>

          <Link href="/" className="k-izbornik-dom">
            Svi tečajevi
          </Link>
        </div>
      </header>
      {otvoren && <div className="k-zastor" aria-hidden="true" />}

      {/* ---------- uvod ---------- */}
      <section className="k-uvod">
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

        <Razine tecaj={tecaj} dostupne={dostupneRazine} />

        <ul className="k-meta">
          <li>
            {Ikona.sat}
            {formatMinuta(ukupno)} čitanja
          </li>
          <li>
            {Ikona.knjiga}
            {brojLekcija} lekcija · {tecaj.moduli.length} {tecaj.moduli.length === 1 ? "poglavlje" : "poglavlja"}
          </li>
          <li>
            {Ikona.kalendar}
            rasporedi na barem {tecaj.minDana} {tecaj.minDana === 1 ? "dan" : "dana"}
          </li>
        </ul>
        {tecaj.napomena && (
          <details className="k-napomena">
            <summary>Savjet za ovaj tečaj</summary>
            <p>{tecaj.napomena}</p>
          </details>
        )}
      </section>

      {/* ---------- lekcija ---------- */}
      <main className="k-glavno">
        <article className="k-stranica" id="stranica">
          <p className="k-modul">
            Poglavlje {trenutno.modul + 1} · {modul.naslov}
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
                <PrijaviGresku tecaj={`${tecaj.tema}/${tecaj.razina}`} lekcija={lekcija.naslov} />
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
                    Sljedeće poglavlje <span aria-hidden="true">→</span>
                  </button>
                )}
                <PrijaviGresku tecaj={`${tecaj.tema}/${tecaj.razina}`} lekcija={naziv} />
              </div>
            </>
          )}

          {postotak === 100 && (
            <div className="k-cestitka">
              <p className="k-cestitka-naslov">Razina završena 🎓</p>
              <p>
                Bravo! Za par dana ponovno prođi kvizove.
                {(() => {
                  const iduca = RAZINE[RAZINE.findIndex((r) => r.id === tecaj.razina) + 1];
                  return iduca && dostupneRazine.includes(iduca.id) ? (
                    <>
                      {" "}
                      Spreman si za <Link href={`/tecaj/${tecaj.tema}/${iduca.id}`}>razinu {iduca.naziv}</Link>.
                    </>
                  ) : null;
                })()}
              </p>
            </div>
          )}
        </article>

        <p className="k-podnozje">
          Ažurirano {new Date(tecaj.azurirano).toLocaleDateString("hr-HR")} · Sadržaj je sažet iz navedenih izvora.
        </p>
      </main>
    </div>
  );
}

/** Izbor razine: Osnovno / Napredno / Stručno. Nepostojeće razine mogu se zatražiti. */
function Razine({ tecaj, dostupne }: { tecaj: Tecaj; dostupne: RazinaId[] }) {
  const [zatrazeno, setZatrazeno] = useState<RazinaId[]>([]);

  async function zatrazi(id: RazinaId) {
    setZatrazeno((z) => [...z, id]);
    await posaljiPrijavu({ tip: "zahtjev", poruka: `${tecaj.naslov}: razina ${podaciRazine(id).naziv}` });
  }

  return (
    <div className="k-razine" role="list" aria-label="Razina">
      {RAZINE.map((r, i) => {
        const aktivna = r.id === tecaj.razina;
        const postoji = dostupne.includes(r.id);
        const sadrzaj = (
          <>
            <span className="k-razina-stupci" aria-hidden="true">
              {[0, 1, 2].map((s) => (
                <span key={s} className={s <= i ? "pun" : ""} />
              ))}
            </span>
            <span className="k-razina-tekst">
              <strong>{r.naziv}</strong>
              <span className="dugo">
                {postoji ? r.opis : zatrazeno.includes(r.id) ? "Zabilježeno, hvala!" : "Uskoro · klikni da zatražiš"}
              </span>
              {!postoji && <span className="kratko">{zatrazeno.includes(r.id) ? "zatraženo ✓" : "uskoro"}</span>}
            </span>
          </>
        );
        return (
          <div role="listitem" key={r.id} className="k-razina-mjesto">
            {postoji ? (
              <Link
                href={`/tecaj/${tecaj.tema}/${r.id}`}
                className={`k-razina ${aktivna ? "aktivna" : ""}`}
                aria-current={aktivna ? "page" : undefined}
              >
                {sadrzaj}
              </Link>
            ) : (
              <button
                type="button"
                className="k-razina k-razina-nema"
                disabled={zatrazeno.includes(r.id)}
                onClick={() => zatrazi(r.id)}
              >
                {sadrzaj}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
