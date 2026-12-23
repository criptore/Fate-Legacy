/* =============================================================
   MODULE — GOODBYE
   An Echo that dies for you used to go in half a line. Each one now
   has an ending of its own, said when it takes the blow or does not
   come back from a fight you sent it to, and a few scenes later
   there is a quiet one about the place where it stood.

   State: s.lostEcho = the name of the last one lost
   See docs/content/goodbye.md.
   ============================================================= */
(() => {
  /* echo id -> how it goes. An Echo without a line gets one of ANY. */
  const LAST = {
    choir_voice: "It steps in front of you and sings, out loud this time, one note, and it is a good one. The blow lands in the middle of the note. You keep waiting for the rest of it.",
    tide_swimmer: "It has circled you at the same distance since the day you met. It breaks the circle. It is between you and the blow before you have understood that it could, and then there is only a wet ring on the ground, all the way round you.",
    collector: "\"Settled,\" it says, quite clearly, and steps in front of you. It has never spoken before. There is a page on the ground afterwards with your name at the top and nothing owed underneath.",
    tender: "It puts you behind it the way it would move a branch, with two fingers, so as not to bruise anything. It does not lift its hands against what comes. It never learned that they could be used for that.",
    gate_hound: "It has watched every doorway you ever walked through. It saw this one first. It leans on your leg, once, with its whole weight, and then goes to meet it.",
    fallen_shade: "It has walked at somebody's side for centuries and it knows what to do when they fall behind. It turns round. It looks smaller from the front.",
    ward_listener: "You shout, and it turns its head to you, as it always does. It has no face, but it nods. Then it walks toward the louder sound, so that the sound will not come to you.",
    leash_beast: "Forty years it held itself back, and all its days with you. You feel it let go. It is over in a second, and it is the only time you ever saw it run.",
    bailiff: "It puts up one hand, as it would in a corridor, and what is coming really does stop, for as long as it takes to read a name off a docket. The name it reads is its own.",
    keeper: "\"I have it,\" it tells you, and you believe it, because it has never once been wrong. It was not wrong. It had it. It did not say that it would have anything afterwards.",
    mouth: "You never asked it whether it would do this for you. It answers now. The answer is one word long and it says it on the way past.",
    siege_warden: "It has faced outward for three hundred years, toward nothing. Now there is something. It sets its feet, and you would swear that it is pleased.",
    canopy_crawler: "It drops from wherever it was hanging, lands on its back between you and the blow, and folds all its legs around it. It never did learn which way up things went.",
    shepherd_calf: "It comes round in front of you, the way it does when you are straying, and pushes you back with its side. You go back. It does not come round again.",
    paper_hound: "It reads the ground, slowly, and is not wrong. It walks to exactly the right place and stands in it. For a while afterwards there are small white pieces coming down, and one of them still has a corner folded.",
    glass_warden: "It stands in the way, and for a moment you can see the whole blow through it, coming. Then the light goes everywhere. You find a piece in your coat a month later, warm.",
    brass_twin: "It has your height and your way of standing, and whatever was looking for you looks at it, and makes its mistake. The last thing it does is turn its head so that you do not have to see your own face.",
  };
  const ANY = [
    "It does not look back at you before it goes. It had never needed to look to know where you were.",
    "It was not told to. You go over that later, more than once. Nobody told it to.",
  ];
  const line = id => LAST[id] ?? ANY[id.length % ANY.length];

  /* `sent`: you had sent it to fight in your place. */
  Hooks.on("echoGoodbye", (text, s, id, sent) => sent
    ? `${ECHOES[id].name} did not come back.`
    : `It was meant for you. ${ECHOES[id].name} got there first.\n\n${line(id)}`);

  Hooks.on("echoLost", (s, id) => {
    s.lostEcho = ECHOES[id].name;
    if (!s.seen.gb_space && !s.queue?.some(q => q.id === "gb_space")) (s.queue ??= []).push({ id: "gb_space", at: s.eventCount + 3 });
  });
  Hooks.on("text", (str, s) => str ? str.replace(/\{lostEcho\}/g, (s?.lostEcho ?? "the Echo").replace(/^(A|An|The) /, m => m.toLowerCase())) : str);

  Pack.add({ id: "goodbye", events: [
{
  id: "gb_space", scripted: true, ambient: true, once: true, days: 10,
  requires: { chapter: ["awakened", "ascended", "transcendent", "supreme", "sacred", "divine"] },
  title: "Somebody Else's Place",
  text: "You have stopped at a door and you are holding it open. It takes you a moment to see that nobody is coming through.\n\nIt was {lostEcho} that used to come through. It took its time about it. You had got into the habit of waiting, and nobody has told your arm.\n\nThe man behind you in the corridor thinks that you are being polite. \"Thank you,\" he says.",
  choices: [
    { label: "Tell him who I was holding it for.", effects: { stats: { tether: 2 } },
      text: "It takes the length of the corridor, and then the stairs, and then his tea goes cold. He asks what it was called. He writes it on the back of his hand so as to get it right when he tells his wife." },
    { label: "Hold it a little longer.", effects: { stats: { willpower: 2 } },
      text: "You count to ten, which is about how long it took. Then you let the door go. It closes by itself, quite slowly, with a click at the end that you had never been alone enough to hear." },
    { label: "Stop keeping things that can be lost.", effects: { stats: { vitality: 2, tether: -1 } },
      text: "You go through doors quickly after that. You are good at it. You do not notice that you still walk on the left of every corridor, and leave room." },
  ],
},
  ] });
  globalThis.Goodbye = { line };
})();
