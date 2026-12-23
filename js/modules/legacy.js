/* =============================================================
   MODULE — THE HALL OF PAST LIVES
   Every life you finish is remembered on this device, and the next
   one is lived in the same world, after it.

   Not reincarnation: the next character is somebody else. They grow
   up hearing the legend of the one before, they can find the notes
   that one left about the Ordeal that killed them, and they may
   meet the company that one founded, still standing.

   Relics and Thralls disappear with their owner, so no item crosses between
   lives. Stories, written notes and companies can.

   Storage: localStorage "fatelegacy.hall", newest first, at most 40.
   State:   s.legacy = the past life this one has heard of
            s.legacyNotes = id of the Ordeal their notes describe
   See docs/content/legacy.md.
   ============================================================= */
(() => {
  const KEY = "fatelegacy.hall", MAX = 40;
  let override = null;   // tools/ can inject a hall without a browser

  function read() {
    if (override) return override;
    try { return (JSON.parse(localStorage.getItem(KEY)) ?? []).map(Lexicon.migrateLife); } catch { return []; }
  }
  function write(list) {
    if (override) { override = list.slice(0, MAX); return; }
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch {}
  }

  const originName = id => ORIGINS.find(o => o.id === id)?.name ?? "somewhere";
  /* "A Bastion Town" -> "a Bastion Town", for the middle of a sentence. */
  const inSentence = t => t.replace(/^(An?|The) /, m => m.toLowerCase());
  const rankCommon = r => RANKS[Math.min(r, RANKS.length - 1)].common;

  /* A past life is worth a legend if it climbed, founded something, or died
     somewhere people tell stories about. */
  function notability(e) {
    return e.rank * 3 + (e.trials ?? 0) * 2 + (e.org ? 3 : 0) + (e.trial ? 1 : 0) + Math.min(3, Math.floor(e.age / 100));
  }

  /* ---------- recording a finished life ---------- */
  Hooks.on("death", s => {
    if (s.hallId || s.seed != null) return;   // the daily life leaves no legend
    s.hallId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id: s.hallId, at: Date.now(), words: Lexicon.NOW,
      name: s.name ?? null, byname: s.byname && !s.byname.secret ? s.byname.name : null,
      origin: s.origin, rank: s.rank, age: Engine.years(s),
      aspect: ASPECTS.find(a => a.id === s.aspect)?.name ?? null,
      cause: s.cause, kind: s.causeKind,
      trials: (s.trials ?? []).length,
      /* The Ordeal that killed them, if one did: their notes describe it. */
      trial: s.causeKind === "nightmare" && s.currentTrial && s.currentTrial.tier !== "first"
        ? { id: s.currentTrial.id, name: s.currentTrial.name } : null,
      org: s.org && !s.org.gone ? { name: s.org.name, kind: s.org.kind, size: s.org.size } : null,
      house: globalThis.Houses?.entry(s) ?? null,
      epithet: globalThis.Chronicle?.epithet(s) ?? null,
      heir: s.legacy?.id ?? null,
    };
    write([entry, ...read()]);
    render();
  });

  /* ---------- the next life hears of it ---------- */
  Hooks.on("newRun", s => {
    if (s.seed != null) return;
    const recent = read().slice(0, 10).filter(e => e.rank >= 1 || e.trial);
    if (!recent.length) return;
    const best = recent.sort((a, b) => notability(b) - notability(a))[0];
    s.legacy = best;
    s.flags.push("legacy_legend");
    if (best.trial) s.flags.push("legacy_notes");
    if (best.org && best.org.size >= 2) s.flags.push("legacy_org");
  });

  /* Causes are written to the dead in the second person, so the legend uses
     its own words for how they ended. */
  const ENDED = Lexicon.apply({ nightmare: "went into {{a trial}} and never came out", gate: "died at {{a rift}}",
    dream_realm: "died in the {{farside}}", hollow: "came back as {{a husk}}", lost: "was {{stranded}} in the {{farside}}",
    murdered: "was murdered by another {{r1}}", war: "was killed in the war of the {{houses}}",
    chain: "died in the {{disaster}}", age: "died of old age, which almost nobody does",
    wounds: "died of their wounds", woven: "became light",
    beyond: "stepped over the edge of the {{farside}}", laid_down: "stopped one day, and walked away" });

  /* Nothing killed these. */
  const UNKILLED = ["age", "laid_down", "woven", "beyond"];
  const article = w => /^[AEIOU]/.test(w) ? "an" : "a";
  const pastName = e => e.name ? `${e.name}, ${e.byname ? `called ${e.byname}` : `the ${rankCommon(e.rank)} remembered as ${e.epithet ?? "nobody in particular"}`}` : e.epithet ? `the ${rankCommon(e.rank)} remembered as ${e.epithet}` : `${article(rankCommon(e.rank))} ${rankCommon(e.rank)}`;

  /* Past lives happened in this world, so the firsts that the texts count have
     to include them: three Archons before the player, and nobody back from a
     Fifth Ordeal. A past life that climbed that far changes both numbers for
     every life after it. The exact phrases below are matched in event texts. */
  const ORD = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
  const ordinal = n => ORD[n] ?? `${n}th`;
  const COUNT = ["no one", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const count = n => COUNT[n] ?? String(n);
  function firsts(str) {
    if (!str) return str;
    const hall = read();
    const sovereigns = hall.filter(e => e.rank >= 4).length;
    const spirits = hall.filter(e => e.rank >= 5).length;
    if (sovereigns) str = str.replace(/There have been three\. You are the fourth\./g,
      `There have been ${count(3 + sovereigns)}. You are the ${ordinal(4 + sovereigns)}.`);
    if (spirits) str = str
      .replace(/Nobody has ever come back from (it|a Fifth \w+|the Fifth \w+)\.( Now one has\.)?/g,
        (m, what, now) => `Only ${count(spirits)} ${spirits === 1 ? "person has" : "people have"} ever come back from ${what}.${now ? " Now one more has." : ""}`)
      .replace(/the second person ever to manage it/g, `the ${ordinal(2 + spirits)} person ever to manage it`);
    return str;
  }
  Hooks.on("text", str => firsts(str));

  Hooks.on("text", (str, s) => !str || !s?.legacy ? str : str
    .replace(/\{pastHeard\}/g, s.bornTo?.founder?.name && s.bornTo.founder.name === s.legacy.name
      ? "You've known the story since before you could read, because you were born in their house" : "You first heard the story when you were nine")
    .replace(/\{pastLesson\}/g, UNKILLED.includes(s.legacy.kind)
      ? "Nothing ever managed to kill them. They lived {pastAge} years, and nobody in the bar ever talks about how. You think you know. They checked their straps every morning, and they went home when they were tired. You decide to do the same."
      : "You go over the end again and again. They were {pastARank}, and they still went on when they should have turned back. You won't make that mistake. You'll make a different one.")
    .replace(/\{past\}/g, pastName(s.legacy))
    .replace(/\{pastARank\}/g, () => { const r = rankCommon(s.legacy.rank); return `${/^[AEIOU]/.test(r) ? "an" : "a"} ${r}`; })
    .replace(/\{pastRank\}/g, rankCommon(s.legacy.rank))
    .replace(/\{pastAge\}/g, String(s.legacy.age))
    .replace(/\{pastOrigin\}/g, inSentence(originName(s.legacy.origin)))
    .replace(/\{pastAspect\}/g, s.legacy.aspect ?? "something nobody remembers")
    .replace(/\{pastCause\}/g, ENDED[s.legacy.kind] ?? "died")
    .replace(/\{pastTrial\}/g, s.legacy.trial?.name ?? Lexicon.text("{{a trial}}"))
    .replace(/\{pastOrg\}/g, s.legacy.org?.name ?? "their company"));

  /* Titles and labels are not run through the text hook by the UI. */
  Hooks.on("draw", (s, ev) => {
    if (!s.legacy || !ev.id.startsWith("hall_")) return;
    ev._title = ev._title ?? ev.title;
    ev.title = Hooks.reduce("text", ev._title, s);
    for (const c of ev.choices) { c._label = c._label ?? c.label; c.label = Hooks.reduce("text", c._label, s); }
  });

  /* fx.legacyNotes: you read them, and they help inside that Ordeal. */
  Hooks.on("effects", (s, fx) => { if (fx.legacyNotes && s.legacy?.trial) s.legacyNotes = s.legacy.trial.id; });

  Hooks.on("checkMods", s =>
    s.legacyNotes && s.currentTrial?.id === s.legacyNotes ? { label: "You read the notes they left", value: 3 } : null);

  /* Winning the Ordeal that killed the one before you. */
  Hooks.on("choose", s => {
    if (s.legacyNotes && (s.trials ?? []).some(t => t.id === s.legacyNotes) && !s.flags.includes("finished_their_work"))
      s.flags.push("finished_their_work");
  });

  /* ---------- UI ---------- */
  let home = null;
  const esc = v => String(v ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  function render() {
    if (!home) return;
    const list = read();
    if (!list.length) { home.innerHTML = ""; return; }
    const deepest = Math.max(...list.map(e => e.rank));
    const rows = list.slice(0, 8).map(e => `
      <li><b>${esc(RANKS[e.rank].name)}</b>
        <span>${e.name ? `<strong>${esc(e.name)}</strong>${e.byname ? `, ${esc(e.byname)}` : ""}. ` : ""}${esc(e.epithet && e.epithet !== e.byname ? `Remembered as ${e.epithet}. ` : "")}${esc(originName(e.origin))}, ${e.age} years${e.aspect ? `, ${esc(e.aspect)}` : ""}.
        <i>${esc(e.cause)}</i></span></li>`).join("");
    home.innerHTML = `<section class="hall">
      <h3 class="section-title">Hall of Past Lives</h3>
      <p class="hall-sum">${list.length} ${list.length === 1 ? "life" : "lives"} remembered · highest rank: ${esc(RANKS[deepest].name)}.
        The next one will grow up hearing stories about the best of the last ten.</p>
      <ol class="hall-list">${rows}</ol>
      <button class="btn btn-ghost" type="button" id="hall-clear">Forget them all</button>
    </section>`;
    home.querySelector("#hall-clear").onclick = () => {
      if (!confirm("Forget every past life? The next one will grow up hearing about none of them.")) return;
      write([]);
      try { localStorage.removeItem(KEY); } catch {}
      render();
    };
  }

  Hooks.on("home", container => {
    home = document.createElement("div");
    container.appendChild(home);
    render();
    if (document.getElementById("hall-style")) return;
    const st = document.createElement("style");
    st.id = "hall-style";
    st.textContent = `
      .hall{margin-top:34px;text-align:left}
      .hall h3{margin:0 0 8px}
      .hall-sum{font-size:16px;color:var(--ink-dim,var(--ink-faint));margin:0 0 10px;font-style:italic}
      .hall-list{list-style:none;margin:0 0 12px;padding:0}
      .hall-list li{display:flex;gap:12px;padding:9px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.4;color:var(--ink-body,var(--ink))}
      .hall-list b{flex:0 0 6.5em;font:400 16px/1.4 var(--f-sc,serif);letter-spacing:1px;color:var(--accent)}
      .hall-list span{flex:1;min-width:0}
      .hall-list i{display:block;color:var(--ink-dim,var(--ink-faint))}`;
    document.head.appendChild(st);
  });

  Hooks.on("sheet", S => S.legacy
    ? `<div class="sheet-section">Who came before</div><div class="sheet-line"><span>${esc(rankCommon(S.legacy.rank))}</span><span>${esc(originName(S.legacy.origin))}, ${S.legacy.age} years. ${esc(S.legacy.cause)}${S.legacyNotes ? " · you carry their notes" : ""}</span></div>`
    : null);

  /* A death taken back (js/modules/anchor.js) never happened here. */
  const forget = id => { write(read().filter(e => e.id !== id)); render(); };
  globalThis.LegacyHall = { read, forget, setHall: list => { override = list; }, notability };

  Pack.add({
    id: "legacy",
    achievements: {
      finished_their_work: { name: "Finished Their Work", desc: "You won the {{trial}} that killed the one before you, with their notes in your pocket." },
      kept_their_name: { name: "The Old Coat Hook", desc: "You joined a company that one of your past lives had founded." },
    },
    events: [
{
  id: "hall_legend", weight: 30, once: true, days: 10,
  requires: { chapter: ["awakened", "ascended"], flags: { all: ["legacy_legend"] } },
  title: "A Story You Grew Up On",
  text: "Everybody in this city knows about {past}. {pastHeard}. Raised in {pastOrigin}, with the {{gift}} of {pastAspect}. Lived {pastAge} years. Then: {pastCause}.\n\nAt the next table, an old {{r2}} is telling it to two {{r0s}}. He's getting it wrong.",
  choices: [
    { label: "Correct him.", hint: "Perception",
      check: { stat: "perception", dc: 10, dcScale: 2 },
      success: { text: "You tell it properly, with the embarrassing parts left in. The two {{r0s}} forget to eat. In a few months, some of this might keep them alive.", effects: { stats: { perception: 1, renown: 2 } } },
      failure: { text: "Halfway through, you realise that you don't know if your version is true either. The old man buys you a drink.", effects: { stats: { willpower: 1 } } } },
    { label: "Think about how it ended.", hint: "Cunning",
      effects: { stats: { cunning: 1, vitality: 1 } },
      text: "{pastLesson}" },
    { label: "It's only a story. Finish your drink.", effects: { stats: { willpower: 1 } },
      text: "You pay and go home. You've got your own life to get on with." },
  ],
},
{
  id: "hall_notes", weight: 24, once: true, days: 20,
  requires: { chapter: ["awakened", "ascended", "transcendent"], flags: { all: ["legacy_notes"] } },
  title: "A Bundle Of Notes",
  text: "The woman at the archive hands you a bundle tied up with wire. \"Nobody's asked for these in years,\" she says.\n\nThey're the notes that {past} made before going into {pastTrial}: what might be in there, who else was going, what they planned to try. The last page is blank. They never came back to fill it in.",
  choices: [
    { label: "Read all of it, twice.", hint: "These notes will help you if you ever end up in the same {{trial}}.",
      effects: { stats: { perception: 1 }, legacyNotes: true },
      text: "You read until they turn off the lights, and copy out the useful pages. If you're ever sent to {pastTrial}, you'll know what they knew. You'll also know what killed them." },
    { label: "Write something on the last page, and give them back.", effects: { stats: { willpower: 2, renown: 1 } },
      text: "\"Somebody read this,\" you write. You tie the wire up again for whoever comes next." },
  ],
},
{
  id: "hall_org", weight: 20, once: true, days: 30,
  requires: { chapter: ["awakened", "ascended", "transcendent"], flags: { all: ["legacy_org"], none: ["has_org"] } },
  title: "{pastOrg}",
  text: "There's an old flag hanging in a hall across town. It belongs to {pastOrg}. {past} started it a long time ago, and it's still going.\n\nThe captain has heard about you. Would you like to join?",
  choices: [
    { label: "Join them.", effects: { stats: { vitality: 1, renown: 2 }, flags: { add: ["kept_their_name"] } },
      text: "They give you the founder's old coat hook. You're surprised by how much that means to you." },
    { label: "Ask to read the founder's papers first.", hint: "Cunning",
      check: { stat: "cunning", dc: 11, dcScale: 2 },
      success: { text: "Shopping lists, orders, letters of apology to families. In one evening you learn more about leading people than you did in a year at school.", effects: { stats: { cunning: 2, willpower: 1 } } },
      failure: { text: "The captain shuts the cupboard. \"Members only.\" Fair enough.", effects: { stats: { renown: -1 } } } },
    { label: "Thank her, and say no.", effects: { stats: { willpower: 1 } },
      text: "She shakes your hand. \"Come by for the soup anyway,\" she says. \"Thursdays.\"" },
  ],
},
    ],
  });
})();
