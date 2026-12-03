/* Fortælling og indhold er adskilt fra spillets regler. */
const WORLD = [
  {
    id: "varde", name: "Vardeholm", className: "", icon: "♜",
    intro: "Den Månelyse Strand glitrer blåt. Oven over Havnebyen Varde står hovedfyret mørkt, og Klippestierne ændrer form i tågen.",
    arrival: "Du vågner på stranden med salt i håret og Ekkopejleren i hånden. Den foregående nat er væk. En lille lysende skabning stikker hovedet op af vandet: «Jeg er Glimt, havets frygteligste ånd. Har du noget at spise?»",
    clueTitle: "Fyrvogterens hus",
    clue: "I fyrvogterens hus ligger en knust rude og et brev: «Lio, undskyld. Glasset måtte væk.» Glimt lyser en skjult sti op gennem klipperne til hulen under fyret. Derinde ringer en klokke, selv om ingen rører den.",
    after: "Klokkemanden falder til ro. Et mindefragment viser fyrvogter Mira sejle mod Mosens Spejl med det stjålne glas. Fyret kan nu holdes svagt tændt, men den gamle mekanisme er endnu ikke repareret.",
    fragment: "Ekkopejleren viser en usynlig dør i hulen. Bag den ligger et barndomsminde: en hånd, der holder din, mens en ukendt stemme griner.",
    boss: { name: "Klokkemanden", hp: 72, attack: 9, weak: "light", pattern: "bell", description: "Byens frygt for at blive glemt har fået en stemme. Når klokken løftes, kommer et hårdt slag." },
    quests: [
      { id: "boat", title: "Båden under bølgerne", person: "Fisker Birk", text: "Birk leder efter sin båd. Ekkopejleren viser, at han selv sænkede den under stormen for at redde besætningen. Han beder dig finde sandheden, men er bange for at høre den.",
        choices: [{ label: "Fortæl om hans mod", result: "Birk græder og ler. Han begynder at bygge en ny båd sammen med besætningen.", trust: 1 }, { label: "Lad ham beholde håbet", result: "Birk fortsætter sin søgen. Besætningen takker dig ikke, men lover at holde ham med selskab.", trust: 0 }] },
      { id: "dog", title: "Hunden, der kom hjem", person: "Familien ved havnen", text: "Et venligt ekko efterligner familiens forsvundne hund. Naboerne vil jage det væk. Barnet spørger, om et minde kan være en rigtig ven.",
        choices: [{ label: "Beskyt ekkohunden", result: "Familien giver ekkoet navnet Tang. Naboerne holder afstand, men barnet er ikke længere alene.", trust: 1 }, { label: "Før ekkoet til stranden", result: "Tang finder et roligt sted ved vandet. Familien savner den, men havnen føler sig tryggere.", trust: 0 }] },
      { id: "merchant", title: "Minder til salg", person: "Købmand Tilde", text: "Tilde sælger små glas med lykkelige minder. Et af dem tilhører en kunde, der aldrig har givet det fra sig. Tilde siger, at hendes butik ellers må lukke.",
        choices: [{ label: "Giv glassene tilbage", result: "Tilde mister sin vare, men begynder at handle med historier, folk frivilligt vil fortælle.", trust: 1 }, { label: "Lad Tilde sælge dem", result: "Butikken overlever. Kunden mærker stadig et tomrum, når hun går forbi vinduet.", trust: 0 }] }
    ]
  },
  {
    id: "marsh", name: "Mosens Spejl", className: "marsh", icon: "✿",
    intro: "Grønne stier forsvinder i tågen. Folk bærer masker med navne, så de kan genkende dem, de elsker.",
    arrival: "Glimt spejler sig i en vandpyt. «En frygtindgydende havånd med fremragende ansigt,» erklærer den. Bag jer har stien allerede flyttet sig.",
    clueTitle: "Stien gennem tågen",
    clue: "Ekkopejleren finder spor i en sti, der ellers kun fører tilbage til sig selv. Mira efterlod en besked hos maskemageren: «Navne er ikke ejendele.» Navnesamleren har gemt fyrets nøgle bag sine kopier.",
    after: "Navnesamlerens masker falder som blade. Øboerne kan igen tænde deres fyr. Miras minde viser en fabrik på Jernankeret, hvor glas fyldes uden ejernes samtykke.",
    fragment: "Bag en illusion af siv finder du et minde om to børn, der ridser deres navne i en båd. Det ene navn er sløret, men Glimt bliver usædvanligt stille.",
    boss: { name: "Navnesamleren", hp: 88, attack: 10, weak: "echo", pattern: "copies", description: "Stjålne navne bliver til kopier. Glimts lys afslører den ægte skikkelse." },
    quests: [
      { id: "siblings", title: "To barndomme", person: "Søskendeparret Asa og Jo", text: "Asa husker en varm sommer; Jo husker den samme dag som en storm. Begge beder dig afgøre, hvem der lyver. Et ekko viser, at stormen kom efter festen.",
        choices: [{ label: "Begge minder er sande", result: "De to søskende tegner dagen sammen: først sol, så regn. Ingen behøver længere vinde.", trust: 1 }, { label: "Vælg Asas version", result: "Asa smiler, men Jo gemmer sin tegning af stormen væk.", trust: 0 }] },
      { id: "mask", title: "Maskemagerens ansigt", person: "Maskemager Siv", text: "Siv har glemt sit eget ansigt. Naboerne beskriver det forskelligt: et ar, et smil, trætte øjne. Hun beder dig vælge, hvad hun skal male.",
        choices: [{ label: "Mal alle beskrivelserne", result: "Siv laver en maske med plads til både ar og smil. Hun siger, at den føles som hendes.", trust: 1 }, { label: "Mal et perfekt ansigt", result: "Siv sælger mange masker efter dit forbillede, men beholder ingen selv.", trust: 0 }] },
      { id: "path", title: "Den flyttede sti", person: "Postbuddet Pip", text: "Pip kan ikke levere et brev til sin far, fordi stien skifter, hver gang hun vender sig om. Glimt finder et gammelt symbol, der kan fastholde stien.",
        choices: [{ label: "Åbn stien for alle", result: "Pip og hendes far mødes. Stien bliver offentlig, og fremmede kan også finde mosen.", trust: 1 }, { label: "Vis kun Pip vejen", result: "Brevet når frem, men stien forbliver en hemmelighed.", trust: 0 }] }
    ]
  },
  {
    id: "iron", name: "Jernankeret", className: "iron", icon: "⚙",
    intro: "Havnekraner rager op omkring et kæmpemæssigt skibsvrag. Fyrlyset er stærkt, men arbejderne husker mindre for hver dag.",
    arrival: "Et damprør fløjter. Glimt svarer igen, indtil røret giver op. På kajen står folk i kø for at afgive minder, som ingen har bedt om at give.",
    clueTitle: "Vragets maskinrum",
    clue: "Under vraget finder du Miras tegninger af fyrenes skjulte rør. Lederen har brugt dem til at presse minder ud af arbejderne. Kedelhelgenen vogter ventilen, der kan stoppe maskinen.",
    after: "Maskinen standser, og øboerne får selv kontrollen over fyret. Mira sejlede videre mod Den Sovende Have for at finde det minde, hun ikke selv kunne bære.",
    fragment: "Bag en låst vedligeholdelseslem finder Glimt en scene fra din barndom. Du kalder på «min søster», men navnet drukner i maskinernes larm.",
    boss: { name: "Kedelhelgenen", hp: 108, attack: 12, weak: "depth", pattern: "boiler", description: "Maskinen opbygger tryk før et kraftigt udbrud. Forsvar dig, når ventilerne gløder." },
    quests: [
      { id: "soldier", title: "Soldatens byrde", person: "Soldat Ren", text: "Ren vil have et smertefuldt minde fjernet. Det rummer også beviset på, at havnens leder beordrede en uskyldig familie fængslet.",
        choices: [{ label: "Bevar beviset med Rens hjælp", result: "Ren er bange, men vidner sammen med familien. Lederen må svare for sin ordre.", trust: 1 }, { label: "Lad Ren glemme", result: "Ren finder ro. Familien må fortsætte uden sit vigtigste vidne.", trust: 0 }] },
      { id: "worker", title: "En pause til alle", person: "Arbejder Lærke", text: "Lærkes kolleger er for udmattede til at protestere mod maskinen. Hun vil stoppe arbejdet, men havnens hospital mangler strøm.",
        choices: [{ label: "Led strømmen til hospitalet", result: "Arbejderne standser maskinen og holder hospitalet åbent med en hånddrevet generator.", trust: 1 }, { label: "Hold maskinen kørende", result: "Hospitalet får strøm, men arbejdernes minder fortsætter med at forsvinde.", trust: 0 }] },
      { id: "cook", title: "Suppen i skibsvraget", person: "Kok Mads", text: "Mads har glemt sin mors opskrift. Et ekko i vraget husker den, men vil kun dele den, hvis det får lov at spise med arbejderne.",
        choices: [{ label: "Invitér ekkoet med", result: "Suppen er lidt for salt. Alle tager en portion mere, også den nye gæst.", trust: 1 }, { label: "Skriv opskriften ned alene", result: "Suppen smager rigtigt, men ekkoet spiser alene i vraget.", trust: 0 }] }
    ]
  },
  {
    id: "garden", name: "Den Sovende Have", className: "garden", icon: "❀",
    intro: "Kæmpe blomster vokser gennem ruinerne. Under kronbladene drømmer øboerne om alt det, de har mistet.",
    arrival: "Glimt vil plukke en blomst, men den nyser først. I et spejlbassin ser Lio stranden, som den var før fyret gik ud.",
    clueTitle: "Drømmenes drivhus",
    clue: "Drivhuset indeholder en drømmeversion af stranden. Her møder du et ekko af Mira, som fortæller, at hun slukkede fyret med vilje. Gartnermoderen holder øboerne sovende for at skåne dem for sorg.",
    after: "Gartnermoderen slipper sine drømme fri. Mira efterlod den sidste nøgle i haven: sammen med de andre fyr åbner den vejen til Det Omvendte Fyr under havet.",
    fragment: "I en drøm om fyrvogterens hus husker du endelig navnet: din søster hed Alba. Glimt hvisker det med dig. Lyset omkring den ligner hendes latter.",
    boss: { name: "Gartnermoderen", hp: 126, attack: 13, weak: "light", pattern: "garden", description: "Hun heler sig med drømmeblomster og kalder billeder af Lios fortid frem. Lys bryder hendes beskyttelse." },
    quests: [
      { id: "dreamer", title: "Et sidste farvel", person: "Drømmeren Edda", text: "Edda drømmer om sin afdøde far og nægter at vågne. Hendes venner savner hende, men et brat opvågning kan knuse hendes sidste farvel.",
        choices: [{ label: "Giv hende tid til farvel", result: "Edda vågner med tårer i øjnene og lader vennerne holde hende med selskab.", trust: 1 }, { label: "Væk hende straks", result: "Edda er i sikkerhed, men hun sørger over ordene, hun ikke nåede at sige.", trust: 0 }] },
      { id: "flower", title: "Blomsten ved graven", person: "Gartner Fen", text: "Fen vil fjerne en levende drømmeblomst fra sin partners grav. Blomsten fortæller gamle vittigheder med partnerens stemme, men er ikke personen selv.",
        choices: [{ label: "Lad blomsten blive", result: "Fen besøger graven og lærer at skelne mellem blomstens historier og sine egne minder.", trust: 1 }, { label: "Flyt blomsten til drivhuset", result: "Graven bliver stille. I drivhuset får blomsten en ny plads blandt andre mærkelige planter.", trust: 0 }] },
      { id: "letters", title: "Breve til en fremmed", person: "Bibliotekar Vilja", text: "Vilja har skrevet breve til en ven, hun ikke længere husker. Glimt finder vennen blandt de sovende, men brevene indeholder også en smertefuld uenighed.",
        choices: [{ label: "Giv dem brevene", result: "Vennerne læser sammen og begynder forsigtigt at tale om det, der gik galt.", trust: 1 }, { label: "Gem brevene for dem", result: "De mødes uden at kende deres historie. Vilja lægger brevene i en lukket skuffe.", trust: 0 }] }
    ]
  },
  {
    id: "deep", name: "Det Omvendte Fyr", className: "deep", icon: "♜",
    intro: "En vej af blåt lys fører under havet til et fyr, der peger nedad. Minder flyder omkring murene som stjerner.",
    arrival: "Glimt husker nu Albas latter. «Jeg er ikke hende,» siger den, «men en del af hende lever i mig. Må jeg stadig være din ven?» Lio tager dens lille lysende hånd.",
    clueTitle: "Hjertet under havet",
    clue: "Fyrene har presset menneskers kasserede minder ned i Dybet i generationer. Minderne blev levende, og dybdevæsnerne opstod. Mira slukkede hovedfyret for at bryde kredsløbet, men øerne er nu i fare. Hun står ved hjertet med det stjålne glas.",
    after: "Mira sænker sin stav. «Jeg kunne ikke finde en måde at redde alle på. Måske kan du.» Glimt lyser på glasset, mens havet venter på dit valg.",
    boss: { name: "Fyrvogter Mira", hp: 145, attack: 14, weak: "echo", pattern: "keeper", description: "Mira skifter mellem beskyttende lys og angreb. Glimt afslører åbninger i hendes forsvar." },
    quests: []
  }
];
