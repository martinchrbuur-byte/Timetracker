# Skyggefyret: Ekkoer fra Dybet

Et dansksproget browserrollespil om korttegneren Lio, havånden Glimt og øgruppen Natteskærenes glemte minder. Udforsk øernes steder, mød deres beboere, kæmp mod fyrenes vogtere, og vælg fyrenes fremtid.

## Teknologi og start

Spillet er en statisk webapp i HTML, CSS og JavaScript uden afhængigheder eller serverdel. Det eksisterende GitHub Pages-workflow udgiver repositoryets rod.

1. Hent repositoryet. Der er ingen pakker at installere.
2. Kør `python3 -m http.server 8000` i repositoryets rod.
3. Åbn `http://localhost:8000` i en moderne browser.

Den samme kommando er udviklingsopsætningen; genindlæs browseren efter ændringer. En produktionsbuild kræver ingen kompilering: udgiv `index.html`, `css/`, `js/`, `icons/` og `manifest.webmanifest` som statiske filer med samme relative stier. Man kan også åbne `index.html` direkte, men browserens regler for lokal lagring på `file:` varierer; en lokal webserver anbefales.

## Styring og systemer

Grænsefladen er designet til **stående smartphoneformat**, men kan også bruges på en computer. Tryk på et sted eller en person på områdets kort, og vælg en handling. Brug økortet til at rejse tilbage. I dagbogen findes evner, udstyr, gemning og indstillinger.

- Følg hovedsporet og besejr områdets vogter for at åbne næste ø. De fire første områder har hver tre valgfrie historier og et minde, som Ekkopejleren finder, når hovedsporet er undersøgt.
- Kampene er turbaserede. Angreb giver gnister, forsvar reducerer skade og genopretter helbred, og Glimt afslører fjendens svaghed. Lær evner i dagbogen med point fra niveauer. Fyrlys heler, Ekkohug udnytter afslørede svagheder, og Dybbånd svækker fjendens næste angreb.
- Et nederlag sender Lio tilbage til området; ingen historieprogression går tabt, og kampen kan forsøges igen. Skift eventuelt udstyr eller lær en evne.
- Den tredje afslutning kræver mindst otte afsluttede sidehistorier, fem tillidsfulde valg og fire skjulte minder. De to andre afslutninger kræver ikke sidehistorier. Efter en afslutning kan man fortsætte og vælge igen.

## Gemning

Spillet gemmer lokalt i browserens `localStorage` under `skyggefyret.save.v1`. Område, spor, besejrede vogtere, historier og valg, minder, niveau, erfaring, evner, udstyr, afslutning, indstillinger og spilletid gemmes. Gemning sker ved vigtige handlinger, ved afbrydelse og omtrent hvert 30. sekund; i dagbogen findes også en manuel gemmeknap.

Gemningen valideres ved indlæsning. Ukendte værdier ignoreres eller erstattes med standardværdier; ugyldig JSON giver mulighed for at starte forfra. Hvis browseren afviser lagring, vises en besked. Gemningen tilhører browseren og enheden og kan forsvinde, hvis webstedsdata ryddes. Der er kun én gemmeplads. En afbrudt kamp starter forfra, men tidligere gemt progression bevares.

## Struktur og indhold

- `index.html`: appens skal.
- `css/styles.css`: mobiltilpasset layout og visuel stil.
- `js/content.js`: områder, fortælling, bossdata, sidehistorier og valgenes følger.
- `js/game.js`: visninger, regler, kamp, progression og lokal lagring.
- `manifest.webmanifest` og `icons/`: metadata og ikon til installation på understøttede enheder.

Et nyt område eller en sidehistorie defineres i `WORLD` i `js/content.js`. Områderne åbnes i rækkefølge; ændring af antal områder eller slutningskrav kræver også tilpasning af reglerne i `js/game.js`, herunder gemmevalidering og mindekrav. Nye evner kræver både en definition og regler i kampsystemet.

## Kontrol

Der findes ikke et separat build- eller testframework. Syntaks og manifest kan kontrolleres med:

```sh
node --check js/content.js
node --check js/game.js
python3 -m json.tool manifest.webmanifest
```

Afprøv også i en browser: start et nyt spil, gennemfør et spor og en kamp, vælg en sidehistorie, genindlæs og fortsæt, og kontrollér slutningsvalgene. Brug browserens responsive visning til at teste forskellige telefonbredder.

## Kendte begrænsninger

Dette er en kompakt, tekst- og kortbaseret version af eventyret, ikke et fuldt udviklet rollespil med flere timers indhold. Kortets steder vælges med knapper; der er ingen fri figurbevægelse, egentlige banegåder, låste genveje, valgfrie elitefjender eller separate almindelige fjender. Der er fem bosskampe, men kun begrænset variation i fjender og statusvirkninger. Udstyret er tilgængeligt fra starten, og sidemissionernes valg påvirker primært deres afslutning og pagtens adgang, ikke et dynamisk verdensmiljø. Der er ingen lyd, offline-cache, sky-gemning eller automatiseret testsuite. De tre øer besøges i en fast rækkefølge.
