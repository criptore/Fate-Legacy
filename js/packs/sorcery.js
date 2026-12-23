/* =============================================================
   SIGNS
   The game's sorcery. A sign is a word that is drawn. There are
   three of them, and a life can learn two:
     Ward   if this roll would kill you, it does not
     Sight  two dice, the better one kept
     Knot   if the roll fails, it is thrown again
   They sit in the bar with everything else you have at hand and
   cost Essence. And they are read: whatever reads them answers
   every third time.
   State: s.signs = [id], s.signsDrawn = n, s.signDebt = n
   See docs/content/sorcery.md.
   ============================================================= */
(() => {
  const COST = 3, REST = 9;
  const SIGNS = {
    ward:  { name: "The Ward", what: "If this roll would kill you, it does not",
             rule: { survive: true, surviveText: "The Ward burns off your wrist, all at once. It took what was meant for you.", show: "cannot kill you" } },
    sight: { name: "The Sight", what: "Two dice, the better one kept", rule: { adv: true, show: "two dice, best kept" } },
    knot:  { name: "The Knot", what: "If the roll fails, throw it again", rule: { reroll: true, show: "one second throw" } },
  };
  Arsenal.add(s => (s.signs ?? []).map(id => {
    const g = SIGNS[id], left = Arsenal.restLeft(s, `sign:${id}`), poor = s.stats.essence < COST;
    return { id: `sign:${id}`, group: "Signs", name: g.name, meta: () => `${g.what}. Costs ${COST} Essence`,
      why: left ? Arsenal.resting(left) : poor ? `Needs ${COST} Essence` : null,
      fits: c => id !== "ward" || c.check.fatal != null && !c.failure?.effects?.death,
      rule: () => ({ ...g.rule, spent(s2, out) {
        s2.stats.essence = Engine.clampStat("essence", s2.stats.essence - COST, s2);
        out.deltas.push({ id: "essence", d: -COST });
        Arsenal.rest(s2, `sign:${id}`, REST);
        s2.signsDrawn = (s2.signsDrawn ?? 0) + 1;
        if (s2.signsDrawn % 3 === 0) {
          const n = s2.signsDrawn / 3, scene = `so_answer_${Math.min(n, 3)}`;
          if (!s2.seen[scene]) (s2.queue ??= []).push({ id: scene, at: s2.eventCount + 1 });
          out.notes.push("Something has read it.");
        }
      } }) };
  }));
  Hooks.on("effects", (s, fx) => {
    if (fx.sign && !s.signs?.includes(fx.sign)) (s.signs ??= []).push(fx.sign);
    if (fx.signDebt) s.signDebt = (s.signDebt ?? 0) + fx.signDebt;
  });
  Hooks.on("cardNote", (s, c) => c.effects?.sign ? SIGNS[c.effects.sign].what : null);
  Hooks.on("hideChoice", (s, c) => !!c.effects?.sign && !!s.signs?.includes(c.effects.sign));
  Hooks.on("sheet", s => s.signs?.length ? `<div class="sheet-section">Signs</div>` + s.signs.map(id =>
    `<div class="sheet-line"><span>${SIGNS[id].name}</span><span>${SIGNS[id].what}. ${COST} Essence.</span></div>`).join("") : null);

  const LIVING = { chapter: ["awakened", "ascended", "transcendent", "supreme"] };
  const answer = e => ({ scripted: true, ambient: true, once: true, days: 5, requires: LIVING, ...e });

  Pack.add({ id: "sorcery",
    achievements: {
      sign_reader: { name: "Read And Answered", desc: "Drew signs until something wrote back, and wrote to it again." },
      sign_silent: { name: "Pen Down", desc: "Gave up the signs while you still had the hands for them." },
    },
    events: [
{
  id: "so_teacher", chapter: "awakened", once: true, weight: 13, days: 30,
  title: "Night School",
  text: "The course is listed as Calligraphy, Tuesdays. There are four chairs, and you are the only one who has come.\n\nThe teacher is Mirela Voss. She has gloves on. She draws one stroke on the board, and every light in the building leans towards it.\n\n\"The Spell writes on you,\" she says. \"It had to learn its letters from somewhere. I can teach you one tonight. One. After that you should go home and think about whether you want it.\"",
  choices: [
    { label: "The one that stands between.", effects: { sign: "ward" }, text: "You draw it until four in the morning. When it is right, it is not ink any more. \"It will save you once each time,\" Mirela Voss says. \"I would like you to notice what it saves you from.\"" },
    { label: "The one that opens.", effects: { sign: "sight" }, text: "It goes on the inside of the eyelid, and she does not warn you. When you open your eyes there are two of everything, for a moment, and one of them has already happened." },
    { label: "The one that ties.", effects: { sign: "knot" }, text: "It is a knot, and you draw it without lifting the pen, and then you find that you have not begun yet. \"Good,\" says Mirela Voss. \"You will feel that a lot.\"" },
    { label: "Ask her why she wears gloves.", effects: { stats: { perception: 3, willpower: 1 } }, text: "She takes one off. You had a question ready, and you find that you do not need to ask it. You help her stack the chairs. The next week the course is not listed." },
  ],
},
{
  id: "so_second", weight: 12, once: true, days: 60,
  requires: { chapter: ["ascended", "transcendent"], flags: { none: ["sign_silent"] }, signs: true },
  title: "Second Term",
  text: "The letter has no stamp. It says Tuesday, and the name of a school that was pulled down eighteen years ago.\n\nIt is there when you arrive. Mirela Voss has not aged, but her sleeves are longer. \"You kept it,\" she says, looking at your hands. \"Most of them send it back. Sit down. Is there another one you want?\"",
  choices: [
    { label: "The one that stands between.", effects: { sign: "ward" }, text: "She teaches it to you in one evening this time. You are better at it than you were, and neither of you mentions it." },
    { label: "The one that opens.", effects: { sign: "sight" }, text: "You know now to breathe out first. There are two Mirela Vosses for a moment, and one of them is not wearing gloves." },
    { label: "The one that ties.", effects: { sign: "knot" }, text: "Without lifting the pen. You have the feeling that you have been in this room for a great many Tuesdays." },
    { label: "Give back the one I have.", effects: { stats: { essence: 6, tether: 2 }, flags: { add: ["sign_silent"] }, dropSigns: true }, text: "It comes off like a splinter. She puts it in an envelope and writes your name on it and a date, in a drawer full of envelopes. \"You are the ninth,\" says Mirela Voss. She looks happier than you have ever seen her." },
  ],
},
answer({
  id: "so_answer_1",
  title: "Handwriting",
  text: "There is a word on your bathroom mirror. It is written in the steam, from the inside.\n\nIt is a sign, and you do not know it. The strokes are the same as Mirela Voss's, but it was made by something with a longer arm.",
  choices: [
    { label: "Copy it down and find out what it says.", hint: "Perception. It is fading.",
      check: { stat: "perception", dc: 13, dcScale: 2 },
      success: { text: "It says: legible. You laugh, alone in the bathroom, for rather too long. You have been marked. The mark was good.", effects: { stats: { perception: 2, essence: 2 } } },
      failure: { text: "You get half of it. For a week, every time you close your eyes, something waits politely for the rest.", effects: { stats: { willpower: -2 } } } },
    { label: "Write back: who is this?", effects: { signDebt: 1, stats: { essence: 3 } },
      text: "The steam closes over it. In the morning your question has been corrected, two letters, in the same hand. There is no answer. It only wanted the spelling right." },
    { label: "Wipe the mirror.", effects: { stats: { willpower: 2 } },
      text: "You wipe it, and then you take it down, and for some years you shave by feel." },
  ],
}),
answer({
  id: "so_answer_2",
  title: "A Request",
  text: "This time it is on the page of a book you have owned for ten years, between two paragraphs, as if the printer had left room for it.\n\nYou can read this one. It asks for a word. Any word that you know and do not need. It is very courteous about it.",
  choices: [
    { label: "Give it the name of someone I have stopped missing.", effects: { signDebt: 1, stats: { essence: 6, tether: -2 } },
      text: "You write it down and the paper drinks it. You remember that you had a name to give. You remember being sure that you would not need it." },
    { label: "Give it a word it cannot use.", hint: "Cunning. It has been reading for longer than you have.",
      check: { stat: "cunning", dc: 15, dcScale: 2 },
      success: { text: "You give it a rude one, from the docks, that has no meaning at all outside of a certain bar. The page goes warm. You think it is delighted. It pays double.", effects: { stats: { essence: 6, cunning: 2 } } },
      failure: { text: "It uses it. For the rest of your life there is a small hole in your speech, just there, and people think that you are being polite.", effects: { stats: { cunning: -2, essence: 2 } } } },
    { label: "Burn the book.", effects: { stats: { willpower: 3, essence: -2 } },
      text: "It takes a long time to burn, for a book. The last page to go is the one with the request on it. It says thank you." },
  ],
}),
answer({
  id: "so_answer_3",
  title: "Dictation",
  text: "You wake at the table with a pen in your hand and nine pages in front of you. It is your handwriting. It is not anything you know.\n\nIt is beautiful, and it stops in the middle of a line. Your hand would like to go on.",
  choices: [
    { label: "Let it finish.", hint: "Willpower. You should still be there at the end.",
      check: { stat: "willpower", dc: 20, dcScale: 2, fatal: 5, fatalKind: "hollow",
        fatalText: "It finishes. The last line is a signature, and it is not yours, and there is no longer anybody at the table to mind.",
        fatalCause: "Written out. They were found at a table, with a pen, and a very fine hand." },
      success: { text: "It finishes at dawn. It is a letter, and it is addressed to the Spell, and it is a complaint. You sign as a witness. You feel something very large, very far away, sit up.", effects: { stats: { essence: 9, willpower: 3 }, flags: { add: ["sign_reader"] } } },
      failure: { text: "Your other hand gets hold of the pen at the last word. It takes both of you to stop. Three fingers never quite come back to being yours.", effects: { stats: { vitality: -6, essence: 4 } } } },
    { label: "Put the pen down, and never pick it up again.", effects: { stats: { willpower: 3, tether: 1 }, flags: { add: ["sign_silent"] }, dropSigns: true },
      text: "It takes you a whole minute to open your fingers. You send the nine pages to Mirela Voss. She writes back one line, in ordinary ink. She says that it is the best work of yours she has seen." },
  ],
}),
  ] });
  Hooks.on("effects", (s, fx) => { if (fx.dropSigns) s.signs = []; });
})();
