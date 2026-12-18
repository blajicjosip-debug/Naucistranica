"use client";

import { useState } from "react";
import type { PitanjeKviza } from "@/lib/tipovi";

export const PRAG_PROLAZA = 0.7;

export default function Kviz({
  pitanja,
  naslov,
  naProlaz,
}: {
  pitanja: PitanjeKviza[];
  naslov: string;
  naProlaz: () => void;
}) {
  const [odgovori, setOdgovori] = useState<(number | null)[]>(() => pitanja.map(() => null));
  const [provjereno, setProvjereno] = useState(false);

  const tocnih = odgovori.filter((o, i) => o === pitanja[i].tocno).length;
  const sveOdgovoreno = odgovori.every((o) => o !== null);
  const prolaz = tocnih / pitanja.length >= PRAG_PROLAZA;

  function provjeri() {
    setProvjereno(true);
    if (tocnih / pitanja.length >= PRAG_PROLAZA) naProlaz();
  }

  function ponovi() {
    setOdgovori(pitanja.map(() => null));
    setProvjereno(false);
  }

  return (
    <div className="kviz">
      <h2 className="k-naslov-lekcije">{naslov}</h2>
      <p className="k-citanje">
        {pitanja.length} pitanja · za prolaz treba {Math.ceil(pitanja.length * PRAG_PROLAZA)} točnih
      </p>
      <ol className="pitanja">
        {pitanja.map((p, i) => (
          <li key={i} className="pitanje">
            <p className="pitanje-tekst">
              <span className="pitanje-broj">{i + 1}</span>
              {p.pitanje}
            </p>
            <div className="odgovori" role="radiogroup">
              {p.odgovori.map((o, j) => {
                const odabran = odgovori[i] === j;
                let klasa = odabran ? "odabrano" : "";
                if (provjereno && j === p.tocno) klasa = "tocno";
                else if (provjereno && odabran) klasa = "netocno";
                return (
                  <label key={j} className={klasa}>
                    <input
                      type="radio"
                      name={`p${i}`}
                      checked={odabran}
                      disabled={provjereno}
                      onChange={() => setOdgovori((s) => s.map((x, k) => (k === i ? j : x)))}
                    />
                    {o}
                  </label>
                );
              })}
            </div>
            {provjereno && <p className="objasnjenje">{p.objasnjenje}</p>}
          </li>
        ))}
      </ol>
      {provjereno ? (
        <div className={`kviz-rezultat ${prolaz ? "prolaz" : ""}`}>
          <p>
            <strong>
              {tocnih}/{pitanja.length}
            </strong>{" "}
            {prolaz ? "· Prošao si! Modul je završen." : "· Još malo. Pročitaj objašnjenja i pokušaj ponovno."}
          </p>
          <button type="button" className="k-gumb-sporedni" onClick={ponovi}>
            Ponovi kviz
          </button>
        </div>
      ) : (
        <button type="button" className="k-gumb" onClick={provjeri} disabled={!sveOdgovoreno}>
          Provjeri odgovore
        </button>
      )}
    </div>
  );
}
