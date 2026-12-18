import { NextResponse } from "next/server";

/**
 * Prima prijave grešaka i zahtjeve za nove teme te ih sprema u Supabase tablicu `prijave`.
 * Koristi javni (publishable) ključ: pravila u bazi dopuštaju samo UPIS, ne i čitanje.
 * Ako Supabase nije podešen (SUPABASE_URL / SUPABASE_KEY), vraća 503.
 */
export async function POST(req: Request) {
  let tijelo: Record<string, unknown>;
  try {
    tijelo = await req.json();
  } catch {
    return NextResponse.json({ poruka: "Neispravan zahtjev." }, { status: 400 });
  }

  const tip = tijelo.tip;
  const tekst = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const poruka = tekst(tijelo.poruka, 2000);

  if ((tip !== "greska" && tip !== "zahtjev") || poruka.length < 2) {
    return NextResponse.json({ poruka: "Napiši barem par riječi." }, { status: 400 });
  }

  const red = {
    tip,
    poruka,
    tecaj: tip === "greska" ? tekst(tijelo.tecaj, 120) : null,
    lekcija: tip === "greska" ? tekst(tijelo.lekcija, 200) : null,
    kategorija: tip === "greska" ? tekst(tijelo.kategorija, 60) : null,
  };

  const url = process.env.SUPABASE_URL;
  const kljuc = process.env.SUPABASE_KEY;
  if (!url || !kljuc) {
    console.warn("[prijava] Supabase nije podešen, prijava nije spremljena:", red);
    return NextResponse.json(
      { poruka: "Prijave još nisu uključene na ovoj stranici. Uskoro!" },
      { status: 503 },
    );
  }

  const res = await fetch(`${url}/rest/v1/prijave`, {
    method: "POST",
    headers: {
      apikey: kljuc,
      Authorization: `Bearer ${kljuc}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(red),
  });

  if (!res.ok) {
    console.error("[prijava] Supabase greška", res.status, await res.text());
    return NextResponse.json({ poruka: "Spremanje nije uspjelo. Pokušaj kasnije." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
