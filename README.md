# Nard

Brädspelet från Persien/Iran (*takhte nard*; *tavla* i Turkiet, *backgammon* i Europa) för åk 4–9, en del av
serien **Världens spel** på Skolappar. Två tärningar, femton pjäser var, slå ut ensamma pjäser och få ut alla först.
Inga insatser och ingen dubbleringstärning.

- `index.html` – sidan: meny, brädet, "Var kommer spelet ifrån?" och rutan "För dig som är vuxen".
- `app.js` – motorn (rena funktioner), spelet, handledningen, Kotten och testkroken `window.__nard`.
- `spel.css` – brädets utseende. Brädet ritas liggande (24 spetsar i två rader) och vrids ett kvarts varv på
  stående skärmar – utom på telefoner där det liggande brädet ger större spetsar. Storleken sätts av
  `VL.passa` så att tärningarna och Kasta alltid syns utan att man scrollar. `varlden.js` + `varlden.css` – seriens gemensamma ram, samma filer i alla spel i serien.
- `kotten.js`, `kotten/` – maskoten, `sma-ljud.js` – tyst pet-lager.
- `larare.html` – för lärare: regler, vad eleven tränar, Lgr22, historia med källor, AI.
- `sw.js`, `manifest.webmanifest` – fungerar offline. Inga anrop till nätet när man spelar.
- `verktyg/bilder.cjs` – gör `delningsbild.png`, `icon-180.png`, `icon-512.png` med Playwright.
- `Dockerfile`, `deploy/nginx.conf` – som i de andra apparna.

## Regler (så som appen spelar dem)

- 24 spetsar, 15 pjäser var, backgammons startuppställning. Ljus (eleven, spelare 1) går 24 → 1, mörk 1 → 24.
- Öppning: var och en slår en tärning, högst börjar och spelar de två talen (lika = slå om).
- Två tärningar; dubbel = fyra drag. Stängd spets = två eller fler av motståndarens pjäser.
- En ensam pjäs kan slås ut till baren och måste in i motståndarens hemfält innan något annat flyttas.
- Man måste använda så många tärningar som möjligt; går bara en, den högsta om det går.
- Utflyttning när alla pjäser är i hemfältet; ett högre tal får flytta ut den bakersta pjäsen när ingen står längre bort.
- Först med alla 15 ute vinner. Ingen gammon/backgammon, ingen dubbleringstärning, inga insatser.
- **Snäll**: Kotten spelar ett slumpvis valt tillåtet sätt att spela kastet (lätt att slå).
  **Klurig**: Kotten prövar alla slutlägen för kastet och tar det med bäst värde (pip-skillnad, ensamma pjäser
  viktade med hur många av 36 kast som träffar, stängda spetsar och rader, baren). **Två spelare**: samma skärm.
- **Ångra** tar tillbaka drag inom den egna turen.
- **Lär dig**: sex lägen med bestämda kast – flytta, stängd spets, slå ut, in från baren, dubbel, flytta ut.

## Testkrok

```js
__nard.start('kotten', 'snall' | 'klurig')   // eller start('tva'), start('lar')
__nard.state()        // { mode, niva, fas, tur, tarn, kvar, b, bar, av, pip, kan[{fran,till,d}], vald, vinnare, tut, turer, errs }
__nard.kasta()        // kasta (eller kasta(3, 1) för bestämda tärningar)
__nard.flytta(fran, till)   // fran = spets 0–23 eller 'bar', till = spets eller 'av'
__nard.aiTur('klurig')      // låt Kottens hjärna spela hela turen åt den som står på tur
__nard.angra()
__nard.snabb(true)    // inga väntetider eller ljud (för tester)
__nard.motor          // { startLage, lagliga, slutLagen, valjTur, varde, pip, gor }
```

`fas`: `start` → `kasta` → `flytta` → `klar` (turen klar, Ångra går fortfarande) → `kasta` … → `slut`;
`vantar` när kastet inte går att spela. Spetsarna är index 0–23 (spets 1 = 0).
`b[i] > 0` är ljusa pjäser, `< 0` mörka.

## AI

Texten, reglerna, bilderna och spelets uppbyggnad gjordes med hjälp av AI när spelet byggdes och ligger
färdiga i appen. Inget skickas till någon AI när eleven spelar, inget data lämnar enheten och eleven
kan därför aldrig få ett oväntat svar. Kotten är vanlig kod (Snäll: slumpvis tillåtet drag; Klurig: bästa
slutläge enligt en enkel värdering, ett drag framåt).
