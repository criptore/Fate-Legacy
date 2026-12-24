/* =============================================================
   MODULE — LOCKS
   A greyed-out choice says what would have opened it. Nothing is
   written by hand: the module looks for the choices that leave the
   flag it asks for, and quotes the plainest one. A new pack's locked
   choices explain themselves without any extra work.
   ============================================================= */
(() => {
  let keys = null;    // flag -> [{ label, how, id }], the plainest first
  /* A choice that not everybody is shown is no explanation: the ones that an
     Anchor, a Gift, a Price or an earlier choice opens are left out. */
  const open = c => !c.memory && !c.requires;
  const HOW = ["had chosen to", "had managed to", "had tried, and failed, to"];
  function findKeys() {
    keys = {};
    /* A flag can be reached from several places. One you simply choose is the
       plainest way to say it; a failed roll is the last resort, and says so.
       Only the scenes of this life count (see flagNote). */
    const put = (fx, c, how, id) => { for (const f of fx?.flags?.add ?? []) (keys[f] ??= []).push({ label: c.label, how, id }); };
    for (const ev of EVENTS) for (const c of (ev.choices ?? []).filter(open)) {
      put(c.effects, c, HOW[0], ev.id); put(c.success?.effects, c, HOW[1], ev.id); put(c.failure?.effects, c, HOW[2], ev.id);
    }
    for (const list of Object.values(keys)) list.sort((a, b) => HOW.indexOf(a.how) - HOW.indexOf(b.how));
  }
  /* A lock is only worth showing if its key was on the table. When none of
     the scenes that leave the flag came up in this life, the choice is not
     greyed out, it is not there. */
  let sources = null;
  function findSources() {
    sources = {};
    for (const ev of EVENTS) for (const c of (ev.choices ?? []).filter(open)) for (const fx of [c.effects, c.success?.effects, c.failure?.effects])
      for (const f of fx?.flags?.add ?? []) (sources[f] ??= new Set()).add(ev.id);
  }
  Hooks.on("hideChoice", (s, c) => {
    const r = c.requires?.flags;
    if (!r) return false;
    if (!sources) findSources();
    const has = f => s.flags.includes(f), offered = f => has(f) || [...(sources[f] ?? [])].some(id => s.seen[id]);
    return !!r.all?.some(f => !offered(f)) || !!r.any && !r.any.some(offered);
  });
  const bare = t => t.replace(/[.…]+$/, "");
  function flagNote(s, flag) {
    if (flag === "clan" || flag === "sworn_house") return Lexicon.text("Only for someone {{a house}} raised");
    const k = keys[flag]?.find(k => s.seen[k.id]);
    return k ? `Only if you ${k.how}: “${bare(k.label)}”` : null;
  }
  Hooks.on("lockNote", (s, c) => {
    if (!keys) findKeys();
    const r = c.requires ?? {}, has = f => s.flags.includes(f);
    const notes = [];
    for (const [id, x] of Object.entries(r.stats ?? {})) if (x.min != null && s.stats[id] < x.min)
      notes.push(`Needs ${Engine.statDef(id).name} ${x.min}. You have ${Math.floor(s.stats[id])}`);
    if (r.fragments?.min != null && s.fragments < r.fragments.min) notes.push(Lexicon.text(`Needs ${r.fragments.min} {{cinders}}. You have ${s.fragments}`));
    const missing = (r.flags?.all ?? []).find(f => !has(f)) ?? (r.flags?.any && !r.flags.any.some(has) ? r.flags.any[0] : null);
    if (missing) notes.push(flagNote(s, missing));
    return notes.filter(Boolean)[0] ?? null;
  });
})();
