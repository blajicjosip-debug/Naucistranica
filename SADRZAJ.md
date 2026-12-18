# Kako dodati novi tečaj

Svaka **tema** ima svoju mapu u `content/tecajevi/`. U njoj je jedan ili više tečajeva.

**Tema bez inačica** (npr. nešto što ili znaš ili ne znaš) ima samo jednu datoteku:

```
content/tecajevi/prva-pomoc/
  tecaj.json
```

**Tema s inačicama** ima po jednu datoteku za svaku. Inačice mogu biti bilo što što ima smisla za tu temu:

```
content/tecajevi/python/            ← razine
  osnovno.json     "inacica": "Osnovno",  "redoslijed": 1
  napredno.json    "inacica": "Napredno", "redoslijed": 2
  strucno.json     "inacica": "Stručno",  "redoslijed": 3

content/tecajevi/vozacki-ispit/     ← kategorije
  b-kategorija.json   "inacica": "B kategorija", "redoslijed": 1
  a-kategorija.json   "inacica": "A kategorija", "redoslijed": 2
```

U tražilici se ispod teme pojave gumbi za svaku inačicu. Na stranici tečaja piše samo mala oznaka
(npr. "Osnovno"). Kad netko završi jednu inačicu, stranica mu predloži sljedeću po redoslijedu.

Ime datoteke: mala slova bez kvačica, brojevi i crtice. Nije bitno kako se zove, ali neka bude
jasno (npr. `b-kategorija.json`).

## Postupak (svaki dan jedan tečaj)

1. Otvori Claude i zalijepi **prompt ispod**. Na kraju upiši temu i, ako treba, inačicu.
2. Claude vrati JSON. Spremi ga u `content/tecajevi/<tema>/` (npr. `tecaj.json` ili `osnovno.json`).
   Za novu inačicu postojeće teme koristi **isti naziv teme** (mape).
3. **Pročitaj ga.** Provjeri činjenice, posebno brojke, zakone i datume. Klikni na izvore.
4. Pokreni `npm run provjeri`. Ako nešto ne valja u formatu, točno će ti reći što.
5. Pokreni `npm run dev` i pogledaj tečaj na `http://localhost:3000`.
6. Commit i push (vidi README). Vercel sam objavi novu verziju.

## Velike teme (programiranje, jezici…)

Ni jedna inačica ne može pokriti cijeli programski jezik. Podijeli ga na dijelove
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

Ako je zadana inačica, radiš SAMO nju:
- Razina "Osnovno": za potpune početnike. Objasni svaki pojam od nule, puno svakodnevnih primjera, bez žargona.
- Razina "Napredno": učenik zna osnove. Ne ponavljaj osnovne definicije, idi dublje: zašto stvari rade tako, teži primjeri, česte greške.
- Razina "Stručno": detalji, iznimke, rubni slučajevi, stručni izrazi (objašnjeni), primjeri s ispita ili iz prakse.
- Druge inačice (npr. "B kategorija" za vozački): pokrij samo ono što vrijedi za tu inačicu.
Ako inačica nije zadana, napravi jedan cjeloviti tečaj i izostavi "inacica" i "redoslijed".

Pravila za sadržaj:
- Piši na standardnom hrvatskom jeziku (ne srpskom, ne bosanskom), jasno i prijateljski, obraćaj se učeniku s "ti".
- Kad god postoje, koristi hrvatske izvore i hrvatski kontekst (zakoni RH, NCVVO i državna matura, hrvatski kurikulum, HAK, gov.hr, Hrvatska enciklopedija, hr.wikipedia). Strani izvori su u redu kad hrvatskih nema.
- Pretraži web i provjeri činjenice. Ne izmišljaj brojke, zakone ni linkove. Svaki izvor mora biti stvaran URL koji postoji. Ako nešto nisi siguran, izostavi.
- Sadržaj piši svojim riječima, ne kopiraj tekst s izvora.
- Lekcija traje 5–15 minuta čitanja. Koristi Markdown: podnaslove (##), popise, tablice, citate (>) za savjete (prikazuju se kao okvir sa žaruljicom), **podebljano** za pojmove i primjere iz stvarnog života. Bez naslova lekcije na početku sadržaja (prikazuje se posebno).
- U svakoj lekciji označi markerom 1–2 najvažnije rečenice ili misli, ovako: ==najvažnija misao== (prikazuje se kao žuti marker). Ne pretjeruj, inače marker gubi smisao.
- Kratki odlomci (2–4 rečenice). Radije više podnaslova i popisa nego dugi zidovi teksta.
- Svako poglavlje (modul) ima 2–4 lekcije i kviz od 3–5 pitanja s 4 ponuđena odgovora i objašnjenjem točnog odgovora. Pitanja moraju odgovarati razini/inačici.
- Ako je tema prevelika, napravi samo 1. dio od 2 do 6 sati čitanja, popuni "serija" i u "napomena" napiši realno koliko traje svladati cijelo područje.
- "minDana" je najmanji broj dana na koji ima smisla rasporediti ovo gradivo da se stvarno nauči.

Vrati ISKLJUČIVO valjan JSON (bez teksta prije ili poslije) u ovom obliku:

```
{
  "tema": "mala-slova-bez-kvacica-s-crticama",
  "inacica": "npr. Osnovno ili B kategorija (izostavi ako nije zadana)",
  "redoslijed": 1,
  "naslov": "Naslov teme (isti za sve inačice)",
  "podnaslov": "Jedna rečenica što ćeš naučiti u OVOM tečaju.",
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
Inačica: **[npr. Osnovno / Napredno / Stručno / B kategorija, ili obriši ovaj red ako tema nema inačice]**
Redoslijed: **[1, 2, 3…, ili obriši]**
(Ako već postoji neka inačica ove teme, "tema" mora biti isti naziv: **[npr. vozacki-ispit]**)

---
