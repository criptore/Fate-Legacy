/* =============================================================
   MODULE — PUTTING A LIFE DOWN
   Two ways to stop that are not dying.

   - Abandon. A life put down from the menu used to vanish: ten
     thousand years, and then the title screen. It ends properly
     now, with its end page, its card and its place in the Hall.
   - Enough. Past the Fifth Ordeal there is little left to climb
     and no old age close enough to matter, so three scenes in, you
     are asked whether this is where the story stops. There are
     several ways to be asked (WAYS), and the next long life gets
     another one. The Years Between go on asking after that.

   Both end with causeKind "laid_down".
   See docs/content/farewell.md.
   ============================================================= */
(() => {
  const FAR = ["sacred", "divine"];

  /* id -> what the life story says. The ending of each is in endings.js. */
  const WAYS = {
    fw_enough: "Left everything behind at {age}, and took a job looking after a village's clocks.",
    fw_ferry: "Bought a rowing boat at {age}, and went to work on a river.",
    fw_funeral: "Was buried at {age}, in front of four hundred thousand people, and stood at the back.",
  };
  const KEY = "fatelegacy.farewells";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } };
  /* The one this player has gone longest without. */
  function pickWay(s) {
    const all = Object.keys(WAYS), seen = s.seed == null ? read() : [], left = all.filter(id => !seen.includes(id));
    const id = left.length ? left[Math.floor(Rng.next() * left.length)] : seen[0];
    if (s.seed == null) try { localStorage.setItem(KEY, JSON.stringify([...seen.filter(x => x !== id), id])); } catch {}
    return id;
  }

  function layDown(s, way) {
    if (s.dead) return;
    if (WAYS[way]) s.farewell = way;
    Engine.applyEffects(s, { death: { kind: "laid_down", text: WAYS[way] ? WAYS[way].replace("{age}", Engine.years(s).toLocaleString("en-US"))
      : s.currentTrial
      ? `Gave up in the middle of ${s.currentTrial.name}, at ${Engine.years(s).toLocaleString("en-US")}, and was never seen again.`
      : `Left everything behind at ${Engine.years(s).toLocaleString("en-US")}, moved away, and never came back.` } });
  }

  Hooks.on("effects", (s, fx) => {
    if (FAR.includes(fx.chapter) && !Object.keys(WAYS).some(id => s.seen[id] || s.queue?.some(q => q.id === id)))
      (s.queue ??= []).push({ id: pickWay(s), at: s.eventCount + 3 });
  });
  Hooks.on("hideChoice", (s, c) => !!c.effects?.layDown && !FAR.includes(s.chapter));
  Hooks.on("effects", (s, fx) => { if (fx.layDown) layDown(s, fx.layDown); });

  Pack.add({ id: "farewell",
    events: [
{
  id: "fw_enough", scripted: true, ambient: true, always: true, once: true, days: 100,
  requires: { chapter: FAR },
  title: "Enough",
  text: "You're on a hill, mending a farm gate. The farmer, Mrs Odell, has no idea who you are. It takes you all afternoon. When you hang the gate it swings shut by itself, with a click, and you open it and let it close a few more times.\n\nThe village at the bottom of the hill needs someone to look after its clocks. Mrs Odell says the job comes with a room.\n\nYou could go back to your own life, and live for as long as there's a world. Or you could stop here, and take the job.",
  choices: [
    { label: "Take the job, and stay in the village. This ends your story.", effects: { layDown: "fw_enough" },
      text: "You tell them your name at the village hall, and nobody has heard of it. You're so happy about that you have to sit down. The church clock is four minutes slow. You start with that one." },
    { label: "Go back to your own life. You're not finished.", effects: { stats: { willpower: 2 } },
      text: "Mrs Odell pays you with six eggs. You carry them all the way home in your two hands and you don't break one." },
  ],
},
{
  id: "fw_ferry", scripted: true, ambient: true, always: true, once: true, days: 100,
  requires: { chapter: FAR },
  title: "One Owner, Goodwill Included",
  text: "There's a card in the window of a harbour office. ROWING BOAT, it says, ONE OWNER, GOODWILL INCLUDED. The owner's called Matthias Orne. He's eighty-one, and he has rowed people across the same river since he was nine.\n\nHe lets you try. You could throw the boat over the river if you wanted to. He makes you do it again, slower. \"They don't pay to get there,\" says Matthias Orne. \"There's a bridge. They pay so that they can look at the water.\"\n\nHe's going to live with his sister before the winter. He needs somebody by Friday.",
  choices: [
    { label: "Buy the boat, and stay on the river. This ends your story.", effects: { layDown: "fw_ferry" },
      text: "You give him everything in your pockets. It's far too much. He counts it, and gives you change.\n\nYour first passenger's a boy with a bicycle. \"Are you new?\" he says. You tell him that you are." },
    { label: "Tell him that you can't. There's something you still want to see.", effects: { stats: { perception: 2 } },
      text: "\"Suit yourself,\" says Matthias Orne. He rows you back over, and he charges you for it.\n\nYou go past again in the spring. The boat's upside down on the bank, and there are ducks living under it." },
  ],
},
{
  id: "fw_funeral", scripted: true, ambient: true, always: true, once: true, days: 100,
  requires: { chapter: FAR },
  title: "They're Burying You On Saturday",
  text: "A letter has gone to the wrong place, and the whole world thinks that you're dead. You read about it in a café in a town called Low Harrow. Nobody in there has looked at you twice.\n\nThey're expecting four hundred thousand people. They've found a sword that they think was yours. The woman behind the counter has been crying. Her name's Nella Brandt. She never met you, she says, but you closed the one behind her gran's house, and she's taken the Saturday off.\n\nYou could ring somebody up. Or you could finish your lunch.",
  choices: [
    { label: "Let them bury you. This ends your story.", effects: { layDown: "fw_funeral" },
      text: "You go. You stand right at the back in a borrowed hat. The speeches are much too long, and most of it never happened.\n\nHalfway through, an old {{r1}} turns round to see how big the crowd is, and she sees you. She worked with you for nine years. She looks at you for a moment. Then she turns back to the front, and she starts to clap." },
    { label: "Walk in during the speeches.", effects: { stats: { renown: 4, willpower: 1 } },
      text: "You've never heard so many people stop talking. Then somebody screams, and after that they all want to touch your coat. It takes three hours to get you out.\n\nThere's a letter from Nella Brandt on the Tuesday. She's very glad, she says. She'd like to know who she should see about her Saturday." },
  ],
},
    ],
    patch() {
      Pack.byId("quiet_years")?.choices.push({ label: "Retire. This ends your story.", effects: { layDown: "retired" },
        text: "You buy a small house by a lake, with bad plumbing and a good view. You tell everyone at work that you're not coming back. It takes them a week to believe you. By then you've fixed the plumbing." });
    },
  });
  globalThis.Farewell = { layDown,
    another: s => FAR.includes(s.chapter) ? Object.keys(WAYS).find(id => !s.seen[id]) ?? null : null };
})();
