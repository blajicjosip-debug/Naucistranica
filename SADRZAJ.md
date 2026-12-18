# Kako dodati novi tečaj

Svaki tečaj je jedna JSON datoteka u `content/tecajevi/`. Stranica sama napravi plan po danima,
kvizove, praćenje napretka i tražilicu. Ti samo dodaš datoteku.

## Postupak (svaki dan jedan tečaj)

1. Otvori Claude i zalijepi **prompt ispod**, a na kraju upiši temu.
2. Claude vrati JSON. Spremi ga kao `content/tecajevi/<slug>.json` (npr. `vozacki-ispit-propisi.json`).
3. **Pročitaj ga.** Provjeri činjenice, posebno brojke, zakone i datume. Klikni na izvore.
4. Pokreni `npm run provjeri`. Ako nešto ne valja u formatu, točno će ti reći što.
5. Pokreni `npm run dev` i pogledaj tečaj na `http://localhost:3000`.
6. Commit i push. Vercel će sam objaviti novu verziju.

## Velike teme (programiranje, jezici…)

Ne trpaj sve u jedan tečaj. Podijeli temu na **dijelove** od otprilike 2 do 6 sati gradiva
i svakom dijelu dodaj `serija`:

```json
"serija": { "naziv": "Programiranje u Pythonu", "dio": 1, "ukupno": 6 }
```

U `napomena` napiši realna očekivanja, npr. *"Za samostalno programiranje treba 1–2 godine
redovitog vježbanja. Ovo je prvi korak."*

## Minimalno trajanje (`minDana`)

Najmanji broj dana na koji se gradivo raspoređuje, koliko god vremena učenik imao dnevno.
Primjeri: vozački (propisi) 7, kratka tehnika učenja 3–4, derivacije 5.

---

## Prompt za Claude

Kopiraj sve između crta:

---

Napravi tečaj za hrvatsku stranicu za učenje "Svemir znanja" (publika: srednjoškolci i studenti u Hrvatskoj).

Pravila za sadržaj:
- Piši na standardnom hrvatskom jeziku (ne srpskom, ne bosanskom), jasno i prijateljski, obraćaj se učeniku s "ti".
- Kad god postoje, koristi hrvatske izvore i hrvatski kontekst (zakoni RH, NCVVO i državna matura, hrvatski kurikulum, HAK, gov.hr, Hrvatska enciklopedija, hr.wikipedia). Strani izvori su u redu kad hrvatskih nema.
- Pretraži web i provjeri činjenice. Ne izmišljaj brojke, zakone ni linkove. Svaki izvor mora biti stvaran URL koji postoji. Ako nešto nisi siguran, izostavi.
- Sadržaj piši svojim riječima, ne kopiraj tekst s izvora.
- Lekcija traje 5–15 minuta čitanja. Koristi Markdown: podnaslove (##), popise, tablice, citate (>) za savjete (prikazuju se kao okvir sa žaruljicom), **podebljano** za pojmove i primjere iz stvarnog života. Bez naslova lekcije na početku sadržaja (prikazuje se posebno).
- U svakoj lekciji označi markerom 1–2 najvažnije rečenice ili misli, ovako: ==najvažnija misao== (prikazuje se kao žuti marker). Ne pretjeruj, inače marker gubi smisao.
- Kratki odlomci (2–4 rečenice). Radije više podnaslova i popisa nego dugi zidovi teksta.
- Svaki modul ima 2–4 lekcije i kviz od 3–5 pitanja s 4 ponuđena odgovora i objašnjenjem točnog odgovora.
- Ako je tema prevelika za jedan tečaj (npr. cijeli programski jezik), napravi samo 1. dio od 2 do 6 sati gradiva, popuni "serija" i u "napomena" napiši realno koliko traje svladati cijelo područje.
- "minDana" je najmanji broj dana na koji ima smisla rasporediti ovo gradivo da se stvarno nauči.

Vrati ISKLJUČIVO valjan JSON (bez teksta prije ili poslije) u ovom obliku:

```
{
  "slug": "mala-slova-bez-kvacica-s-crticama",
  "naslov": "Naslov tečaja",
  "podnaslov": "Jedna rečenica što ćeš naučiti.",
  "kategorija": "npr. Matematika / Vozački / Programiranje / Vještine učenja",
  "za": ["srednja škola", "fakultet"],
  "tezina": "početno | srednje | napredno",
  "minDana": 5,
  "napomena": "Realna očekivanja i savjet (neobavezno).",
  "serija": { "naziv": "Ime serije", "dio": 1, "ukupno": 4 },
  "kljucneRijeci": ["riječi", "po kojima će ga ljudi tražiti", "i bez kvačica"],
  "azurirano": "GGGG-MM-DD",
  "moduli": [
    {
      "naslov": "Naslov modula",
      "lekcije": [
        {
          "id": "kratki-id-lekcije",
          "naslov": "Naslov lekcije",
          "minuta": 10,
          "sadrzaj": "Markdown sadržaj…",
          "izvori": [{ "naziv": "Naziv izvora", "url": "https://…" }]
        }
      ],
      "kviz": [
        {
          "pitanje": "Pitanje?",
          "odgovori": ["A", "B", "C", "D"],
          "tocno": 0,
          "objasnjenje": "Zašto je to točno."
        }
      ]
    }
  ]
}
```

("serija" i "napomena" izostavi ako nisu potrebni. "tocno" je indeks točnog odgovora, počinje od 0. Rasporedi točne odgovore različito, ne uvijek na isto mjesto.)

Tema: **[UPIŠI TEMU OVDJE]**

---
