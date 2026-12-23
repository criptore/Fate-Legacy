/* =============================================================
   FATE LEGACY — HOOKS AND CONTENT PACKS
   Loaded first. Two small registries that let a scenario or a
   feature live in its own file instead of inside data.js,
   engine.js and ui.js, so that separate pull requests never edit
   the same lines.

   - Pack.add({...})  : content (events, Ordeals, regions,
                        Relics, Thralls, achievements, origins).
   - Hooks.on(name,f) : behaviour. engine.js and ui.js call the
                        named hooks below at fixed points.

   Engine hooks (no DOM):
     newRun(s)                      after a life is created
     draw(s, ev)                    after an event is mounted
     effects(s, fx, deltas)         inside applyEffects, for custom keys
     choose(s, ev, choice, out)     after a choice resolves
     checkMods(s, choice) -> [{label, value}]   added to a check's roll;
                                    must be pure: also asked for the odds
     rollRules(s, choice, peek) -> [rule]   richer than checkMods, see
                                    "roll rules" in engine.js. With peek
                                    true, answer without spending anything.
     branchFx(fx, s, {ok, c, ev}) -> fx   the effects about to be applied
     weight(w, s, ev) -> w          an ambient event's chance of being drawn
     wornOut(s) -> event id         what to show when a chapter has nothing new
     bar(dc, s, choice, have) -> dc what a roll must reach; `have` is the
                                    attribute and weapon it starts from
     freshEvents(list, s) -> list   the new scenes that may be drawn now
     stale(s, ev) -> bool           read too recently to be dealt at all
     bledOut(text, s, ev, c)        what is told when a miss was survived and its
                                    wounds were not
     least(n, s, c) -> n            the least the die itself has to show
     lifespan(years, s) -> years    how long this rank lives
     echoGoodbye(text, s, id, sent) how a Thrall goes
     echoLost(s, id)                it is gone
     skipStep(s, ev) -> string      a one-button step this player knows: told
                                    in this line instead of dealt
     freshTexts(list, s, ev) -> list   which texts of an event may be shown
     lockNote(s, choice) -> string  why a greyed-out choice is closed
     hideChoice(s, choice) -> bool  this choice does not exist for this life
     pickTrial(list, s, tier) -> list   the Ordeals (or Black Noon regions)
                                    this life may be sent to
     heal(days, s) -> days          how much a stretch of time heals
     restTime(n, s, id) -> n        how long a Relic or Thrall rests
     abilityBonus(n, s, choice) -> n, abilityLocked(s) -> why,
     abilityUsed(s, tier)           Gift Powers (aspect-abilities.js)
     death(s)                       once, when the life ends
     text(str, s) -> str            every event and outcome text
     page(str, s, ev) -> str        a scene's own text, before `text`
     proxyText(s, proxy, out) -> str   the outcome when a Thrall went instead
     measured(s, choice) -> bool    this roll is measured against the player,
     bar(dc, s, choice, have) -> dc     and this is where it may move
   UI hooks (browser only):
     choiceBar(S, ev) -> Element[]  above the choices. Dispatch the window
                                    event "fatelegacy:armed" after arming
                                    something, and the cards redraw.
     cardNote(S, choice) -> str     a line on that choice's card, or
                                    { detail: str }, shown only once the
                                    player asks what counts
     afterwards(S) -> str           what became of somebody in this life
                                    (afterwards.js)
     seesOdds(S) -> bool            always show the odds to this character
     create() -> Element[]          the new-life screen, above Begin
     originPicked(origin)           an Origin card was picked there
     birth(opts, originId) -> opts  what Engine.newRun gets: name, points...
     lastChance(S) -> {title, text, choices:[{label, note, run}]}   asked
                                    before the end screen; run() returns the
                                    state to go on with, or nothing
     endExtraTop(S) -> Element[]    above the end screen's record
     sheet(S) -> html[]             appended to the Status page
     endTiles(S) -> [k, v, wide][]  extra end-screen tiles
     endExtra(S) -> Element[]       below the end-screen tiles
     endTitle(title, S) -> title    the end screen's headline (e.g. for a new
                                    death kind added by a pack)
     home(container)                the home screen, on boot
   ============================================================= */
const Hooks = (() => {
  const map = {};
  return {
    on(name, fn) { (map[name] ??= []).push(fn); },
    emit(name, ...args) { for (const f of map[name] ?? []) f(...args); },
    collect(name, ...args) {
      const out = [];
      for (const f of map[name] ?? []) {
        const r = f(...args);
        if (r == null) continue;
        if (Array.isArray(r)) out.push(...r); else out.push(r);
      }
      return out;
    },
    reduce(name, value, ...args) {
      for (const f of map[name] ?? []) value = f(value, ...args);
      return value;
    },
  };
})();

/* Every random draw goes through here, so that a life can be replayed from a
   seed (the daily life). Unseeded, it is Math.random. */
const Rng = (() => {
  let state = null;
  function next() {
    if (state === null) return Math.random();
    state = (state + 0x6D2B79F5) | 0;               // mulberry32
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function hash(str) {                              // FNV-1a
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h | 0;
  }
  /* Runs f with the generator set from `key`; no key, no seeding. */
  function using(key, f) {
    if (key == null) return f();
    const before = state;
    state = hash(String(key));
    try { return f(); } finally { state = before; }
  }
  return { next, using, pick: a => a[Math.floor(next() * a.length)] };
})();

const Pack = (() => {
  const loaded = [];
  /* Patches run after every pack has been added, in load order, so a pack
     can rewire an event that lives in data.js or in another pack. */
  const patches = [];
  function add(p) {
    loaded.push(p.id);
    for (const e of p.events ?? []) EVENTS.push(e);
    for (const [tier, list] of Object.entries(p.nightmares ?? {}))
      (NIGHTMARES[tier] ??= []).push(...list);
    for (const r of p.solstice ?? []) SOLSTICE.push(r);
    Object.assign(MEMORIES, p.memories ?? {});
    Object.assign(ECHOES, p.echoes ?? {});
    Object.assign(ACHIEVEMENTS, p.achievements ?? {});
    for (const o of p.origins ?? []) ORIGINS.push(o);
    if (p.patch) { if (done) p.patch(); else patches.push(p.patch); }
    if (done) fill([p.events, p.nightmares, p.solstice, p.memories, p.echoes, p.achievements, p.origins]);
  }
  /* The world's names, written as {{tokens}} in every text, are filled in
     here once everything is loaded (js/lexicon.js). */
  const fill = catalogues => Lexicon.apply(catalogues);
  /* engine.js calls this once, after every content pack has run. A module
     loaded after the engine gets its patch applied straight away. */
  let done = false;
  function finish() {
    done = true;
    while (patches.length) patches.shift()();
    fill([EVENTS, NIGHTMARES, SOLSTICE, MEMORIES, ECHOES, ACHIEVEMENTS, ORIGINS, ASPECTS, FLAWS,
      LINEAGES, RANKS, STATS, CLASSES, ASPECT_RANKS]);
  }
  const byId = id => EVENTS.find(e => e.id === id);
  return { add, finish, loaded, byId };
})();
