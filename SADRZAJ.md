# Kako dodati novi tečaj

Svaka **tema** ima svoju mapu u `content/tecajevi/`, a svaka **razina** te teme je jedna datoteka:

```
content/tecajevi/
  vozacki-ispit/
    osnovno.json      ← Osnovno: kreni od nule, bez predznanja
    napredno.json     ← Napredno: imaš osnove, ideš dublje
    strucno.json      ← Stručno: detalji i iznimke koje znaju profesionalci
```

Ne moraš odmah napraviti sve tri razine. Razine koje fale na stranici pišu "Uskoro", a
ljudi ih mogu zatražiti klikom. Te zahtjeve vidiš u Supabaseu (`najtrazenije_teme`), pa znaš
koju razinu sljedeću raditi.

**Razine nisu ista stvar u više riječi.** Osnovno i Stručno imaju različito gradivo:
osnovno objašnjava pojmove od nule, a stručno pretpostavlja da ih znaš i ide u detalje,
iznimke i teže primjere.

## Postupak (svaki dan jedna razina)

1. Otvori Claude i zalijepi **prompt ispod**. Na kraju upiši temu i razinu.
2. Claude vrati JSON. Spremi ga kao `content/tecajevi/<tema>/<razina>.json`.
   Za novu razinu postojeće teme koristi **isti naziv teme** (mape) kao i ostale razine.
3. **Pročitaj ga.** Provjeri činjenice, posebno brojke, zakone i datume. Klikni na izvore.
4. Pokreni `npm run provjeri`. Ako nešto ne valja u formatu, točno će ti reći što.
5. Pokreni `npm run dev` i pogledaj tečaj na `http://localhost:3000`.
6. Commit i push (vidi README). Vercel sam objavi novu verziju.

## Velike teme (programiranje, jezici…)

Čak ni jedna razina ne može pokriti cijeli programski jezik. Podijeli razinu na dijelove
od otprilike 2 do 6 sati čitanja, kao zasebne teme, i svakom dijelu dodaj `serija`:

```json
"serija": { "naziv": "Programiranje u Pythonu", "dio": 1, "ukupno": 6 }
```

U `napomena` napiši realna očekivanja, npr. *"Za samostalno programiranje treba 1–2 godine
redovitog vježbanja. Ovo je prvi korak."*

## Preporučeni broj dana (`minDana`)

Na stranici piše "rasporedi na barem X dana". Primjeri: vozački (propisi) 7,
kratka tehnika učenja 3–4, derivacije 5.

---

## Prompt za Claude

Kopiraj sve između crta:

---

Napravi tečaj za hrvatsku stranicu za učenje "Svemir znanja" (publika: srednjoškolci i studenti u Hrvatskoj).

Svaka tema ima tri razine, a ti sada radiš JEDNU:
- "osnovno": za potpune početnike. Objasni svaki pojam od nule, puno svakodnevnih primjera, bez žargona.
- "napredno": učenik zna osnove. Ne ponavljaj osnovne definicije, idi dublje: zašto stvari rade tako kako rade, teži primjeri, česte greške.
- "strucno": za one koji žele znati sve. Detalji, iznimke, rubni slučajevi, stručni izrazi (objašnjeni), primjeri s ispita ili iz prakse.
Gradivo razina se ne smije preklapati više nego što je nužno.

Pravila za sadržaj:
- Piši na standardnom hrvatskom jeziku (ne srpskom, ne bosanskom), jasno i prijateljski, obraćaj se učeniku s "ti".
- Kad god postoje, koristi hrvatske izvore i hrvatski kontekst (zakoni RH, NCVVO i državna matura, hrvatski kurikulum, HAK, gov.hr, Hrvatska enciklopedija, hr.wikipedia). Strani izvori su u redu kad hrvatskih nema.
- Pretraži web i provjeri činjenice. Ne izmišljaj brojke, zakone ni linkove. Svaki izvor mora biti stvaran URL koji postoji. Ako nešto nisi siguran, izostavi.
- Sadržaj piši svojim riječima, ne kopiraj tekst s izvora.
- Lekcija traje 5–15 minuta čitanja. Koristi Markdown: podnaslove (##), popise, tablice, citate (>) za savjete (prikazuju se kao okvir sa žaruljicom), **podebljano** za pojmove i primjere iz stvarnog života. Bez naslova lekcije na početku sadržaja (prikazuje se posebno).
- U svakoj lekciji označi markerom 1–2 najvažnije rečenice ili misli, ovako: ==najvažnija misao== (prikazuje se kao žuti marker). Ne pretjeruj, inače marker gubi smisao.
- Kratki odlomci (2–4 rečenice). Radije više podnaslova i popisa nego dugi zidovi teksta.
- Svako poglavlje (modul) ima 2–4 lekcije i kviz od 3–5 pitanja s 4 ponuđena odgovora i objašnjenjem točnog odgovora. Pitanja moraju odgovarati razini.
- Ako je tema prevelika, napravi samo 1. dio od 2 do 6 sati čitanja, popuni "serija" i u "napomena" napiši realno koliko traje svladati cijelo područje.
- "minDana" je najmanji broj dana na koji ima smisla rasporediti ovo gradivo da se stvarno nauči.

Vrati ISKLJUČIVO valjan JSON (bez teksta prije ili poslije) u ovom obliku:

```
{
  "tema": "mala-slova-bez-kvacica-s-crticama",
  "razina": "osnovno | napredno | strucno",
  "naslov": "Naslov teme (isti za sve razine)",
  "podnaslov": "Jedna rečenica što ćeš naučiti na OVOJ razini.",
  "kategorija": "npr. Matematika / Vozački / Programiranje / Vještine učenja",
  "za": ["srednja škola", "fakultet"],
  "minDana": 5,
  "napomena": "Realna očekivanja i savjet (neobavezno).",
  "serija": { "naziv": "Ime serije", "dio": 1, "ukupno": 4 },
  "kljucneRijeci": ["riječi", "po kojima će ga ljudi tražiti", "i bez kvačica"],
  "azurirano": "GGGG-MM-DD",
  "moduli": [
    {
      "naslov": "Naslov poglavlja",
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
Razina: **[osnovno / napredno / strucno]**
(Ako već postoji neka razina ove teme, "tema" mora biti isti naziv: **[npr. vozacki-ispit]**)

---
