"use client";

import { useRef, useState } from "react";
import { posaljiPrijavu } from "@/lib/posalji";

const VRSTE = ["Netočna informacija", "Nejasno objašnjeno", "Pravopis / tipfeler", "Pokvaren link", "Drugo"];

export default function PrijaviGresku({ tecaj, lekcija }: { tecaj: string; lekcija: string }) {
  const dijalog = useRef<HTMLDialogElement>(null);
  const [vrsta, setVrsta] = useState(VRSTE[0]);
  const [poruka, setPoruka] = useState("");
  const [stanje, setStanje] = useState<"uredi" | "salje" | "poslano" | string>("uredi");

  function otvori() {
    setStanje("uredi");
    setPoruka("");
    dijalog.current?.showModal();
  }

  async function posalji(e: React.FormEvent) {
    e.preventDefault();
    setStanje("salje");
    const r = await posaljiPrijavu({ tip: "greska", tecaj, lekcija, kategorija: vrsta, poruka: poruka.trim() });
    setStanje(r.ok ? "poslano" : r.poruka);
  }

  return (
    <>
      <button type="button" className="gumb-tekst" onClick={otvori}>
        Prijavi grešku
      </button>
      <dialog ref={dijalog} className="dijalog" onClick={(e) => e.target === dijalog.current && dijalog.current?.close()}>
        {stanje === "poslano" ? (
          <div className="dijalog-sadrzaj">
            <h2>Hvala!</h2>
            <p>Pregledat ćemo prijavu i ispraviti lekciju ako treba.</p>
            <button type="button" className="gumb" onClick={() => dijalog.current?.close()}>
              Zatvori
            </button>
          </div>
        ) : (
          <form className="dijalog-sadrzaj" onSubmit={posalji}>
            <h2>Prijavi grešku</h2>
            <p className="tiho">Lekcija: {lekcija}</p>
            <fieldset>
              <legend>Što nije u redu?</legend>
              <div className="vrste">
                {VRSTE.map((v) => (
                  <label key={v} className={v === vrsta ? "odabrano" : ""}>
                    <input type="radio" name="vrsta" value={v} checked={v === vrsta} onChange={() => setVrsta(v)} />
                    {v}
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="poruka-greske">Opiši ukratko (i kako bi trebalo pisati, ako znaš)</label>
            <textarea
              id="poruka-greske"
              rows={4}
              required
              minLength={5}
              maxLength={2000}
              value={poruka}
              onChange={(e) => setPoruka(e.target.value)}
            />
            {stanje !== "uredi" && stanje !== "salje" && <p className="greska-tekst">{stanje}</p>}
            <div className="dijalog-gumbi">
              <button type="button" className="gumb-tekst" onClick={() => dijalog.current?.close()}>
                Odustani
              </button>
              <button type="submit" className="gumb" disabled={stanje === "salje"}>
                {stanje === "salje" ? "Šaljem…" : "Pošalji"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
