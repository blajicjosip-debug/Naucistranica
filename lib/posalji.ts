export type Prijava =
  | { tip: "greska"; tecaj: string; lekcija?: string; kategorija: string; poruka: string }
  | { tip: "zahtjev"; poruka: string };

export type Odgovor = { ok: true } | { ok: false; poruka: string };

export async function posaljiPrijavu(p: Prijava): Promise<Odgovor> {
  try {
    const res = await fetch("/api/prijava", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    if (res.ok) return { ok: true };
    const data = await res.json().catch(() => ({}));
    return { ok: false, poruka: data.poruka ?? "Nešto je pošlo po zlu. Pokušaj ponovno." };
  } catch {
    return { ok: false, poruka: "Nema veze s poslužiteljem. Pokušaj ponovno." };
  }
}
