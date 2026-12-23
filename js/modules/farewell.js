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
      ? `Sat down in the middle of ${s.currentTrial.name}, at ${Engine.years(s).toLocaleString("en-US")}, and did not get up again.`
      : `Put it all down at ${Engine.years(s).toLocaleString("en-US")}, and walked out of the story.` } });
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
  id: "fw_enough", scripted: true, ambient: true, once: true, days: 100,
  requires: { chapter: FAR },
  title: "Enough",
  text: "You are mending a gate, an ordinary one, on a hill, for a farmer who has no idea who you are. It takes you all afternoon. When you hang it, it swings shut by itself, with a click.\n\nYou stand there and open it and let it close a few more times.\n\nIt comes to you that nobody is going to ask you for anything else. You could go on for as long as there is a world. You could also just not go back up.",
  choices: [
    { label: "Leave the tools against the wall, and go down to the village. This is the end of the story.", effects: { layDown: true },
      text: "They need someone to look after the clocks. You tell them your name and it means nothing to them, and you have to sit down for a moment, because of how good that is." },
    { label: "Go back up. I am not finished.", effects: { stats: { willpower: 2 } },
      text: "The farmer gives you six eggs. You carry them all the way back in your two hands, past everything that is afraid of you." },
  ],
},
    ],
    patch() {
      Pack.byId("quiet_years")?.choices.push({ label: "Nothing more. Let it end here.", effects: { layDown: true },
        text: "You put your things in order. It takes less time than you thought. Then you go for a walk, and you let the walk decide how long it is." });
    },
  });
  globalThis.Farewell = { layDown };
})();
