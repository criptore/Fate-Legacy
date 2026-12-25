/* =============================================================
   MODULE — PUTTING A LIFE DOWN
   Two ways to stop that are not dying.

   - Abandon. A life put down from the menu used to vanish: ten
     thousand years, and then the title screen. It ends properly
     now, with its end page, its card and its place in the Hall.
   - Enough. Past the Fifth Nightmare there is little left to climb
     and no old age close enough to matter, so three scenes in, you
     are asked whether this is where the story stops. The Years
     Between go on asking after that.

   Both end with causeKind "laid_down".
   See docs/content/farewell.md.
   ============================================================= */
(() => {
  const FAR = ["sacred", "divine"];

  function layDown(s) {
    if (s.dead) return;
    Engine.applyEffects(s, { death: { kind: "laid_down", text: s.currentTrial
      ? `Gave up in the middle of ${s.currentTrial.name}, at ${Engine.years(s).toLocaleString("en-US")}, and was never seen again.`
      : `Left everything behind at ${Engine.years(s).toLocaleString("en-US")}, moved away, and never came back.` } });
  }

  Hooks.on("effects", (s, fx) => {
    if (FAR.includes(fx.chapter) && !s.seen.fw_enough && !s.queue?.some(q => q.id === "fw_enough"))
      (s.queue ??= []).push({ id: "fw_enough", at: s.eventCount + 3 });
  });
  Hooks.on("hideChoice", (s, c) => !!c.effects?.layDown && !FAR.includes(s.chapter));
  Hooks.on("effects", (s, fx) => { if (fx.layDown) layDown(s); });

  Pack.add({ id: "farewell",
    events: [
{
  id: "fw_enough", scripted: true, ambient: true, always: true, once: true, days: 100,
  requires: { chapter: FAR },
  title: "Enough",
  text: "You're on a hill, mending a farm gate. The farmer, Mrs Odell, has no idea who you are. It takes you all afternoon. When you hang the gate it swings shut by itself, with a click, and you open it and let it close a few more times.\n\nThe village at the bottom of the hill needs someone to look after its clocks. Mrs Odell says the job comes with a room.\n\nYou could go back to your own life, and live for as long as there's a world. Or you could stop here, and take the job.",
  choices: [
    { label: "Take the job, and stay in the village. This ends your story.", effects: { layDown: true },
      text: "You tell them your name at the village hall, and nobody has heard of it. You're so happy about that you have to sit down. The church clock is four minutes slow. You start with that one." },
    { label: "Go back to your own life. You're not finished.", effects: { stats: { willpower: 2 } },
      text: "Mrs Odell pays you with six eggs. You carry them all the way home in your two hands and you don't break one." },
  ],
},
    ],
    patch() {
      Pack.byId("quiet_years")?.choices.push({ label: "Retire. This ends your story.", effects: { layDown: true },
        text: "You buy a small house by a lake, with bad plumbing and a good view. You tell everyone at work that you're not coming back. It takes them a week to believe you. By then you've fixed the plumbing." });
    },
  });
  globalThis.Farewell = { layDown };
})();
