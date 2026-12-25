/* =============================================================
   MODULE — THE FIRST ONE IS A WARNING
   Outside Ordeals, the first miss that should kill you does not.
   It takes half the Vitality you have left, you are told that the
   next one will be the end, and every deadly card says so from then
   on. A new rank gives you a new body and wipes the slate.

   It never stops wounds that run you out of Vitality, a roll whose
   failure is death by itself, or anything inside an Ordeal. With
   a Thrall beside you in a fight, the Thrall still steps in first.
   State: s.closeCall = the text of the first one, until the next rank
   See docs/content/close-call.md.
   ============================================================= */
(() => {
  /* The very first Ordeal of somebody who has never played counts as outside,
     up to its last roll: dying on the third card of the game taught nothing. The life of the day
     counts too: it is one of the first buttons a new player sees. */
  const learning = s => s.firstLife && s.currentTrial?.tier === "first" && !Groundwork.isLast(Engine.eventById(s.current));
  Hooks.on("newRun", s => { s.firstLife = !(globalThis.LegacyHall?.read() ?? []).length; });
  const open = (s, c) => !s.closeCall && (!s.currentTrial || learning(s)) && c.check?.fatal != null
    && !(Engine.isCombat(c) && (s.echoes?.length ?? 0) > 0);

  Hooks.on("rollRules", (s, c) => open(s, c) ? {
    survive: true, warning: true,
    surviveText: "That should have killed you. You're alive, but only just. Next time you won't be so lucky.",
    spent(s2, out) {
      if (!out.wouldKill || !out.survivedBy?.warning || s2.dead) return;
      const lost = Math.floor(s2.stats.vitality / 2);
      s2.closeCall = Engine.eventById(s2.current)?.title ?? "once";
      if (lost) { s2.stats.vitality -= lost; out.deltas.push({ id: "vitality", d: -lost }); }
      (s2.chronicle ??= []).push({ y: Engine.years(s2), t: `Nearly died: "${s2.closeCall}".` });
    } } : null);
  Hooks.on("effects", (s, fx) => { if (fx.rank) delete s.closeCall; });

  Hooks.on("sheet", s => s.closeCall
    ? `<div class="sheet-line"><span>Close call</span><span>You've nearly died once. Until you reach a new rank, the next deadly miss will kill you.</span></div>` : null);
})();
