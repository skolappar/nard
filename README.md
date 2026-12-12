# Nard

Nard is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://nard.skolappar.org** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/nard

> Nard (takhte nard) är brädspelet från Persien, släkt med backgammon. Två tärningar, 15 pjäser var, slå ut ensamma pjäser och flytta hem först. Lär dig spelet, spela mot Kotten eller två på samma skärm. Sannolikhet och huvudräkning. Utan pengar och utan dubbleringskub. Fungerar offline.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Nard (takhte nard) är brädspelet från Persien, släkt med backgammon. Två tärningar, 15 pjäser var, slå ut ensamma pjäser och flytta hem först. Lär dig spelet, spela mot Kotten eller två på samma skärm. Sannolikhet och huvudräkning. Utan pengar och utan dubbleringskub. Fungerar offline.

![Nard](https://www.skolappar.org/images/092980070b482f91ba9b0d7048153499.png)

**Spela:** https://nard.skolappar.org · **På Skolappar:** [skolappar.org/app/nard](https://www.skolappar.org/app/nard) · öppen källkod (MIT)

## Läroplanen

Nard är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Nard är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Nard körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
