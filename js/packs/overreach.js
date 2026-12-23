/* =============================================================
   OVERREACH
   A Nightmare one tier too high. An Awakened may walk into a Third,
   a Master into a Fourth. Every roll in there is at −2, on top of
   everything else, and very few come out. The ones who do skip a
   rank: the Spell ranks what you did, not what you were.

   State: s.overreach = the tier you went into too early
   See docs/content/overreach.md.
   ============================================================= */
(() => {
  const PENALTY = 2;
  Hooks.on("effects", (s, fx) => { if (fx.overreach) s.overreach = fx.nightmare; });
  Hooks.on("checkMods", s => s.overreach && s.currentTrial?.tier === s.overreach ? { label: "Too deep, too soon", say: "You came in here before you were ready", value: -PENALTY } : null);
  Hooks.on("cardNote", (s, c) => c.effects?.overreach ? `Every roll in there is at −${PENALTY}. Conquer it and you skip a rank`
    : s.overreach && s.currentTrial && c.check ? `Too deep, too soon: −${PENALTY}` : null);
  /* The Nightmare's own ending promotes by one, from where it expects you to
     stand. You stood one rank lower. */
  Hooks.on("branchFx", (fx, s) => {
    if (!s.overreach || !fx?.conquered || !fx.rank) return fx;
    s.overreach = null;
    return { ...fx, rank: fx.rank + 1, flags: { ...fx.flags, add: [...(fx.flags?.add ?? []), "overreached"] } };
  });

  Pack.add({ id: "overreach",
    achievements: { overreached: { name: "Two Steps At Once", desc: "Conquered a Nightmare meant for people a rank above you." } },
    events: [
{
  id: "ov_third", chapter: "awakened", once: true, weight: 9, days: 40, overreach: true,
  requires: { stats: { willpower: { min: 24 } } },
  title: "Not Your Size",
  text: "The Seed is behind a fence, and the fence is behind soldiers, and the officer in charge, a tired man called Ruben Achterberg, is not worried about you, because you are Awakened, and it is a Third.\n\n\"Masters go in there,\" he says. \"Eleven, this year.\" He counts on his fingers how many came out, and does not need the second hand, or most of the first.\n\nThen somebody shouts for him, and for about a minute nobody is looking at the gap in the fence.",
  choices: [
    { label: "Go through the gap.", effects: { overreach: true, nightmare: "third" },
      text: "Behind you, Ruben Achterberg says one word, not loudly. It is the kind of word people say when they drop a plate." },
    { label: "Ask him what the eleven had in common.", effects: { stats: { perception: 3, cunning: 1 } },
      text: "He thinks about it. \"They all told me about their plan,\" he says. \"The two who came back asked me about the weather in there.\" You write that down." },
    { label: "Tell him about the gap.", effects: { stats: { renown: 3, tether: 1 } },
      text: "He looks at the gap, and at you, and at how clean your boots still are. \"Thank you,\" says Ruben Achterberg, and he sends you a bottle every winter until one of you dies." },
  ],
},
{
  id: "ov_fourth", chapter: "ascended", once: true, weight: 7, days: 90, overreach: true,
  requires: { stats: { willpower: { min: 34 }, essence: { min: 26 } } },
  title: "The Door For Saints",
  text: "You are not supposed to be able to see it. A Fourth Seed shows itself to Saints; to everyone else it is a stretch of hillside that you somehow never choose to walk across.\n\nYou are standing in front of it. It looks like a door in the grass. There is a shepherd nearby, Sidonie Karr, who has lived here for sixty years and who has seen three people go in.\n\n\"Two of them glowed,\" she says, looking you over. \"You don't.\"",
  choices: [
    { label: "Open it anyway.", effects: { overreach: true, nightmare: "fourth" },
      text: "\"Well,\" says Sidonie Karr to the dog. \"That's four.\"" },
    { label: "Ask about the one who did not glow.", effects: { stats: { willpower: 2, perception: 3 } },
      text: "\"Came out,\" she says. \"Came out glowing.\" She lets you think about that. Then she tells you how long it took, and how the person cried when they saw the sheep, and that it was not from joy." },
    { label: "Help her bring the sheep down, and leave.", effects: { stats: { tether: 2, vitality: 1 } },
      text: "It takes all afternoon. The dog likes you. You look back once from the road, and it is only a hillside, and you are glad and ashamed in about equal parts." },
  ],
},
  ] });
})();
