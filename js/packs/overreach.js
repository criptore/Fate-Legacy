/* =============================================================
   OVERREACH
   An Ordeal one tier too high. A Warden may walk into a Third,
   a Champion into a Fourth. Every roll in there is at −2, on top of
   everything else, and very few come out. The ones who do skip a
   rank: the Eclipse ranks what you did, not what you were.

   State: s.overreach = the tier you went into too early
   See docs/content/overreach.md.
   ============================================================= */
(() => {
  const PENALTY = 2;
  Hooks.on("effects", (s, fx) => { if (fx.overreach) s.overreach = fx.nightmare; });
  Hooks.on("checkMods", s => s.overreach && s.currentTrial?.tier === s.overreach ? { label: "Too deep, too soon", say: "You came in here before you were ready", value: -PENALTY } : null);
  Hooks.on("cardNote", (s, c) => c.effects?.overreach ? `Every roll in there is at −${PENALTY}. Conquer it and you skip a rank`
    : s.overreach && s.currentTrial && c.check ? `Too deep, too soon: −${PENALTY}` : null);
  /* The Ordeal's own ending promotes by one, from where it expects you to
     stand. You stood one rank lower. */
  Hooks.on("branchFx", (fx, s) => {
    if (!s.overreach || !fx?.conquered || !fx.rank) return fx;
    s.overreach = null;
    return { ...fx, rank: fx.rank + 1, flags: { ...fx.flags, add: [...(fx.flags?.add ?? []), "overreached"] } };
  });

  Pack.add({ id: "overreach",
    achievements: { overreached: { name: "Two Steps At Once", desc: "Conquered {{a trial}} meant for people a rank above you." } },
    events: [
{
  id: "ov_third", chapter: "awakened", once: true, weight: 9, days: 40, overreach: true,
  requires: { stats: { willpower: { min: 24 } } },
  title: "Not Your Size",
  text: "The {{well}} is behind a fence, and the fence is behind soldiers, and the officer in charge, a tired man called Ruben Achterberg, isn't worried about you. You're only {{a r1}}, and this one is a Third {{trial}}, a whole rank too hard for you.\n\n\"{{r2s}} go in there,\" he says. \"Eleven, this year.\" He holds up two fingers for the ones who came out.\n\nThen somebody shouts for him, and for about a minute nobody is looking at the gap in the fence.",
  choices: [
    { label: "Go through the gap.", effects: { overreach: true, nightmare: "third" },
      text: "Behind you, Ruben Achterberg says one word, not loudly. It's the kind of word people say when they drop a plate." },
    { label: "Ask him what the eleven had in common.", effects: { stats: { perception: 3, cunning: 1 } },
      text: "He thinks about it. \"They all told me about their plan,\" he says. \"The two who came back asked me about the weather in there.\" You write that down." },
    { label: "Tell him about the gap.", effects: { stats: { renown: 3, tether: 1 } },
      text: "He looks at the gap, and at you, and at how clean your boots still are. \"Thank you,\" says Ruben Achterberg, and he sends you a bottle every winter until one of you dies." },
  ],
},
{
  id: "ov_fourth", chapter: "ascended", once: true, weight: 7, days: 90, overreach: true,
  requires: { stats: { willpower: { min: 34 }, essence: { min: 26 } } },
  title: "The Door For {{r3s}}",
  text: "You aren't supposed to be able to see it. The way into a Fourth {{trial}} only shows itself to {{r3s}}. Everybody else sees a hillside, and for some reason never walks across it.\n\nBut you're standing in front of it, and it looks like a door in the grass. There's a shepherd nearby, Sidonie Karr, who has lived here for sixty years and who has seen three people go in.\n\n\"Two of them glowed,\" she says, looking you over. \"You don't.\"",
  choices: [
    { label: "Open it anyway.", effects: { overreach: true, nightmare: "fourth" },
      text: "\"Well,\" says Sidonie Karr to the dog. \"That's four.\"" },
    { label: "Ask about the one who didn't glow.", effects: { stats: { willpower: 2, perception: 3 } },
      text: "\"Came out,\" she says. \"Came out glowing.\" She lets you think about that. Then she tells you how long it took, and how the person cried when they saw the sheep, and that it wasn't from joy." },
    { label: "Help her bring the sheep down, and leave.", effects: { stats: { tether: 2, vitality: 1 } },
      text: "It takes all afternoon. The dog likes you. You look back once from the road, and it's only a hillside, and you're glad and ashamed in about equal parts." },
  ],
},
  ] });
})();
