(() => {
  "use strict";
  const KEY = "skyggefyret.save.v1";
  const $ = (selector) => document.querySelector(selector);
  const screen = $("#screen");
  const status = $("#status");
  let state;
  let page = "title";
  let combat = null;
  let returnPage = "map";
  let noticeTimer;
  let lastTick = Date.now();
  let wasVisible = !document.hidden;

  const fresh = () => ({
    version: 1, area: 0, unlocked: 0, clues: [], bosses: [], fragments: [], quests: {},
    level: 1, xp: 0, points: 1, skills: [], equipment: "compass", ending: null,
    seconds: 0, settings: { haptics: true }
  });
  const skills = {
    light: { name: "Fyrvogter · Fyrlys", text: "Lysangreb, heling og bryder drømme. Koster 2 gnister." },
    echo: { name: "Ekkojæger · Ekkohug", text: "Hurtigt ekkoangreb. Stærkere mod afslørede fjender. Koster 2 gnister." },
    depth: { name: "Dybdebinder · Dybbånd", text: "Dybdeangreb, som svækker fjendens næste slag. Koster 2 gnister." }
  };
  const equipment = {
    compass: { name: "Ekkopejleren", text: "Glimt afslører svagheder i længere tid." },
    coat: { name: "Fyrvogterens frakke", text: "Reducerer skade fra alle angreb." },
    blade: { name: "Ekkoklinge", text: "Almindelige angreb giver mere skade." }
  };

  function cleanSave(raw) {
    if (!raw || typeof raw !== "object" || raw.version !== 1) return null;
    const s = fresh();
    const integer = (value, min, max, fallback) =>
      Number.isInteger(value) && value >= min && value <= max ? value : fallback;
    const ids = (value, valid) => Array.isArray(value) ? [...new Set(value.filter((id) => valid.includes(id)))] : [];
    const areaIds = WORLD.map((area) => area.id);
    const questIds = WORLD.flatMap((area) => area.quests.map((quest) => quest.id));
    s.clues = ids(raw.clues, areaIds);
    s.bosses = ids(raw.bosses, areaIds).filter((id) => s.clues.includes(id));
    // Regions open in story order; ignore impossible unlocks in damaged saves.
    while (s.unlocked < WORLD.length - 1 && s.bosses.includes(WORLD[s.unlocked].id)) s.unlocked++;
    s.area = integer(raw.area, 0, s.unlocked, 0);
    const reachable = areaIds.slice(0, s.unlocked + 1);
    s.clues = s.clues.filter((id) => reachable.includes(id));
    s.bosses = s.bosses.filter((id) => reachable.includes(id));
    s.fragments = ids(raw.fragments, areaIds.slice(0, 4)).filter((id) => s.clues.includes(id));
    if (raw.quests && typeof raw.quests === "object" && !Array.isArray(raw.quests)) {
      for (const id of questIds) {
        const area = WORLD.find((entry) => entry.quests.some((quest) => quest.id === id));
        if (reachable.includes(area.id) && (raw.quests[id] === 0 || raw.quests[id] === 1)) s.quests[id] = raw.quests[id];
      }
    }
    s.level = integer(raw.level, 1, 50, 1);
    s.xp = integer(raw.xp, 0, 100000, 0);
    s.skills = ids(raw.skills, Object.keys(skills));
    s.points = integer(raw.points, 0, 50, 0);
    s.equipment = Object.hasOwn(equipment, raw.equipment) ? raw.equipment : "compass";
    s.ending = s.bosses.includes("deep") && ["restart", "destroy", "pact"].includes(raw.ending) ? raw.ending : null;
    s.seconds = integer(raw.seconds, 0, 100000000, 0);
    s.settings.haptics = typeof raw.settings?.haptics === "boolean" ? raw.settings.haptics : true;
    return s;
  }

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) return null;
      const parsed = cleanSave(JSON.parse(saved));
      if (!parsed) toast("Gemningen kunne ikke læses. Start et nyt eventyr.");
      return parsed;
    } catch {
      toast("Gemningen kunne ikke læses. Start et nyt eventyr.");
      return null;
    }
  }

  function tick() {
    const now = Date.now();
    if (state && page !== "title" && wasVisible) {
      state.seconds += Math.max(0, Math.min(60, Math.floor((now - lastTick) / 1000)));
    }
    lastTick = now;
  }
  function save() {
    if (!state) return false;
    tick();
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch {
      toast("Kunne ikke gemme lokalt. Kontrollér browserens lagerplads.");
      return false;
    }
  }
  function toast(message) {
    $("#notice").textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { $("#notice").textContent = ""; }, 4000);
  }
  function button(label, action, extra = "", style = "secondary") {
    return `<button type="button" class="button ${style}" data-action="${action}">${label}${extra ? `<small>${extra}</small>` : ""}</button>`;
  }
  const area = () => WORLD[state.area];
  const has = (list, id) => list.includes(id);
  const completed = () => Object.keys(state.quests).length;
  const trust = () => WORLD.flatMap((entry) => entry.quests).reduce((sum, quest) => {
    const choice = state.quests[quest.id];
    return sum + (quest.choices[choice]?.trust || 0);
  }, 0);
  const maxHealth = () => 55 + state.level * 5;
  const needed = () => 35 + (state.level - 1) * 15;
  const pactReady = () => completed() >= 8 && trust() >= 5 && state.fragments.length >= 4;

  function reward(amount) {
    state.xp += amount;
    let leveled = false;
    while (state.xp >= needed() && state.level < 50) {
      state.xp -= needed();
      state.level++;
      state.points++;
      leveled = true;
    }
    if (leveled) toast("Nyt niveau! Fordel et evnepoint i menuen.");
  }
  function title() {
    const saved = !!state;
    screen.innerHTML = `<section class="screen">
      <div class="hero"><span class="lighthouse">♜</span><span class="eyebrow">EKKOER FRA DYBET</span>
      <h2>Et hav fuld af glemte historier</h2><p>Et fyr er slukket. En ung korttegner og en meget dramatisk havånd må finde vejen hjem.</p></div>
      <div class="card"><p>Et fortællende, turbaseret eventyr om minder, fællesskab og prisen for tryghed.</p>
      <div class="stack">${saved ? button("Fortsæt eventyret", "continue", "Din lokale gemning", "primary") : ""}
      ${button(saved ? "Begynd forfra" : "Begynd eventyret", "new", saved ? "Overskriver din gemning efter bekræftelse" : "Spilles bedst i stående format", saved ? "secondary" : "primary")}</div></div></section>`;
  }
  function renderStatus() {
    status.innerHTML = state && page !== "title"
      ? `<span>✦ Niveau ${state.level}</span><span>◈ ${state.fragments.length}/4 minder</span><span>♡ ${completed()} historier</span><span>⚑ ${area().name}</span>` : "";
  }
  function map() {
    const a = area(), clue = has(state.clues, a.id), defeated = has(state.bosses, a.id);
    const questButtons = a.quests.map((quest, index) => {
      const done = Object.hasOwn(state.quests, quest.id);
      return button(`${done ? "✓ " : "◇ "}${quest.title}`, `quest:${index}`, done ? "Afsluttet" : quest.person);
    }).join("");
    screen.innerHTML = `<section class="screen">
      <div class="hero ${a.className}"><span class="lighthouse">${a.icon}</span><span class="eyebrow">OMRÅDE ${state.area + 1} / ${WORLD.length}</span><h2>${a.name}</h2><p>${a.intro}</p></div>
      <div class="map"><span class="label">STEDER OG SPOR</span><div class="grid">
      ${button(clue ? "✓ " + a.clueTitle : "✦ " + a.clueTitle, "clue", clue ? "Læs sporet igen" : "Undersøg historiens spor")}
      ${state.area < 4 ? button(has(state.fragments, a.id) ? "✓ Skjult minde" : "◈ Brug Ekkopejleren", "compass", clue ? "Undersøg skjulte spor" : "Find først et spor") : ""}
      ${clue && !defeated ? button("⚔ " + a.boss.name, "fight", "Konfrontér områdets vogter", "main-node") : ""}
      ${defeated && state.area < 4 ? button("⛵ Rejs videre", "travel", "Se kortet over øerne", "main-node") : ""}
      ${defeated && state.area === 4 ? button("✧ Fyrenes fremtid", "endings", "Træf dit valg", "main-node") : ""}
      </div></div>
      ${a.quests.length ? `<div class="card"><span class="label">MENNESKER OG MINDER</span><p>Deres historier er valgfrie, men dine valg får betydning.</p><div class="stack">${questButtons}</div></div>` : ""}
      <div class="stack">${button("Økort", "travel", "Besøg tidligere øer")}${button("Åbn dagbog og udstyr", "menu", "Evner, historier og indstillinger")}</div>
      </section>`;
  }
  function showText(titleText, text, nextAction = "map", nextLabel = "Tilbage") {
    screen.innerHTML = `<section class="screen"><div class="hero ${area().className}"><span class="eyebrow">${area().name}</span><h2>${titleText}</h2></div>
      <div class="card"><p class="quote">${text}</p><div class="stack">${button(nextLabel, nextAction, "", "primary")}</div></div></section>`;
  }
  function questPage(index) {
    const quest = area().quests[index];
    if (!quest) return map();
    const choice = state.quests[quest.id];
    screen.innerHTML = `<section class="screen"><div class="hero ${area().className}"><span class="eyebrow">${quest.person}</span><h2>${quest.title}</h2></div>
      <div class="card"><p class="quote">${quest.text}</p>${choice === undefined
      ? `<p>Hvad vælger Lio?</p><div class="stack">${quest.choices.map((option, i) => button(option.label, `choose:${index}:${i}`)).join("")}${button("Tænk over det", "map")}</div>`
      : `<hr class="divider"><p>${quest.choices[choice].result}</p><div class="stack">${button("Tilbage", "map", "", "primary")}</div>`}</div></section>`;
  }
  function travel() {
    screen.innerHTML = `<section class="screen"><div class="hero deep"><span class="eyebrow">NATTESKÆRENE</span><h2>Økortet</h2><p>Fyrene viser vej gennem havets lys. Nye steder åbnes, når et fyr er stabiliseret.</p></div>
      <div class="stack">${WORLD.map((a, i) => i <= state.unlocked
      ? button(`${a.icon} ${a.name}${i === state.area ? " · Her er du" : ""}`, `go:${i}`, has(state.bosses, a.id) ? "Fyret er stabiliseret" : "Klar til udforskning")
      : `<button class="button" disabled>🔒 Ukendt rejsemål<small>Følg fyrvogterens spor</small></button>`).join("")}
      ${button("Tilbage", "map")}</div></section>`;
  }
  function menu() {
    const mins = Math.floor(state.seconds / 60);
    const learned = Object.keys(skills).map((id) => has(state.skills, id)
      ? `<div class="card"><strong>✓ ${skills[id].name}</strong><p>${skills[id].text}</p></div>`
      : button(skills[id].name, `learn:${id}`, state.points ? skills[id].text : "Kræver et evnepoint")).join("");
    screen.innerHTML = `<section class="screen"><div class="hero"><span class="eyebrow">LIOS DAGBOG</span><h2>Rejsen indtil nu</h2><p>Niveau ${state.level} · ${state.xp}/${needed()} erfaring · ${state.points} evnepoint · ${Math.floor(mins / 60)}t ${mins % 60}m</p></div>
      <div class="card"><h3>Evner</h3><p>Vælg frit mellem retningerne. Du får point ved at stige i niveau.</p><div class="stack">${learned}</div></div>
      <div class="card"><h3>Udstyr</h3><p>Vælg én genstand. Alle tre er tilgængelige fra begyndelsen.</p><div class="stack">${Object.keys(equipment).map((id) => button(`${state.equipment === id ? "✓ " : ""}${equipment[id].name}`, `equip:${id}`, equipment[id].text)).join("")}</div></div>
      <div class="card"><h3>Historier og valg</h3><p>${completed()} af 12 sidehistorier afsluttet · ${trust()} tillidsfulde valg · ${state.fragments.length} af 4 skjulte minder.</p><p>En ny pagt kræver mindst 8 afsluttede historier, 5 tillidsfulde valg og alle 4 skjulte minder. Ingen kampe skal gentages for at opnå den.</p></div>
      <div class="stack">${button("Gem nu", "save")}${button(`Vibration: ${state.settings.haptics ? "til" : "fra"}`, "haptics")}${button("Tilbage", "back", "", "primary")}</div></section>`;
  }

  function startCombat() {
    const boss = area().boss;
    combat = { hp: boss.hp, max: boss.hp, player: maxHealth(), energy: 3, turn: 0, exposed: 0, weakened: 0, log: boss.description };
    page = "combat";
    render();
    window.scrollTo(0, 0);
  }
  function intent() {
    const c = combat, boss = area().boss;
    const heavy = c.turn % 3 === 1;
    const phase = c.hp <= c.max / 2;
    return heavy ? (phase ? "Forbereder et desperat, kraftigt angreb" : "Forbereder et kraftigt angreb")
      : boss.pattern === "garden" && c.turn % 3 === 2 ? "Dyrker en helende drømmeblomst" : "Forbereder et almindeligt angreb";
  }
  function battle() {
    const c = combat, boss = area().boss;
    const phase = c.hp <= c.max / 2;
    const skillButtons = Object.keys(skills).filter((id) => has(state.skills, id)).map((id) => button(skills[id].name.split(" · ")[1], `attack:${id}`, c.energy >= 2 ? "2 gnister" : "Mangler gnister")).join("");
    screen.innerHTML = `<section class="screen"><div class="hero battle"><span class="eyebrow">KAMP · ${phase ? "FASE 2" : "FASE 1"}</span><h2>${boss.name}</h2><p>${intent()}.</p></div>
      <div class="card"><strong>${boss.name} · ${Math.max(0, c.hp)}/${c.max}</strong><div class="bar enemy"><i style="width:${Math.max(0, c.hp / c.max * 100)}%"></i></div>
      <strong>Lio · ${Math.max(0, c.player)}/${maxHealth()}</strong><div class="bar"><i style="width:${Math.max(0, c.player / maxHealth() * 100)}%"></i></div>
      <div class="compact">Gnister: ${c.energy}/5 · ${c.exposed ? "Svaghed afsløret" : "Svaghed skjult"}${c.weakened ? " · Fjenden er svækket" : ""}</div>
      <p class="combat-log" role="status">${c.log}</p>
      <div class="grid">${button("Angrib", "attack:normal", "Giver 1 gnist")}${button("Forsvar", "attack:guard", "Halv skade, 1 gnist, +18 helbred")}${button("Glimt", "attack:glimt", "Afslører svagheden")}${skillButtons}</div>
      <p class="compact">Hold øje med fjendens hensigt. Glimt afslører svagheden, og det rigtige element gør ekstra skade. Gnister gendannes ved angreb og forsvar.</p></div></section>`;
  }
  function attack(kind) {
    const c = combat, boss = area().boss;
    if (!c || !["normal", "guard", "glimt", ...state.skills].includes(kind)) return;
    if (skills[kind] && c.energy < 2) { toast("Du mangler gnister."); return; }
    let damage = 0, guard = false, log = "";
    if (kind === "normal") {
      damage = 9 + state.level + (state.equipment === "blade" ? 4 : 0);
      c.energy = Math.min(5, c.energy + 1);
      log = `Lio angriber for ${damage}.`;
    } else if (kind === "guard") {
      guard = true; c.energy = Math.min(5, c.energy + 1);
      c.player = Math.min(maxHealth(), c.player + 18);
      log = "Lio parerer og genvinder op til 18 helbred.";
    } else if (kind === "glimt") {
      c.exposed = state.equipment === "compass" ? 3 : 2;
      log = `Glimt afslører svagheden: ${skills[boss.weak].name.split(" · ")[1]}!`;
    } else {
      c.energy -= 2;
      damage = 13 + state.level * 2;
      if (c.exposed && kind === boss.weak) damage += 12;
      if (kind === "echo" && c.exposed) damage += 5;
      if (kind === "light") c.player = Math.min(maxHealth(), c.player + 7);
      if (kind === "depth") c.weakened = 1;
      log = `${skills[kind].name.split(" · ")[1]} rammer for ${damage}${c.exposed && kind === boss.weak ? " · svaghed!" : "."}`;
    }
    c.hp -= damage;
    if (c.hp <= 0) {
      const id = area().id;
      if (!has(state.bosses, id)) {
        state.bosses.push(id);
        state.unlocked = Math.max(state.unlocked, Math.min(WORLD.length - 1, state.area + 1));
        reward(45 + state.area * 10);
      }
      combat = null;
      save();
      page = "aftermath";
      render();
      window.scrollTo(0, 0);
      return;
    }
    const phase = c.hp <= c.max / 2;
    let incoming = boss.attack + (phase ? 3 : 0);
    if (c.turn % 3 === 1) incoming += 8;
    if (boss.pattern === "copies" && c.turn % 3 === 2 && !c.exposed) incoming += 4;
    if (boss.pattern === "boiler" && phase && c.turn % 3 === 1) incoming += 3;
    if (boss.pattern === "garden" && c.turn % 3 === 2) {
      c.hp = Math.min(c.max, c.hp + 8);
      log += " Drømmeblomsten heler fjenden 8.";
    }
    if (boss.pattern === "keeper" && c.turn % 3 === 2 && !c.exposed) {
      c.hp = Math.min(c.max, c.hp + 5);
      log += " Miras lys beskytter hende.";
    }
    if (c.weakened) { incoming = Math.max(1, incoming - 5); c.weakened = 0; }
    if (guard) incoming = Math.ceil(incoming / 2);
    if (state.equipment === "coat") incoming = Math.max(1, incoming - 3);
    c.player -= incoming;
    c.turn++;
    if (kind !== "glimt" && c.exposed) c.exposed--;
    c.log = `${log} ${boss.name} rammer Lio for ${incoming}.`;
    if (c.player <= 0) {
      combat = null;
      page = "defeat";
      render();
      window.scrollTo(0, 0);
    } else render();
  }

  function endings() {
    screen.innerHTML = `<section class="screen"><div class="hero deep"><span class="eyebrow">DET SIDSTE VALG</span><h2>Hvad skal fyrene blive?</h2><p>Mira og Glimt venter ved hjertet. Dine valg ændrer øernes fremtid.</p></div>
      <div class="stack">${button("Genstart fyrene", "ending:restart", "Red øerne med den gamle pris")}
      ${button("Ødelæg fyrene", "ending:destroy", "Giv minderne tilbage og forandr verden")}
      ${pactReady() ? button("Forny pagten", "ending:pact", "Foren øboerne og Dybet", "primary")
      : `<button class="button" disabled>🔒 Forny pagten<small>Kræver 8 sidehistorier, 5 tillidsfulde valg og 4 skjulte minder. Du kan rejse tilbage.</small></button>`}
      ${button("Rejs tilbage", "travel")}</div></section>`;
  }
  function ending() {
    const texts = {
      restart: "Lio sætter glasset på plads. Fyrene tændes, og øerne overlever natten. Men i morgen vil nogen glemme et ansigt, de elsker.\n\nGlimt bliver hos Lio. Sammen lover de at lede efter en bedre vej, selv om havet igen er stille.",
      destroy: "Lio knuser mekanismen. Minderne stiger op af havet, og ekkovæsner går i land uden at skjule sig. Øerne bliver aldrig de samme; frygt og glæde må finde plads side om side.\n\nMira hjælper med at genopbygge havnen. Glimt og Lio tegner et kort over den forandrede verden.",
      pact: "Lio samler øboernes frivillige løfter og de tabte minder. Glimt bærer deres stemmer ned til Dybet. Fyrene holder ikke længere minder fanget: deres lys viser vejen mellem to verdener.\n\nAlba vender ikke tilbage, som hun var. Men hendes latter findes i Glimt, og Lio er ikke alene. På øerne begynder en ny historie, som ingen behøver glemme."
    };
    screen.innerHTML = `<section class="screen"><div class="hero deep"><span class="eyebrow">AFSLUTNING</span><h2>${state.ending === "pact" ? "En ny pagt" : state.ending === "destroy" ? "Et åbent hav" : "Lyset vender tilbage"}</h2></div>
      <div class="card"><p class="ending">${texts[state.ending]}</p><hr class="divider"><h3>SKYGGEFYRET: EKKOER FRA DYBET</h3><p>En fortælling fra Natteskærene<br>Tak, fordi du spillede.</p>
      <div class="stack">${button("Fortsæt udforskningen", "map", "Du kan vende tilbage og vælge igen", "primary")}</div></div></section>`;
  }

  function render() {
    renderStatus();
    if (page === "title") return title();
    if (page === "map") return map();
    if (page === "travel") return travel();
    if (page === "menu") return menu();
    if (page === "combat") return battle();
    if (page === "arrival") return showText(area().name, area().arrival, "map", "Udforsk området");
    if (page === "clue") return showText(area().clueTitle, area().clue, "map", "Fortsæt udforskningen");
    if (page === "fragment") return showText("Et skjult minde", area().fragment, "map", "Tag mindet med");
    if (page === "aftermath") return showText("Lyset vender tilbage", area().after, state.area === 4 ? "endings" : "map", "Fortsæt");
    if (page === "defeat") return showText("Ikke alene", "Lio falder tilbage, men Glimt finder en sikker vej ud. I kan prøve igen med fuldt helbred, ændre udstyr eller udforske andre historier først.", "map", "Vend tilbage");
    if (page === "endings") return endings();
    if (page === "ending") return ending();
    if (page.startsWith("quest:")) return questPage(Number(page.split(":")[1]));
  }
  function action(value) {
    const [cmd, arg, arg2] = value.split(":");
    const previousPage = page;
    if (cmd === "new") {
      if (state && !confirm("Begynde forfra? Din nuværende gemning overskrives.")) return;
      state = fresh(); page = "arrival"; save();
    } else if (cmd === "continue") page = "map";
    else if (!state) return;
    else if (cmd === "map" || cmd === "travel" || cmd === "endings") page = cmd;
    else if (cmd === "menu") { if (page === "combat") { toast("Afslut kampen før du åbner menuen."); return; } returnPage = page; page = "menu"; }
    else if (cmd === "back") page = returnPage === "menu" ? "map" : returnPage;
    else if (cmd === "clue") { if (!has(state.clues, area().id)) { state.clues.push(area().id); reward(15); save(); } page = "clue"; }
    else if (cmd === "compass") {
      if (!has(state.clues, area().id)) { toast("Undersøg først områdets spor."); return; }
      if (!has(state.fragments, area().id)) { state.fragments.push(area().id); reward(15); save(); }
      page = "fragment";
    } else if (cmd === "quest") page = value;
    else if (cmd === "choose") {
      const quest = area().quests[Number(arg)], choice = Number(arg2);
      if (!quest || !quest.choices[choice] || Object.hasOwn(state.quests, quest.id)) return;
      state.quests[quest.id] = choice; reward(20); save(); page = `quest:${arg}`;
    } else if (cmd === "go") {
      const destination = Number(arg);
      if (!Number.isInteger(destination) || destination < 0 || destination > state.unlocked) return;
      const firstVisit = destination > state.area && !has(state.clues, WORLD[destination].id);
      state.area = destination; page = firstVisit ? "arrival" : "map"; save();
    } else if (cmd === "fight") return startCombat();
    else if (cmd === "attack") return attack(arg);
    else if (cmd === "learn") {
      if (!skills[arg] || has(state.skills, arg)) return;
      if (!state.points) { toast("Du mangler et evnepoint."); return; }
      state.points--; state.skills.push(arg); save(); toast("Evnen er lært.");
    } else if (cmd === "equip") {
      if (!Object.hasOwn(equipment, arg)) return;
      state.equipment = arg; save(); toast("Udstyr valgt.");
    } else if (cmd === "save") { if (save()) toast("Eventyret er gemt."); }
    else if (cmd === "haptics") { state.settings.haptics = !state.settings.haptics; save(); }
    else if (cmd === "ending") {
      if (!has(state.bosses, "deep") || !["restart", "destroy", "pact"].includes(arg) || (arg === "pact" && !pactReady())) return;
      state.ending = arg; page = "ending"; save();
    }
    render();
    if (page !== previousPage) window.scrollTo(0, 0);
  }
  screen.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-action]");
    if (!target || target.disabled) return;
    if (state?.settings.haptics && navigator.vibrate) navigator.vibrate(8);
    action(target.dataset.action);
  });
  $("#menu-button").addEventListener("click", () => { if (state && page !== "title") action("menu"); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save(); else tick();
    wasVisible = !document.hidden;
    lastTick = Date.now();
  });
  window.addEventListener("pagehide", save);
  setInterval(() => { if (state && !document.hidden) save(); }, 30000);
  state = load();
  render();
})();
