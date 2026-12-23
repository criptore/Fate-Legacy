/* =============================================================
   FATE LEGACY — LEXICON
   Every name that belongs to the world (its powers, places, ranks,
   monsters) lives here and nowhere else. Texts never spell a name
   out: they write a token, and the name is filled in at load.

     "{{a rift}} opens"          -> "a Breach opens"
     "three {{rifts}}"           -> "three Breaches"
     "{{Monsters}} in the water" -> "Gloams in the water"
     "{{a trial}}"               -> "an Ordeal": "a" or "an", whichever fits

   To rename something, change it in TERMS. Nothing else to edit.
   tools/validate.js fails on a token that is not in this file.

   A value is "singular" or "singular|plural"; without a plural, an
   "s" is added. Ids used by the engine and by saves (chapter and
   rank ids, flags, aspect ids...) are not names and never change.
   See docs/lexicon.md.
   ============================================================= */
const Lexicon = (() => {
  const TERMS = {
    /* the power behind it all, and what it does to people */
    caller:   "Eclipse",
    chosen:   "marked",                // "you have been {{chosen}}": the fingerprint on the wrist
    trial:    "Ordeal",
    noon:     "Black Noon",            // the yearly day when the sun goes out
    gift:     "Gift",
    power:    "Power",                 // what a Gift can do; one more with each rank
    price:    "Price",
    core:     "Spark",
    cinder:   "cinder",                // pieces of a dead thing's Spark
    blood:    "Bloodline",
    trait:    "Trait",
    relic:    "Relic",
    thrall:   "Thrall",

    /* places */
    farside:  "Underday",
    homeside: "sunlit world",
    rift:     "Breach|Breaches",
    crossing: "Crossing",
    well:     "Well",
    fort:     "Bastion",
    realm:    "Dominion",
    slums:    "Ash Wards|Ash Wards",
    deadsun:  "Sunfall",

    /* people */
    novice:   "Marked|Marked",         // before the First Ordeal
    house:    "High House",
    house1:   "House Corvane",
    house2:   "House Orrin",
    house3:   "House Aldermere",
    lesser:   "Lesser House",
    husk:     "Husk",
    stranded: "Stranded|Stranded",
    archon1:  "Ysolde Corvane",
    archon2:  "Brann Orrin",
    archon3:  "Lady Aldermere",
    disaster: "Last Dusk",

    /* the ladder, 0 to 6: what people call someone of that rank */
    r0: "Kindled|Kindled",
    r1: "Warden",
    r2: "Champion",
    r3: "Paragon",
    r4: "Archon",
    r5: "Luminary|Luminaries",
    r6: "Daystar",

    /* monsters, and how deep they come from: "{{a monster}} of the {{dark3}}" */
    monster:  "gloam",
    dark1: "First Dark",
    dark2: "Second Dark",
    dark3: "Third Dark",
    dark4: "Fourth Dark",
    dark5: "Fifth Dark",
    dark6: "Sixth Dark",
    dark7: "Seventh Dark",
  };

  const one = {}, many = {};
  for (const [k, v] of Object.entries(TERMS)) {
    const [s, p] = v.split("|");
    one[k] = s;
    many[k + "s"] = p ?? s + "s";
  }
  const has = k => k in one || k in many;
  const lookup = k => one[k] ?? many[k];
  const upper = t => t[0].toUpperCase() + t.slice(1);

  /* {{key}}, {{keys}}, {{a key}}; a capital anywhere in the token's first
     letter asks for a capital in the result. */
  const TOKEN = /\{\{(?:(an?|An?) )?([A-Za-z]\w*)\}\}/g;

  function text(str) {
    if (typeof str !== "string" || !str.includes("{{")) return str;
    return str.replace(TOKEN, (m, art, key) => {
      const cap = !art && key[0] !== key[0].toLowerCase();
      const word = lookup(key[0].toLowerCase() + key.slice(1));
      if (word == null) return m;
      if (art) return (art[0] === "A" ? "A" : "a") + (/^[aeiou]/i.test(word) ? "n " : " ") + word;
      return cap ? upper(word) : word;
    });
  }

  /* Fills every string inside a catalogue, in place. */
  function apply(node) {
    if (!node || typeof node !== "object") return node;
    for (const k of Object.keys(node)) {
      const v = node[k];
      if (typeof v === "string") node[k] = text(v);
      else if (v && typeof v === "object") apply(v);
    }
    return node;
  }

  /* ---------- lives saved before the game had its own names ----------
     A save and the Hall of Past Lives keep finished sentences (the
     chronicle, the cause of death, names of trials). Those are translated
     once, the first time they are read. Longest names first: "Gateway"
     must go before "Gate". */
  const NOW = 2;
  const BEFORE = [
    [/Chain of Nightmares/g, "disaster"],
    [/Nightmare Creature/g, "monster"], [/Nightmares/g, "trials"], [/Nightmare/g, "trial"],
    [/Dream Realm/g, "farside"], [/waking world/g, "homeside"], [/(?:winter )?solstice/g, "noon"],
    [/Gateway/g, "crossing"], [/Citadel/g, "fort"], [/Gate/g, "rift"], [/Seed/g, "well"],
    [/Soul Core/g, "core"], [/soul (?:fragment|shard)/gi, "cinder"], [/Great Clan/g, "house"], [/Legacy Clan/g, "lesser"],
    [/Lineage/g, "blood"], [/Aspect/g, "gift"], [/Flaw/g, "price"], [/Memories/g, "relics"], [/Memory/g, "relic"],
    [/Echoes/g, "thralls"], [/Echo\b/g, "thrall"], [/Outskirts/g, "slums"], [/Godgrave/g, "deadsun"],
    [/Domain/g, "realm"], [/Spell/g, "caller"],
    [/Dormant \(Sleeper\)|Sleeper|Dormant/g, "r0"], [/Ascended \(Master\)|Master|Ascended/g, "r2"],
    [/Transcendent \(Saint\)|Saint|Transcendent/g, "r3"], [/Supreme \(Sovereign\)|Sovereign|Supreme/g, "r4"],
    [/Sacred \(Spirit\)|Spirit|Sacred/g, "r5"], [/Divine/g, "r6"], [/Awakened/g, "r1"],
  ].map(([re, k]) => {
    /* the word, with the article before it and the plural after it */
    const plural = !(k in one), key = plural ? k : k + "s";
    return [new RegExp(`(\\b[Aa]n? )?(?:${re.source})(s\\b)?`, re.flags), (m, ...g) => {
      const [art, s] = g;
      const word = plural || s ? many[key] : one[k];
      return art ? art[0] + (/^[aeiou]/i.test(word) ? "n " : " ") + word : word;
    }];
  });
  const modernize = str => typeof str === "string" ? BEFORE.reduce((t, [re, to]) => t.replace(re, to), str) : str;

  const trialNow = t => {
    if (!t) return;
    const known = Object.values(NIGHTMARES).flat().find(n => n.id === t.id);
    t.name = known ? known.name : modernize(t.name);
  };

  /* A run in progress (Engine.migrate calls this on every load). */
  function migrateRun(s) {
    if (s.words === NOW) return s;
    s.words = NOW;
    trialNow(s.currentTrial);
    (s.trials ?? []).forEach(trialNow);
    for (const e of s.chronicle ?? []) e.t = modernize(e.t);
    if (s.cause) s.cause = modernize(s.cause);
    if (s.org) s.org.name = modernize(s.org.name);
    if (s.rival) { s.rival.background = modernize(s.rival.background); if (s.rival.fate) s.rival.fate = modernize(s.rival.fate); }
    if (s.legacy) migrateLife(s.legacy);
    return s;
  }
  /* One line of the Hall of Past Lives. */
  function migrateLife(e) {
    if (e.words === NOW) return e;
    e.words = NOW;
    e.cause = modernize(e.cause);
    e.epithet = modernize(e.epithet);
    trialNow(e.trial);
    if (e.org) e.org.name = modernize(e.org.name);
    return e;
  }
  Hooks.on("newRun", s => { s.words = NOW; });

  return { TERMS, NOW, text, apply, has, TOKEN, modernize, migrateRun, migrateLife };
})();
