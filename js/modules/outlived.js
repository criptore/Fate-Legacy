/* =============================================================
   MODULE — OUTLIVED
   Every First Nightmare has a way to sit it out. It used to count as
   conquered, and the world then sang about somebody who went back
   for the others. Sitting it out works, and it is called what it is:
   the trial is marked `outlived`, whatever you did for people before
   that is not what gets remembered, and somebody asks about it later.
   See docs/content/outlived.md.
   ============================================================= */
(() => {
  Hooks.on("choose", (s, ev, c) => {
    if (s.dead || c.check || !s.currentTrial || !/_resolve$/.test(c.effects?.goto ?? "") || !Groundwork.isLast(ev)) return;
    s.currentTrial.outlived = true;
    s.ground = 0;                                       // no "won before the end"
    s.outlived = s.currentTrial.name;
    s.flags = s.flags.filter(f => f !== "came_back_for_them");
    s.queue = (s.queue ?? []).filter(q => q.id !== "cq_the_song" && q.id !== "cq_the_archive");
    s.queue.push({ id: "ol_question", at: s.eventCount + 5 });
  });
  Hooks.on("text", (str, s) => str ? str.replace(/\{outlived\}/g, s?.outlived ?? "it") : str);

  const verb = t => t.outlived ? "Outlived" : "Conquered";

  Pack.add({ id: "outlived",
    achievements: { said_it_plainly: { name: "Said It Plainly", desc: "Was asked what happened to the others, and told the truth." } },
    events: [
{
  id: "ol_question", scripted: true, ambient: true, once: true, days: 20,
  requires: { chapter: ["awakened", "ascended", "transcendent"] },
  title: "What Happened To The Others",
  text: "The school has asked you to come and talk to the new ones. There are eleven of them, on very small chairs. You tell them about {outlived} the way you always tell it: the dark, and the waiting, and the door.\n\nA boy with tape on his glasses puts his hand up. He has been counting on his fingers.\n\n\"What happened to the others?\" he says.",
  choices: [
    { label: "\"They stayed in there. I could have tried, and I did not.\"", effects: { stats: { willpower: 3, renown: -2 }, flags: { add: ["said_it_plainly"] } },
      text: "Nobody moves. The teacher looks at the clock. The boy thinks about it for some time. \"Would you try now?\" he says, and you find that you have been waiting for years for somebody to ask you that." },
    { label: "\"What others?\"", effects: { stats: { cunning: 2, tether: -1 } },
      text: "\"You said that there was a table,\" says the boy, \"and nine cups.\" He is not being rude. He has drawn it. On the way out you see the drawing on the wall, with the cups, and one small person beside them with your coat on." },
    { label: "Ask him what he would have done.", effects: { stats: { perception: 2, tether: 1 } },
      text: "\"Hidden,\" he says, at once. \"But I'm nine.\" The teacher laughs, and you laugh as well, a little late. He gives you a biscuit afterwards. He has thought about it, he says, and somebody ought to." },
  ],
},
    ] });
  globalThis.Outlived = { verb };
})();
