# Svemir znanja

Stranica za učenje na hrvatskom, za učenike i studente. Upišeš što želiš naučiti i dobiješ
tečaj u tri razine: Osnovno, Napredno i Stručno.

## Pokretanje

```bash
npm install
npm run dev        # http://localhost:3000
npm run provjeri   # provjeri format svih tečajeva
npm run build      # produkcijski build (prvo pokreće provjeru)
```

## Kako je složeno

| Mjesto | Što je |
|---|---|
| `app/page.tsx` | Naslovna: svemir, Zemlja i tražilica |
| `app/tecaj/[tema]/[razina]/` | Stranica tečaja (jedna razina teme) |
| `components/Svemir.tsx` | Animacija zvijezda i Zemlje (canvas) |
| `components/TecajPregled.tsx` | Traka s planom, izbor razine, lekcije, napredak |
| `lib/razine.ts` | Popis razina (Osnovno, Napredno, Stručno) |
| `content/tecajevi/<tema>/<razina>.json` | **Sadržaj.** Jedna razina teme je jedna datoteka |
| `app/api/prijava/` | "Prijavi grešku" i "Zatraži temu" → Supabase |
| `supabase/schema.sql` | Tablica za prijave |

Napredak učenika (završene lekcije) zasad se sprema u preglednik (localStorage),
pa računi nisu potrebni.

**Dodavanje tečajeva:** vidi [SADRZAJ.md](SADRZAJ.md). Tamo je i gotov prompt za Claude.

## Prijave grešaka i zahtjevi za teme

Spremaju se u Supabase projekt **svemir-znanja** (Frankfurt), u tablicu `prijave`.
Najtraženije teme vidiš u pogledu `najtrazenije_teme`. Oboje gledaš u Supabaseu pod Table Editor.
Kad ispraviš grešku, stavi `rijeseno` na `true`.

Na Vercelu su postavljene varijable `SUPABASE_URL` i `SUPABASE_KEY` (javni ključ). Za lokalni rad
kopiraj `.env.example` u `.env.local` i upiši iste vrijednosti. Baza je podešena tako da javni ključ
smije samo dodati prijavu, a ne i čitati tuđe.

## Objava

Javna stranica (svemir-znanja.vercel.app) zasad se objavljuje s grane `claude/epic-volta-h407r0`.
Radi se na `main`, a pusha se na obje odjednom:

```bash
git push origin main main:claude/epic-volta-h407r0
```

Kad se na GitHubu (Settings → Default branch) i Vercelu (Settings → Git → Production Branch)
prebaci na `main`, dovoljno je `git push`, a stara grana se može obrisati.
