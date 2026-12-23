/* =============================================================
   MODULE — THE ANCHOR
   An optional way back (issue #52: "a checkpoint at the start of a
   Nightmare"). Chosen when the life begins. Each time you enter a
   Nightmare the state is kept as it was at the threshold; if you
   die in there you are asked, once per life, whether to go back.

   Going back is not free of consequences: the chronicle and the end
   screen say it happened, and it is spent for good.
   State: s.anchorKept   the player asked for one
          s.anchor       JSON of the state at the last threshold
          s.anchorUsed   the Nightmare it was spent on
   See docs/content/anchor.md.
   ============================================================= */
(() => {
  Hooks.on("choose", (s, ev, c) => {
    if (c.effects?.conquered) delete s.anchor;
    if (!s.anchorKept || s.anchorUsed || !c.effects?.nightmare || s.dead) return;
    const { anchor, ...rest } = s;
    s.anchor = JSON.stringify(rest);
  });

  const here = s => s.anchor && !s.anchorUsed && s.dead && s.currentTrial && s.causeKind !== "laid_down";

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
    text: `${s.cause}\n\nThat is how it ended. You remember all of it.\n\nBut something of yours is still tied to the threshold, where you left it, and the line is tight. It will take your weight once.`,
    choices: [
      { label: "Follow it back to the threshold.", note: "Once in a life. The record will say so.", run: () => back(s) },
      { label: "Let go. This was the end.", run: () => null },
    ],
  } : null);

  /* Said at every step of a Nightmare: two players died believing that they
     had one. */
  Hooks.on("choiceBar", s => {
    if (!s.currentTrial) return null;
    const line = document.createElement("p");
    line.className = "anchor-line";
    line.textContent = s.anchorUsed ? "Your Anchor is spent. If this kills you, it is over."
      : s.anchor ? "Your Anchor holds. If this kills you, you can go back to the threshold, once."
      : s.anchorKept ? "Your Anchor was not set for this one. If this kills you, it is over."
      : "No Anchor in this life. If this kills you, it is over.";
    return line;
  });

  Hooks.on("sheet", s => s.anchorKept
    ? `<div class="sheet-section">Anchor</div><div class="sheet-line"><span>${s.anchorUsed ? "Spent" : "Holding"}</span><span>${s.anchorUsed ? "You came back from one Nightmare already." : "If a Nightmare kills you, you can go back to its threshold, once."}</span></div>` : null);
  Hooks.on("endTiles", s => s.anchorUsed ? [["Anchor", "Came back once"]] : null);
})();
