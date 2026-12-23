/* =============================================================
   BYNAMES
   After the Second Nightmare people stop using the name you were
   born with. Three bynames are offered, each taken from something
   this life really did, or you keep one to yourself.

   A public byname helps a little on every roll of its attribute and
   makes you known. A secret one helps only in the trials that
   measure you alone (dcSelf), but more.
   State: s.bynameOptions = [index into NAMES]
          s.byname = { name, stat, secret }
   See docs/content/bynames.md.
   ============================================================= */
(() => {
  /* [name, attribute, what earned it, test] The first that fit are offered,
     rarest deeds first; the last seven fit anyone, by strongest attribute. */
  const has = f => s => s.flags.includes(f);
  const NAMES = [
    ["The Hollow's Refusal", "willpower", "You shut your soul in its face", has("held_the_sea")],
    ["Tenth Of Forty", "willpower", "You went back into a district everyone else had left", has("went_back_in")],
    ["The Clean Hand", "perception", "You reached the end of a Nightmare without one mistake", has("clean_trial")],
    ["Turned Around", "vitality", "You had got away, and you turned round", has("came_back_for_them")],
    ["Last Out", "cunning", "You left them, and you lived", has("left_them")],
    ["The Kinslayer", "cunning", "You took a core that belonged to a person", has("killed_awakened")],
    ["Broken And Set", "vitality", "You cracked, and you healed crooked, and it holds", has("cracked")],
    ["Never Loud", "cunning", "You hid, and it worked every time", has("hid")],
    ["Face To Face", "willpower", "You looked at the thing at the end", has("faced_it")],
    ["Open Eyes", "perception", "You walked toward it to see what it was", has("walked_toward")],
    ["Late Again", "perception", "You let a Gate ring, and it is remembered", has("shirked")],
    ["The Crowd Of One", "vitality", "Your Echoes fight beside you", s => (s.echoes?.length ?? 0) >= 2],
    ["The Pack Mule", "vitality", "Nobody has ever carried that many Memories out", s => s.memories.length >= 5],
    ["Banked Fire", "essence", "There is more in you than there should be", s => (s.stats.essence ?? 0) >= 18],
    ["Stone In The Stream", "willpower", "You do not move", s => s.stats.willpower >= 18],
    ["Reads The Room", "perception", "You always see it first", () => true],
    ["Second Knife", "cunning", "They only ever see the first", () => true],
    ["Still Walking", "vitality", "It should have killed you", () => true],
  ];
  const at = (s, i) => NAMES[s?.bynameOptions?.[i]];

  Hooks.on("effects", (s, fx) => {
    if (fx.rank && s.rank + fx.rank >= 2 && !s.byname && !s.seen.bn_named) (s.queue ??= []).push({ id: "bn_named", at: s.eventCount + 2 });
  });
  Hooks.on("draw", (s, ev) => {
    if (ev.id !== "bn_named") return;
    const picks = [];
    NAMES.forEach(([, stat, , fits], i) => {
      if (picks.length < 3 && fits(s) && picks.filter(j => NAMES[j][1] === stat).length < 1) picks.push(i);
    });
    s.bynameOptions = picks;
  });
  Hooks.on("text", (str, s) => str && str.includes("{by") ? str.replace(/\{by(name|why)([123])\}/g, (m, what, n) => {
    const o = at(s, n - 1);
    return o ? (what === "name" ? o[0] : o[2]) : m;
  }).replace(/\{byname\}/g, s.byname?.name ?? "you") : str);
  Hooks.on("cardNote", (s, c) => {
    const o = c.effects?.byname && at(s, c.effects.byname.pick);
    if (!o) return null;
    const stat = Engine.statDef(o[1]).name;
    return c.effects.byname.secret ? `+2 on ${stat} in personal trials` : `${o[2]}. +1 on every ${stat} roll`;
  });
  Hooks.on("effects", (s, fx) => {
    const o = fx.byname && at(s, fx.byname.pick);
    if (!o) return;
    s.byname = { name: o[0], stat: o[1], secret: !!fx.byname.secret };
    (s.chronicle ??= []).push({ y: Engine.years(s), t: fx.byname.secret ? "Took a byname, and told nobody." : `People began to say ${o[0]}.` });
  });
  Hooks.on("checkMods", (s, c) => {
    const b = s.byname;
    if (!b || c.check.stat !== b.stat) return null;
    if (b.secret) return c.check.dcSelf ? { label: "The name you keep", value: 2 } : null;
    return { label: b.name, say: `They know you here as ${b.name}`, value: 1 };
  });
  Hooks.on("sheet", s => s.byname ? `<div class="sheet-line"><span>Byname</span><span>${s.byname.name}${s.byname.secret ? ", which nobody else knows" : ""}</span></div>` : null);
  Hooks.on("endTiles", s => s.byname ? [["Byname", s.byname.name + (s.byname.secret ? " (never told)" : "")]] : null);

  /* text dealt -> [first name, second, third, kept to yourself] */
  const SAID = [
    ["Jocasta Hume writes it down in green ink. By the end of the month you hear a stranger use it about you, admiringly, with one detail wrong.",
     "\"I had money on that one,\" says Jocasta Hume. It is on your door the next morning, and you never find out who has such good handwriting.",
     "She reads it back to you, slowly, to be sure. It sounds like somebody else. A few years later it does not.",
     "You leave the line empty, and she rules it off without a word. You say it once, at home, with the lights off, to see how it feels. There are places where that will matter more than being known."],
    ["You write it in. He holds it out at arm's length and closes one eye. \"That's the one my mum sent in,\" he says. \"She'll be unbearable.\"\n\n\"Hang on to it,\" you tell him. \"I'm not in a hurry.\"",
     "It fits the gap with one letter to spare. The boy thanks you, and gets as far as the stairs, and comes back, because he has left the obituary on your table again.",
     "He copies it on to the back of his hand in case the paper gets wet. By the evening there are people using it who have never seen the newspaper. You think that you know who his friends are.",
     "You give him his pencil back, and tell him to leave the gap. He is very worried about the gap. You say the name to yourself when he has gone, just once, and it is like finding a coin in a coat."],
    ["You write it on the board, and half the class cheers. The other half wants to see your other arms.",
     "\"I SAID,\" says the girl in the front row, to somebody behind her. She has it on her pencil case by the time you leave. In twenty years there are grown people who call you that, and could not tell you where they got it.",
     "The teacher asks if anybody knows what it means. A boy who has not said a word all morning puts up his hand and explains it, much better than you could have.",
     "You tell them that it is a secret. There is a terrible silence. Then the girl in the front row nods, slowly, as one professional to another, and rubs all three of them off the board."],
    ["They sing it. It scans. By the third time round there is somebody crying, and you have to buy everyone a drink, and it is still going on when you leave.",
     "\"Oh, that's much better,\" says the man with the accordion. He has to change the key. You hear it once more, forty years later, in a city where nobody has ever met you, and they have got all the words wrong except that one.",
     "They try it. It is one beat too long, and the whole room has to hurry to get to the end of it, and falls about laughing. That turns out to be why people like the song.",
     "\"Leave it out,\" you tell them. So that is what they do: when they get to that place, everyone stops, and bangs the table once, and goes on. It is the best thing in it. You walk home saying the name to yourself in the gap."],
  ];
  /* Whoever wrote the names down also had to write yours. */
  Hooks.on("text", (str, s) => {
    if (!str || !s) return str;
    const said = /^\{named (\d)\}$/.exec(str);
    if (said) return SAID[s.namedAt ?? 0][said[1]];
    if (!str.includes("{family}")) return str;
    const last = (s.name ?? "").trim().split(" ").pop(), h = s.house && !s.house.fallen ? s.house : s.bornTo;
    return str.replace("{family}", h ? `\n\nIt has to be something, they say. There has been more than one ${h.name}, and people are getting them mixed up.`
      : s.legacy ? "\n\nYou see that one name has been crossed out. It belonged to somebody before you, and nobody thought it would be right."
      : last ? `\n\nThey have spelled ${last} right, at least. Hardly anybody does.` : "");
  });
  Hooks.on("draw", (s, ev) => { if (ev.id === "bn_named") s.namedAt = s.currentVariant ?? 0; });

  Pack.add({ id: "bynames", events: [
{
  id: "bn_named", scripted: true, ambient: true, always: true, once: true, days: 10,
  requires: { chapter: ["ascended", "transcendent"] },
  title: "What They Call You",
  /* Four places where it can happen. The outcomes are written for each of
     them: SAID, by the text that was dealt. */
  text: "It happens to every Master. You walk into a room and the room is already using a name that you did not give it.\n\nThe registrar at the citadel, a patient woman called Jocasta Hume, has a form for this. \"There are usually three or four going round,\" she says. \"If you pick one, I can kill the others. Or you can leave the line empty. People do. They never say why.\"{family}\n\nShe turns the list so that you can read it.",
  variants: [
    "The newspaper has sent you your own obituary by mistake.\n\nIt is quite good. You are halfway down it when the boy from the paper arrives, bright red, to get it back. \"We keep one ready for everybody important,\" he says. \"It isn't, it doesn't mean anything.\" There is a gap in the headline. The readers have sent in names for you, and nobody at the paper can agree which one it is.{family}\n\nHe turns it round, and gives you his pencil.",
    "You have been asked to come and talk to a class of nine-year-olds. There is a drawing of you on the wall. It has six arms.\n\n\"We had a vote about what you're called,\" says the girl in the front row, \"and it was a draw, and then there was a fight.\" The names are on the blackboard. The teacher says that you really do not have to. Twenty-six children look at you as if you really do.{family}\n\nThe girl holds out the chalk.",
    "There is a pub two miles outside the wall that has a song about you. You did not know. You come in out of the rain in the middle of the second verse.\n\nThey stop. It is very quiet. \"We've never settled the chorus,\" says the man with the accordion, after a while. \"It wants a name there, and everybody sings a different one. It's a mess, to be honest.\"{family}\n\nHe plays the bit before it, and waits.",
  ],
  choices: [
    { label: "“{byname1}.”", effects: { byname: { pick: 0 }, stats: { renown: 4 } }, text: "{named 0}" },
    { label: "“{byname2}.”", effects: { byname: { pick: 1 }, stats: { renown: 4 } }, text: "{named 1}" },
    { label: "“{byname3}.”", effects: { byname: { pick: 2 }, stats: { renown: 4 } }, text: "{named 2}" },
    { label: "Not say, and keep “{byname1}” to myself.", effects: { byname: { pick: 0, secret: true }, stats: { willpower: 2 } }, text: "{named 3}" },
  ],
},
  ] });
})();
