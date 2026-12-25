/* =============================================================
   MODULE — AGE
   Living long used to cost nothing until the last day. Now the
   body and the mind part ways as a lifespan runs out: strength
   goes, judgement stays. Climbing a rank gives you a new span, so
   it makes you young again. That is the reason to risk it.

     part of the span used   Vitality   Willpower   Perception, Cunning
     under 60%                  0           0             0
     60%                       −1           0            +1
     80%                       −2          −1            +1
     92%                       −4          −2            +1
   See docs/content/ageing.md.
   ============================================================= */
(() => {
  const STAGES = [
    { from: 0.92, name: "Old",       vitality: -4, willpower: -2, perception: 1, cunning: 1, line: "You are old now. The body asks permission for everything." },
    { from: 0.80, name: "Ageing",    vitality: -2, willpower: -1, perception: 1, cunning: 1, line: "Your hands are slower than your thoughts. A new rank would give you the years back." },
    { from: 0.60, name: "Past your prime", vitality: -1, perception: 1, cunning: 1, line: "You are past your prime. You see more than you used to, and you hit less hard." },
  ];
  const stage = s => {
    if (s.rank < 1) return null;
    const used = 1 - Engine.lifeRemaining(s);
    return STAGES.find(x => used >= x.from) ?? null;
  };

  /* A personal trial measures you as you are, so age counts there too. */
  Hooks.on("checkMods", (s, c) => {
    const st = stage(s), v = st?.[c.check?.stat];
    return v ? { label: v > 0 ? "You have done this for years" : "You are getting old", value: v } : null;
  });

  Hooks.on("choose", (s, ev, c, out) => {
    if (s.dead) return;
    const now = stage(s), key = now ? `${s.rank}:${now.name}` : null;
    if (key && key !== s.ageStage) out.notes.push(now.line);
    s.ageStage = key;
  });

  Hooks.on("sheet", S => {
    const st = stage(S);
    if (!st) return null;
    const list = ["vitality", "willpower", "perception", "cunning"].filter(k => st[k])
      .map(k => `${Engine.statDef(k).name} ${st[k] > 0 ? "+" : "−"}${Math.abs(st[k])}`).join(", ");
    return `<div class="sheet-section">Age</div><div class="sheet-line"><span>${st.name}</span><span>${list} on rolls. A new rank makes you young again.</span></div>`;
  });
  globalThis.Ageing = { stage };
})();
