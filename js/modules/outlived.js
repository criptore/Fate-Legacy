/* =============================================================
   MODULE — OUTLIVED
   Every First Ordeal has a way to sit it out. It used to count as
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
    achievements: { said_it_plainly: { name: "Said It Plainly", desc: "A boy asked you what happened to the others, and you told him the truth." } },
    events: [
{
  id: "ol_question", scripted: true, ambient: true, once: true, days: 20,
  requires: { chapter: ["awakened", "ascended", "transcendent"] },
  title: "What Happened to the Others",
  text: "A primary school has asked you to come and talk about your First {{trial}}. There are eleven children, on very small chairs. You tell them how you hid, and waited, and got out alive.\n\nA boy called Wen, with tape on his glasses, puts his hand up.\n\n\"You said there were other people in there,\" he says. \"What happened to them?\"",
  choices: [
    { label: "\"They died. I could have tried to help, and I didn't.\"", effects: { stats: { willpower: 3, renown: -2 }, flags: { add: ["said_it_plainly"] } },
      text: "Nobody moves. The teacher looks at the clock. Wen thinks about it. \"Would you try now?\" he says. You say yes, and you mean it. You've never said any of this out loud before." },
    { label: "\"There weren't any others.\"", effects: { stats: { cunning: 2, tether: -1 } },
      text: "\"But you said there were,\" says Wen. He isn't being rude. He's been drawing it while you talked. On the way out you see the drawing on the wall: a crowd of people, and one small person hiding, with your coat on." },
    { label: "Ask him what he'd have done.", effects: { stats: { perception: 2, tether: 1 } },
      text: "\"Hidden,\" he says at once. \"But I'm nine.\" The teacher laughs, and so do you, a second late. Afterwards he comes up and gives you half his biscuit, because he says you look sad." },
  ],
},
    ] });
  globalThis.Outlived = { verb };
})();
