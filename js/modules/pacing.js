/* =============================================================
   MODULE — PACING
   Two things that kept lives from feeling like the same life.

   THE YEARS BETWEEN. When a chapter has no new scene left, the
   engine used to deal old ones again until something killed you.
   Now the years go by in one card that says how many, what came of
   them, and asks what you spent them on. Going looking for a Seed
   is one of the answers, and it trains you up to what the Seed
   asks for, at the price of the years that takes.

   WHAT YOU SAW LAST TIME. The Nightmares and solstice regions of
   recent lives are not dealt again until the others have been. Up to
   Awakened, a scene you have not read goes before one you have. From
   Ascended on, a scene read in the last three lives is not dealt at all,
   nor what follows from it: a second long life is shorter instead of
   being the first one again. Kept
   in localStorage "fatelegacy.recent", outside any save. Seeded
   lives (the daily one) ignore it, or they would not be the same
   for everyone. See docs/content/pacing.md.
   ============================================================= */
(() => {
  /* ---------- the years between ---------- */
  const ID = "quiet_years";
  const CHAPTER_OF = { awakened: 1, ascended: 1, transcendent: 1, supreme: 1, sacred: 1, divine: 1 };

  function nextOffer(s) {
    return EVENTS.find(e => Engine.isOffer(e) && !e.requires?.overreach && (e.chapter === s.chapter || e.requires?.chapter?.includes(s.chapter)) &&
      Engine.meets(s, { ...e.requires, stats: undefined }));
  }
  function missing(s, ev) {
    return Object.entries(ev?.requires?.stats ?? {}).map(([id, r]) => [id, Math.ceil((r.min ?? 0) - (s.stats[id] ?? 0))]).filter(([, n]) => n > 0);
  }
  const span = s => Engine.lifespanYears(s) ?? 40000;
  /* Each empty stretch is longer than the last: nothing new is coming. */
  const base = s => Math.max(2, Math.round(span(s) * 0.05 * (1 + Math.min(20, s.quiet?.[s.chapter] ?? 0))));
  const searchYears = s => Math.max(2, Math.round(span(s) * 0.03)) + Math.round(missing(s, nextOffer(s)).reduce((n, [, d]) => n + d, 0) * span(s) * 0.006);
  const left = s => span(s) - Engine.years(s);
  const say = n => n.toLocaleString("en-US") + (n === 1 ? " year" : " years");

  /* Nothing new is left. The years go by once, and then the next Seed comes
     by itself: the years have trained you up to it. Whoever turns it down
     gets more years, and then the Seed again, until one of them ends it. */
  Hooks.on("wornOut", s => {
    if (!CHAPTER_OF[s.chapter]) return null;
    const next = s.history[s.history.length - 1] === ID ? nextOffer(s) : null;
    if (!next) return ID;
    for (const [id, n] of missing(s, next)) s.stats[id] = Engine.clampStat(id, s.stats[id] + n, s);
    return next.id;
  });

  /* What happened meanwhile, out of what this life actually contains. */
  const MEANWHILE = [
    s => s.rival?.alive ? `{rival} is {rivalRank} now. You hear it from someone who assumed you already knew.` : null,
    s => s.org && !s.org.gone ? `${s.org.name[0].toUpperCase() + s.org.name.slice(1)} holds its yearly count, and the number is read out: about ${(s.org.size * 100).toLocaleString("en-US")} people. You catch yourself trying to put faces to it.` : null,
    s => s.house && !s.house.fallen ? `Children of House ${s.house.name} whom you have never met send you letters with your own turns of phrase in them.` : null,
    s => (s.echoes?.length ?? 0) ? `${ECHOES[s.echoes[0]].name} has stood in the same corner for so long that people hang coats near it.` : null,
    s => s.flags.includes("vance_friend") ? "Teodor Vance has a granddaughter in the service. He brings her to lunch, and moves the salt and the cups around for her, and lets you correct him." : null,
    s => s.flags.includes("umbrella_shop") ? "The umbrella shop closes. You get a parcel: three umbrellas, and a list of names with two crossed out." : null,
    s => s.flags.includes("beat_thale") ? "Corvin Thale writes every spring to complain about his side. In the ninth year the letter comes from his daughter." : null,
    s => s.flags.includes("answered_for_it") ? "Odile Marsh sends the date every year, and nothing else. One year you go with her. She has brought two cups." : null,
    s => s.org?.second && !s.org.gone ? "{second} has gone grey, and denies it, and has started to sit down for the long meetings." : null,
    s => s.memories.length ? `You take out ${MEMORIES[s.memories[s.memories.length - 1]].name}, clean it, and put it back. It has become a habit with a day of the week.` : null,
    s => s.legacy ? "Someone finds an old account of {past}, and brings it to you to ask if it is true. You say you never met them. It feels like a lie." : null,
    s => s.stats.renown >= 20 ? "A street is named after you. You walk down it once. The bakery is good." : null,
    s => s.stats.tether <= 4 ? "You go back to the city you were born in and need a map." : null,
    () => "The Gates keep to their schedule and so do you, and one winter you notice you have stopped counting them.",
    () => "You learn to cook one dish properly. It takes longer than your first two ranks did.",
    () => "A young Awakened asks how you have lived so long. You give an honest answer and watch them stop listening halfway.",
    () => "The people who came up with you are mostly names on a wall now. You know the wall well enough to find each of them in the dark.",
    () => "There is a chair in the communications room that everyone leaves empty for you. You never asked for that.",
  ];

  Hooks.on("draw", (s, ev) => {
    if (ev.id !== ID) return;
    /* They never run out by surprise in here: "The Last Good Years" comes
       first (below), and only after it can the years finish on their own. */
    const y = s.evening === s.rank ? base(s) : Math.max(1, Math.min(base(s), Math.floor(left(s) * 0.6)));
    s.quietYears = y;
    const used = (s.meanwhile ??= []);
    const list = MEANWHILE.map((f, i) => [i, f(s)]).filter(([i, t]) => t && !used.includes(i));
    const lines = [];
    while (lines.length < 2 && list.length) {
      const [i, t] = list.splice(Math.floor(Rng.next() * list.length), 1)[0];
      used.push(i); lines.push(t);
    }
    s.quietText = `${say(y)[0].toUpperCase() + say(y).slice(1)} go by.\n\n${lines.join("\n\n") || "Nothing in them asks to be written down."}\n\nMost of a life like yours is made of this. What did you do with it?`;
    (s.quiet ??= {})[s.chapter] = (s.quiet[s.chapter] ?? 0) + 1;
    Engine.addYears(s, y);
  });
  Hooks.on("text", (str, s) => str === "{quiet years}" ? Hooks.reduce("text", s.quietText ?? "The years go by.", s) : str);

  Hooks.on("cardNote", (s, c) => c.effects?.seek
    ? `Takes about ${say(searchYears(s))} more${missing(s, nextOffer(s)).length ? ", most of it training" : ""}` : null);

  Hooks.on("effects", (s, fx, deltas) => {
    if (!fx.seek) return;
    const ev = nextOffer(s);
    if (!ev) return;
    const years = searchYears(s);
    for (const [id, n] of missing(s, ev)) { s.stats[id] = Engine.clampStat(id, s.stats[id] + n, s); deltas.push({ id, d: n }); }
    s.pending = ev.id;
    Engine.addYears(s, years);
  });
  /* ---------- the end, said before it comes ---------- */
  const EVENING = "pc_evening";
  Hooks.on("choose", s => {
    if (s.dead || s.rank < 1 || s.currentTrial || s.evening === s.rank || Engine.lifespanYears(s) == null || Engine.lifeRemaining(s) > 0.1) return;
    if (!s.queue?.some(q => q.id === EVENING)) (s.queue ??= []).push({ id: EVENING, at: s.eventCount });
  });
  Hooks.on("draw", (s, ev) => { if (ev.id === EVENING) s.evening = s.rank; });
  Hooks.on("text", (str, s) => str?.includes("{yearsLeft}") ? str.replace(/\{yearsLeft\}/g, say(Math.max(1, Math.round(left(s))))) : str);

  /* No Seed to look for (refused for good, or none at this rank): no card. */
  Hooks.on("hideChoice", (s, c) => !!c.effects?.seek && !nextOffer(s));

  /* ---------- what you saw last time ---------- */
  const KEY = "fatelegacy.recent";
  const blank = () => ({ trials: {}, events: {}, texts: {}, life: 0 });
  let memory = blank();
  /* Read at each birth: another tab may have lived a life in between. */
  const recall = () => { try { memory = { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch {} };
  recall();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch {} };

  Hooks.on("newRun", s => { if (s.seed == null) { recall(); memory.life++; keep(); } });
  Hooks.on("pickTrial", (list, s, tier) => {
    if (s.seed != null) return list;
    const recent = memory.trials[tier] ?? [];
    const left = list.filter(n => !recent.includes(n.id));
    if (left.length) return left;
    const notLast = list.filter(n => n.id !== recent[recent.length - 1]);
    return notLast.length ? notLast : list;
  });
  function sawTrial(s, tier, id, total) {
    if (s.seed != null || !id) return;
    let r = memory.trials[tier] ?? [];
    if (r.length >= total) r = r.slice(-1);
    memory.trials[tier] = [...r.filter(x => x !== id), id];
    keep();
  }
  Hooks.on("choose", (s, ev, c) => {
    const tier = c.effects?.nightmare;
    if (tier && s.currentTrial) sawTrial(s, tier, s.currentTrial.id, NIGHTMARES[tier].length);
    if (c.effects?.solstice) sawTrial(s, "solstice", SOLSTICE.find(r => r.name === s.region)?.id, SOLSTICE.length);
  });
  Hooks.on("draw", (s, ev) => {
    if (s.seed != null) return;
    if (!ev.scripted || ev.ambient && ev.id !== ID) memory.events[ev.id] = memory.life;
    if (ev.variants?.length) {
      const read = memory.texts[ev.id] ?? [], i = s.currentVariant ?? 0;
      memory.texts[ev.id] = read.includes(i) ? (read.length > ev.variants.length ? [i] : read) : [...read, i];
    }
    keep();
  });
  const LIVES = 3, FROM_RANK = 2;
  Hooks.on("stale", (s, ev) => {
    if (s.seed != null || s.rank < FROM_RANK) return false;
    const ago = memory.life - (memory.events[ev.id] ?? -99);
    return ago >= 1 && ago <= LIVES;
  });

  /* What this player has never read goes first, always. What follows from
     something they did in this life comes back only once nothing is new. */
  const known = ev => ev.id in memory.events && (memory.texts[ev.id]?.length ?? 1) >= 1 + (ev.variants?.length ?? 0);
  Hooks.on("freshEvents", (list, s) => {
    if (s.seed != null) return list;
    const unread = list.filter(ev => !known(ev) && !s.seen[ev.id]);
    return unread.length ? unread : list;
  });
  /* The same scene in another life opens on a text you have not read. */
  Hooks.on("freshTexts", (list, s, ev) => {
    if (s.seed != null) return list;
    const read = memory.texts[ev.id] ?? [];
    const left = list.filter(i => !read.includes(i));
    return left.length ? left : list;
  });
  Hooks.on("weight", (w, s, ev) => {
    if (s.seed != null) return w;
    const ago = memory.life - (memory.events[ev.id] ?? -99);
    /* A scene that follows something you did keeps its place, or threads break. */
    const follows = ev.requires?.flags?.all || ev.requires?.flags?.any;
    return ago === 0 || ago > 2 || follows || Engine.isOffer(ev) ? w : w * 0.1;
  });

  const KNOWN = {
    sl_solstice: "Then the winter solstice, and the cold like a door opening, and you are somewhere else.",
    sl_return: "You came out of a Gateway on your knees, on concrete, in the cold, and the Spell wrote one word across the inside of your eyes. Awakened.",
  };
  Hooks.on("skipStep", (s, ev) => s.seed == null && memory.life > 1 ? KNOWN[ev.id] : null);

  Pack.add({ id: "pacing", events: [
{
  id: EVENING, scripted: true, ambient: true, always: true, days: 0, fixedTime: true,
  title: "The Last Good Years",
  text: "The doctor is young, and she has written it down on a card, so that you do not have to hear her say it. It says: about {yearsLeft}.\n\n\"They're good ones, mostly,\" she says. \"You'll want to sit down more.\" She asks you if you have any questions. You ask her how long she has been a doctor. Since Monday, she says.\n\nThere is a park opposite the hospital. You sit there with the card. A new rank would make you young again. Nothing else will.",
  choices: [
    { label: "Look for one more Seed, while I still can.", effects: { seek: true },
      text: "You go home and get your boots out. They need new laces. You are surprised by how pleased you are to see them." },
    { label: "Go home, and be there for all of it. This ends your story.",
      effects: { stats: { tether: 3 }, death: { kind: "age", text: "Had some years left, and used them. Died at home, on an ordinary afternoon, with the window open and people talking in the next room." } },
      text: "You learn everybody's birthday. You burn a great many pancakes. Children who have no idea what you were climb on you as if you were a wall.\n\nYou last longer than it said on the card. The doctor comes to see you, every spring, to be told off about it." },
    { label: "Go round to everyone I owe something. This ends your story.",
      effects: { stats: { renown: 3 }, death: { kind: "age", text: "Spent the last years walking from door to door with a list. Died in a chair in somebody's kitchen, very old, with one name left on it. The woman whose kitchen it was says that it was hers." } },
      text: "It is a long list. You write it on the back of the doctor's card, and then on more cards.\n\nSome of them have died. Some of them do not remember, and you have to explain it to them, and then forgive each other. You had no idea that you walked past so many of these doors." },
    { label: "Put the card in my pocket and go back to work.", effects: { stats: { willpower: 2 } },
      text: "You are at your desk again by three. Nobody asks. At the end of the day you find that you have sat down for all of it, and you get up, and stand for a while, out of spite." },
  ],
},
{
  id: ID, scripted: true, days: 0, fixedTime: true, ambient: true,
  title: "The Years Between",
  text: "{quiet years}",
  choices: [
    { label: "Went looking for the next Seed.", effects: { seek: true },
      text: "You read every report, walk every rumour to its end, and train for what you expect to find there. In the end you find it." },
    { label: "Kept my body and my blade ready.", effects: { stats: { vitality: 2, willpower: 1 } },
      text: "Every morning, the same yard, the same hour. You outlive three training dummies and one instructor." },
    { label: "Looked after the people I still have.", effects: { stats: { tether: 1, renown: 2 }, org: { grow: 1 } },
      text: "Birthdays. Funerals. A roof that needed fixing. You are there for more of them than anyone expected of you." },
    { label: "Studied what I am.", effects: { stats: { essence: 2, perception: 1 } },
      text: "You sit with your own Core until you can tell its moods apart. It has more of them than you do." },
  ],
},
  ] });
})();
