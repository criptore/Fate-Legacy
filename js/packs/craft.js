/* =============================================================
   THE WORKBENCH
   Cinders used to be a number that went up. They can now be
   spent: on a Thrall made to order, on a Relic reforged so that it
   rests half as long, or fed to the Core.

   One bench per rank (Warden, Champion, Paragon), each with
   its own maker, price and Thrall.
   Effects: fragments:-n   spends them
            reforge:true   s.honed = [memory id]
   See docs/content/craft.md.
   ============================================================= */
(() => {
  Hooks.on("effects", (s, fx) => {
    if (fx.fragments) s.fragments = Math.max(0, (s.fragments ?? 0) + fx.fragments);
    if (fx.reforge) { const id = target(s); if (id) (s.honed ??= []).push(id); }
  });
  /* The best Relic you can arm and have not had reforged. */
  const RANK = Object.fromEntries(ASPECT_RANKS.map((r, i) => [r.id, i]));
  function target(s) {
    return s.memories.filter(id => Arsenal.memoryUse(id) && !s.honed?.includes(id))
      .sort((a, b) => (RANK[MEMORIES[b].rank] ?? 0) - (RANK[MEMORIES[a].rank] ?? 0))[0];
  }
  Hooks.on("restTime", (n, s, id) => s.honed?.includes(id) ? Math.ceil(n / 2) : n);
  Hooks.on("hideChoice", (s, c) => !!c.effects?.reforge && !target(s));
  Hooks.on("cardNote", (s, c) => {
    const spent = c.effects?.fragments;
    if (!spent) return null;
    const what = c.effects.reforge ? `${MEMORIES[target(s)]?.name} will rest half as long`
      : c.success?.effects?.echo ? `${ECHOES[c.success.effects.echo].name}, strength ${Arsenal.powerOf(c.success.effects.echo)}` : null;
    return [what, Lexicon.text(`Costs ${-spent} of your ${Math.floor(s.fragments)} {{cinders}}`)].filter(Boolean);
  });

  const bench = (o) => ({
    id: o.id, chapter: o.chapter, once: true, weight: 90, days: 40,
    requires: { fragments: { min: o.cost } },
    title: o.title, text: o.text,
    choices: [
      { label: o.make, hint: "Essence. You have to give it some of your own breath.",
        check: { stat: "essence", dc: o.dc }, effects: { fragments: -o.cost },
        success: { text: o.made, effects: { echo: o.echo, flags: { add: ["made_an_echo"] } } },
        failure: { text: o.spoiled, effects: { stats: { essence: 1 } } } },
      { label: Lexicon.text("Have the best {{relic}} I own reforged."), effects: { fragments: -Math.ceil(o.cost / 2), reforge: true }, text: o.reforged },
      { label: Lexicon.text("Feed them to my {{core}} instead."), effects: { fragments: -Math.ceil(o.cost / 2), stats: { essence: o.feed, vitality: -1 } }, text: o.fed },
      { label: Lexicon.text("Keep them. I may need the {{core}} they add up to."), effects: { stats: { willpower: 1 } }, text: o.kept },
    ],
  });

  Pack.add({ id: "craft",
    achievements: { made_an_echo: { name: "Maker", desc: "Made {{a thrall}} with your own hands, out of what you had killed." } },
    echoes: {
      paper_hound: { name: "The Paper Hound", rank: "Awakened", bound: 1, desc: "A dog folded out of paper. It can't smell, so it reads the ground instead. It's slow, and it's never wrong.", stats: { perception: 2 } },
      glass_warden: { name: "The Glass Sentry", rank: "Ascended", bound: 3, desc: "A tall thing made of windows. It has never once let anything past it. It apologises to the birds.", stats: { vitality: 2, willpower: 2 } },
      brass_twin: { name: "The Brass Twin", rank: "Transcendent", bound: 5, desc: "It has your height, and your walk, and a face that Benno left blank on purpose.", stats: { willpower: 3, cunning: 3 } },
    },
    events: [
bench({ id: "cf_bench_1", chapter: "awakened", cost: 8, dc: 12, echo: "paper_hound", feed: 3,
  title: "Tove Haldane, {{Thralls}} Mended",
  text: "The sign on the shop says \"{{Thralls}} mended\", and somebody has added \"and made\" in pencil. Inside there are drawers up to the ceiling. In one of them, something turns over in its sleep.\n\nTove Haldane has burn scars up to both elbows and wants to see your {{cinders}} before she wants to know your name. She pours them out on a black cloth and pushes them about with one finger.\n\n\"Enough for a hound,\" she says. \"If you do the hard part. I fold. You breathe.\"",
  make: "Make the hound with her.",
  made: "She folds for an hour, out of paper you would have sworn was ordinary. Then she holds it up to your mouth. You breathe out, and go on breathing out, for longer than you have breath. It sneezes. \"There,\" Tove says, and she turns round so that you won't see her face.",
  spoiled: "You breathe out too hard. It stands up, looks at you, and burns, all in the same second. Tove sweeps up the ash. \"My first eleven went like that,\" she says, and charges you for the paper.",
  reforged: "She heats it over a flame with no colour, and taps it, and listens, and taps it again. \"It was tired,\" says Tove Haldane. \"Nobody ever lets them get their breath back.\"",
  fed: "You swallow them one at a time, sitting on her step. Each of them was something that wanted to live. You're sick in her yard afterwards, and stronger.",
  kept: "\"Sensible,\" Tove Haldane says, and gives you back your {{cinders}} in a twist of paper, like sweets. You notice that there's one more than you came in with." }),
bench({ id: "cf_bench_2", chapter: "ascended", cost: 14, dc: 18, echo: "glass_warden", feed: 5,
  title: "The Glazier",
  text: "Every window in the old quarter was made by Leopold Szabo, who is {{a r2}}, and who hates fighting so much that he took up the slowest trade he could find.\n\n\"People bring me {{cinders}} and ask for swords,\" he says. \"I do windows. But a window is a kind of guard, if you think about it.\" He has been thinking about it for forty years. There's a shape under a sheet at the back of the workshop, nine feet tall, and it's only missing the {{cinders}} in your bag.",
  make: "Finish the thing under the sheet.",
  made: "You press them in one by one where the leading crosses, and each one lights up. When the last goes in, it takes the sheet off itself and folds it, neatly, and hands it to him. Leopold Szabo has to go outside for a while.",
  spoiled: "The last one cracks as it goes in, and the crack travels. It takes a full minute to come down. Leopold Szabo stands in the middle of forty years of broken glass, and tells you kindly to mind your feet.",
  reforged: "He sets it in glass for a night and breaks it out in the morning. It comes back quicker, and it rings a little. \"They only want somewhere quiet to stand,\" says Leopold.",
  fed: "He gives you a room with no windows to do it in. You come out after two days. He has cleaned your boots and drawn your portrait, and in the portrait your eyes are a different colour, and he's right.",
  kept: "\"Then I will wait,\" says Leopold Szabo, and draws the sheet back up over it, as you would for a child." }),
bench({ id: "cf_bench_3", chapter: "transcendent", cost: 28, dc: 25, echo: "brass_twin", feed: 8,
  title: "A Commission",
  text: "Benno Attwell makes likenesses of {{r3s}}. He has no mark, he's seventy-nine, and he has turned down two of the {{houses}} because he didn't like the way they sat.\n\nHe walks round you twice. \"I could do you,\" he says. \"In brass. One that walks, and fights. You would need to give up a good deal of what you've been carrying.\"\n\nHe means the {{cinders}}. You think he does, anyway.",
  make: "Sit for him.",
  made: "It takes a season. On the last day he asks you to think about the worst thing you have ever done, and pours the brass. It opens its eyes before the mould is off. Benno Attwell shakes hands with both of you, and gets the two of you the wrong way round.",
  spoiled: "It opens its eyes, it looks at you, and it decides against it. That's how Benno puts it, afterwards. The brass goes back to being brass. He won't take your money, and he can't quite look at you.",
  reforged: "He files it for a week with a file no longer than a finger. \"I have taken off what you never used,\" says Benno Attwell. He shows you the filings. There are a great many.",
  fed: "You eat them with a spoon, and each one was something that died. Benno sits with you while you do it, sketching, and won't show you the sketches.",
  kept: "\"Good,\" says Benno Attwell. \"I never liked doing hands anyway.\" He makes you tea, and you talk about boats until it gets dark." }),
  ] });
})();
