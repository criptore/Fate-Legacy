/* =============================================================
   MODULE — GOODBYE
   A Thrall that dies for you used to go in half a line. Each one now
   has an ending of its own, said when it takes the blow or does not
   come back from a fight you sent it to, and a few scenes later
   there is a quiet one about the place where it stood.

   State: s.lostEcho = the name of the last one lost
   See docs/content/goodbye.md.
   ============================================================= */
(() => {
  /* echo id -> how it goes. A Thrall without a line gets one of ANY. */
  const LAST = {
    choir_voice: "It steps in front of you and sings, out loud this time. It gets one note out before the blow lands. It was a good note.",
    tide_swimmer: "It has swum round you in the same circle since the day you met. Now it breaks the circle and puts itself between you and the blow. All that's left is a ring of water on the ground.",
    collector: "\"Paid,\" it says, and steps in front of you. It has never spoken before. Afterwards you find its little book on the ground. Your name is on the last page, and the debt is crossed out.",
    tender: "It moves you behind it with two fingers, gently, the way it would move a branch. It doesn't fight back. It only ever knew how to look after things.",
    gate_hound: "It has checked every doorway you ever walked through, and it saw this one coming first. It leans against your leg for a second. Then it runs at the thing in front of you.",
    fallen_shade: "It turns round and walks back towards the thing that's after you, no faster than it ever walks. It holds the thing there until you're clear. Then it goes down.",
    ward_listener: "You shout, and it turns its head to you, as it always does. It nods. Then it walks towards the noise, making as much noise of its own as it can, so that the thing follows it and not you.",
    leash_beast: "It held itself back for forty years before it met you. You feel it let go. It's over in a second, and it's the only time you ever saw it run.",
    bailiff: "It puts up one hand, the way it would stop somebody in a corridor, and the thing really does stop. That gives you three seconds to get out of the way. Then it stops listening.",
    keeper: "\"I've got this,\" it tells you, and it has. It holds the thing off until you're out of reach. When you look back, it's lying down, with its hands folded, as if it had put itself to bed.",
    mouth: "You asked it once if it would ever die for you, and it said yes. It's always right. It says \"Told you\" on the way past.",
    siege_warden: "It stood guard over nothing for three hundred years. Now there's something to stop. It sets its feet, and it holds long enough for you to get clear.",
    canopy_crawler: "It drops from the ceiling, lands on its back between you and the blow, and folds all its legs around the thing. It doesn't let go, even afterwards.",
    shepherd_calf: "It comes round in front of you, the way it does when you're wandering off, and pushes you back with its side. You go back. It stays where you were standing.",
    paper_hound: "It reads the ground, slowly, and works out exactly where the blow will land. Then it goes and stands there. You pick bits of white paper off your coat for a week.",
    glass_warden: "It stands in the way, and you see the blow coming straight through it. Then there's glass everywhere. You find a piece in your coat pocket a month later.",
    brass_twin: "It has your height and your walk, and the thing that was after you goes for it by mistake. It turns its head away from you before the end, so that you don't have to watch.",
  };
  const ANY = [
    "You didn't tell it to do that. It didn't wait to be asked.",
    "It looks back at you once, to check that you're all right. Then it goes down.",
  ];
  const line = id => LAST[id] ?? ANY[id.length % ANY.length];

  /* `sent`: you had sent it to fight in your place. */
  Hooks.on("echoGoodbye", (text, s, id, sent) => sent
    ? `${ECHOES[id].name} didn't come back.`
    : `This should have killed you. ${ECHOES[id].name} got there first.\n\n${line(id)}`);

  Hooks.on("echoLost", (s, id) => {
    s.lostEcho = ECHOES[id].name;
    if (!s.seen.gb_space && !s.queue?.some(q => q.id === "gb_space")) (s.queue ??= []).push({ id: "gb_space", at: s.eventCount + 3 });
  });
  Hooks.on("text", (str, s) => str ? str.replace(/\{lostEcho\}/g, (s?.lostEcho ?? Lexicon.text("the {{thrall}}")).replace(/^(A|An|The) /, m => m.toLowerCase())) : str);

  Pack.add({ id: "goodbye", events: [
{
  id: "gb_space", scripted: true, ambient: true, once: true, days: 10,
  requires: { chapter: ["awakened", "ascended", "transcendent", "supreme", "sacred", "divine"] },
  title: "Holding the Door",
  text: "You're standing in a corridor, holding a door open, and nobody is coming through it.\n\nYou used to hold doors for {lostEcho}. It was always a few steps behind you. It's dead now, and you did it anyway, out of habit.\n\nA man called Mr Pruitt thinks you're holding it for him. \"Thank you,\" he says. \"Are you all right?\"",
  choices: [
    { label: "Tell him who you were holding it for.", effects: { stats: { tether: 2 } },
      text: "It takes all of his lunch break. He asks what it was called, and what it was like, and he laughs in the right places. He lost his dog in the spring, he says. He shows you a picture." },
    { label: "Hold the door a bit longer.", effects: { stats: { willpower: 2 } },
      text: "You say you're fine. When he's gone you count to ten, which is about how long it always took to catch up. Then you let the door close." },
    { label: "Say you're fine, and don't get attached again.", effects: { stats: { vitality: 2, tether: -1 } },
      text: "You train twice as hard that month, and you eat alone. It works, more or less. You still leave room for it when you walk down a corridor." },
  ],
},
  ] });
  globalThis.Goodbye = { line };
})();
