/* =============================================================
   MODULE — LOCKS
   A greyed-out choice says what would have opened it. Nothing is
   written by hand: the module looks for the choices that leave the
   flag it asks for, and quotes the first one. A new pack's locked
   choices explain themselves without any extra work.
   ============================================================= */
(() => {
  let keys = null;    // flag -> { label, won }
  function findKeys() {
    keys = {};
    const put = (fx, c, won) => { for (const f of fx?.flags?.add ?? []) keys[f] ??= { label: c.label, won }; };
    for (const ev of EVENTS) for (const c of ev.choices ?? []) {
      put(c.effects, c, false); put(c.success?.effects, c, true); put(c.failure?.effects, c, false);
    }
  }
  const bare = t => t.replace(/[.…]+$/, "");
  function flagNote(flag) {
    if (flag === "clan" || flag === "sworn_house") return Lexicon.text("Only for someone {{a house}} raised");
    const k = keys[flag];
    return k ? `Only if you ${k.won ? "had managed to" : "had chosen to"}: “${bare(k.label)}”` : null;
  }
  Hooks.on("lockNote", (s, c) => {
    if (!keys) findKeys();
    const r = c.requires ?? {}, has = f => s.flags.includes(f);
    const notes = [];
    for (const [id, x] of Object.entries(r.stats ?? {})) if (x.min != null && s.stats[id] < x.min)
      notes.push(`Needs ${Engine.statDef(id).name} ${x.min}. You have ${Math.floor(s.stats[id])}`);
    if (r.fragments?.min != null && s.fragments < r.fragments.min) notes.push(Lexicon.text(`Needs ${r.fragments.min} {{cinders}}. You have ${s.fragments}`));
    const missing = (r.flags?.all ?? []).find(f => !has(f)) ?? (r.flags?.any && !r.flags.any.some(has) ? r.flags.any[0] : null);
    if (missing) notes.push(flagNote(missing));
    return notes.filter(Boolean)[0] ?? null;
  });
})();
