/* =============================================================
   MODULE — THE FIRST ONE IS A WARNING
   Outside Nightmares, the first miss that should kill you does not.
   It takes half the Vitality you have left, you are told that the
   next one will be the end, and every deadly card says so from then
   on. A new rank gives you a new body and wipes the slate.

   It never stops wounds that run you out of Vitality, a roll whose
   failure is death by itself, or anything inside a Nightmare. With
   an Echo beside you in a fight, the Echo still steps in first.
   State: s.closeCall = the text of the first one, until the next rank
   See docs/content/close-call.md.
   ============================================================= */
(() => {
  const open = (s, c) => !s.closeCall && !s.currentTrial && c.check?.fatal != null
    && !(Engine.isCombat(c) && (s.echoes?.length ?? 0) > 0);

  Hooks.on("rollRules", (s, c) => open(s, c) ? {
    survive: true, warning: true,
    surviveText: "That should have killed you. It took half of what you had left, and it will not miss a second time.",
    spent(s2, out) {
      if (!out.wouldKill || !out.survivedBy?.warning || s2.dead) return;
      const lost = Math.floor(s2.stats.vitality / 2);
      s2.closeCall = Engine.eventById(s2.current)?.title ?? "once";
      if (lost) { s2.stats.vitality -= lost; out.deltas.push({ id: "vitality", d: -lost }); }
      (s2.chronicle ??= []).push({ y: Engine.years(s2), t: `Should have died: "${s2.closeCall}".` });
    } } : null);
  Hooks.on("effects", (s, fx) => { if (fx.rank) delete s.closeCall; });

  Hooks.on("sheet", s => s.closeCall
    ? `<div class="sheet-line"><span>Close call</span><span>You should have died already. Until you reach a new rank, the next deadly miss is the last.</span></div>` : null);
})();
