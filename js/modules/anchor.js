/* =============================================================
   MODULE — THE ANCHOR
   An optional way back (issue #52: "a checkpoint at the start of a
   Ordeal"). Chosen when the life begins. Each time you enter a
   Ordeal the state is kept as it was at the threshold; if you
   die in there you are asked, once per life, whether to go back.

   Going back is not free of consequences: the chronicle and the end
   screen say it happened, and it is spent for good.
   State: s.anchorKept   the player asked for one
          s.anchor       JSON of the state at the last threshold
          s.anchorUsed   the Ordeal it was spent on
   See docs/content/anchor.md.
   ============================================================= */
(() => {
  Hooks.on("choose", (s, ev, c) => {
    if (c.effects?.conquered) delete s.anchor;
    if (!s.anchorKept || s.anchorUsed || !c.effects?.nightmare || s.dead) return;
    const { anchor, ...rest } = s;
    s.anchor = JSON.stringify(rest);
  });

  const here = s => s.anchor && !s.anchorUsed && s.dead && s.currentTrial;

  function back(s) {
    const was = JSON.parse(s.anchor);
    globalThis.LegacyHall?.forget(s.hallId);
    was.anchorUsed = s.currentTrial.name;
    (was.chronicle ??= []).push({ y: Engine.years(was), t: `Died in ${s.currentTrial.name}, and came back to its threshold. The Anchor is gone.` });
    return was;
  }

  Hooks.on("lastChance", s => here(s) ? {
    kicker: s.currentTrial.name,
    title: "The Anchor Holds",
    text: `${s.cause}\n\nThat's how you died. You remember all of it.\n\nBut you left an Anchor at the entrance, and it's still there. You can follow it back, once.`,
    choices: [
      { label: "Follow it back to the threshold.", note: "Once in a life. The record will say so.", run: () => back(s) },
      { label: "Let go. This was the end.", run: () => null },
    ],
  } : null);

  Hooks.on("sheet", s => s.anchorKept
    ? `<div class="sheet-section">Anchor</div><div class="sheet-line"><span>${s.anchorUsed ? "Spent" : "Holding"}</span><span>${s.anchorUsed ? Lexicon.text("You came back from one {{trial}} already.") : Lexicon.text("If {{a trial}} kills you, you can go back to its threshold, once.")}</span></div>` : null);
  Hooks.on("endTiles", s => s.anchorUsed ? [["Anchor", "Came back once"]] : null);
})();
