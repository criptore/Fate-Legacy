/* =============================================================
   BYNAMES
   After the Second Ordeal people stop using the name you were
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
    ["The Hollow's Refusal", "willpower", "You kept your body when something tried to take it", has("held_the_sea")],
    ["Tenth Of Forty", "willpower", "You went back into a district everyone else had left", has("went_back_in")],
    ["The Clean Hand", "perception", Lexicon.text("You reached the end of {{a trial}} without one mistake"), has("clean_trial")],
    ["Turned Around", "vitality", "You had got away, and you turned round", has("came_back_for_them")],
    ["Last Out", "cunning", "You left them, and you lived", has("left_them")],
    ["The Kinslayer", "cunning", Lexicon.text("You took {{a core}} that belonged to a person"), has("killed_awakened")],
    ["Broken And Set", "vitality", "You cracked, and you healed crooked, and it holds", has("cracked")],
    ["Never Loud", "cunning", "You hid, and it worked every time", has("hid")],
    ["Face To Face", "willpower", "You looked at the thing at the end", has("faced_it")],
    ["Open Eyes", "perception", "You walked toward it to see what it was", has("walked_toward")],
    ["Late Again", "perception", Lexicon.text("You let {{a rift}} ring, and it is remembered"), has("shirked")],
    ["The Crowd Of One", "vitality", Lexicon.text("Your {{thralls}} fight beside you"), s => (s.echoes?.length ?? 0) >= 2],
    ["The Pack Mule", "vitality", Lexicon.text("Nobody has ever carried that many {{relics}} out"), s => s.memories.length >= 5],
    ["Banked Fire", "essence", "You carry more Essence than anyone should", s => (s.stats.essence ?? 0) >= 18],
    ["Stone In The Stream", "willpower", "Nothing has ever made you back down", s => s.stats.willpower >= 18],
    ["Reads The Room", "perception", "You always see it first", () => true],
    ["Second Knife", "cunning", "People only notice your first move", () => true],
    ["Still Walking", "vitality", "You keep surviving things that should kill you", () => true],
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
    return { label: b.name, say: `People here know you as ${b.name}`, value: 1 };
  });
  Hooks.on("sheet", s => s.byname ? `<div class="sheet-line"><span>Byname</span><span>${s.byname.name}${s.byname.secret ? ", which nobody else knows" : ""}</span></div>` : null);
  Hooks.on("endTiles", s => s.byname ? [["Byname", s.byname.name + (s.byname.secret ? " (never told)" : "")]] : null);

  /* text dealt -> [first name, second, third, kept to yourself] */
  const SAID = [
    ["Jocasta Hume writes it down in green ink. By the end of the month you hear a stranger use it to tell a story about you. They get one detail wrong.",
     "\"I had money on that one,\" says Jocasta Hume. The next morning it's painted on your door.",
     "She reads it back to you, slowly, to be sure. It sounds like somebody else. After a few years it doesn't.",
     "You leave the line empty, and she closes the file. At home you say the name once, out loud, with the lights off. Nobody else will ever know it. In {{a trial}}, that will be worth more than being famous."],
    ["You write it in the gap. \"That's the one my mum sent in!\" says the boy. \"She'll never stop talking about it.\"\n\nYou tell him to hang on to the page. You're not in a hurry.",
     "It fits the gap with one letter to spare. The boy thanks you and runs off. Then he runs back, because he's left the obituary on your table again.",
     "He copies it on the back of his hand, in case the paper gets wet. By that evening, people who have never read the newspaper are using it.",
     "You give him his pencil back and tell him to leave the gap. He's worried about what his editor will say. When he's gone you say the name once, out loud, just for you. In {{a trial}}, that will be worth more than being famous."],
    ["You write it on the board, and half the class cheers. The other half wants to know where your other arms are.",
     "\"I TOLD you,\" says the girl in the front row, to somebody behind her. She has it written on her pencil case by the time you leave. Twenty years later she's a teacher here, and her class calls you that too.",
     "The teacher asks if anybody knows what it means. A boy who hasn't said a word all morning puts up his hand and explains it, better than you could have.",
     "You tell them it's a secret. The girl in the front row looks at you, nods, and wipes all three names off the board. She never tells anyone. In {{a trial}}, that will be worth more than being famous."],
    ["They sing it, and it fits. The third time round somebody is crying, and you have to buy everyone a drink. They're still singing when you leave.",
     "\"Oh, that's much better,\" says the man with the accordion. You hear the song once more, forty years later, in another city. They've got all the words wrong except that one.",
     "They try it. It's one beat too long, so the whole pub has to hurry to get to the end of the line, and everybody falls about laughing. That's why the song catches on.",
     "\"Leave it out,\" you tell them. So when they get to that place, everyone stops and bangs the table once. It's the best bit of the song. You walk home saying the name to yourself. In {{a trial}}, that will be worth more than being famous."],
  ].map(list => list.map(Lexicon.text));
  /* Whoever wrote the names down also had to write yours. */
  Hooks.on("text", (str, s) => {
    if (!str || !s) return str;
    const said = /^\{named (\d)\}$/.exec(str);
    if (said) return SAID[s.namedAt ?? 0][said[1]];
    if (!str.includes("{family}")) return str;
    const last = (s.name ?? "").trim().split(" ").pop(), h = s.house && !s.house.fallen ? s.house : s.bornTo;
    return str.replace("{family}", h ? `\n\nThere has been more than one famous ${h.name} by now, and people keep mixing you up.`
      : s.legacy ? "\n\nOne name on the list has been crossed out. It already belonged to somebody famous who died."
      : last ? `\n\nAt least they've spelled ${last} right. Hardly anybody does.` : "");
  });
  Hooks.on("draw", (s, ev) => { if (ev.id === "bn_named") s.namedAt = s.currentVariant ?? 0; });

  Pack.add({ id: "bynames", events: [
{
  id: "bn_named", scripted: true, ambient: true, always: true, once: true, days: 10,
  requires: { chapter: ["ascended", "transcendent"] },
  title: "What They Call You",
  /* Four places where it can happen. The outcomes are written for each of
     them: SAID, by the text that was dealt. */
  text: "It happens to every {{r2}}. You walk into a room and the room is already using a name that you didn't give it.\n\nThe registrar at the {{fort}}, a patient woman called Jocasta Hume, has a form for this. \"There are usually three or four going round,\" she says. \"Pick one, and I'll tell people to stop using the others. Or you can leave the line empty. Some people do.\"{family}\n\nShe turns the list so that you can read it.",
  variants: [
    "The newspaper has sent you your own obituary by mistake.\n\nYou're halfway through it when a boy from the paper runs in, bright red, to get it back. \"We keep one ready for everybody famous,\" he says. \"It doesn't mean anything!\" There's a gap in the headline, where your nickname should go. Readers have sent in ideas, and nobody at the paper can agree on one.{family}\n\nHe turns the page round and gives you his pencil.",
    "You've been asked to come and talk to a class of nine-year-olds. There's a drawing of you on the wall. It has six arms.\n\n\"We had a vote about what to call you,\" says a girl in the front row, \"and it was a draw, and then there was a fight.\" The names are on the blackboard. The teacher says you really don't have to. All twenty-six children are staring at you.{family}\n\nThe girl holds out the chalk.",
    "There's a pub two miles outside the city, and it has a song about you. You had no idea. You come in out of the rain in the middle of the second verse.\n\nThey stop. It's very quiet. \"We've never agreed on the chorus,\" says the man with the accordion, after a while. \"It needs a name for you, and everybody sings a different one.\"{family}\n\nHe plays the bit just before it, and waits for you.",
  ],
  choices: [
    { label: "“{byname1}.”", effects: { byname: { pick: 0 }, stats: { renown: 4 } }, text: "{named 0}" },
    { label: "“{byname2}.”", effects: { byname: { pick: 1 }, stats: { renown: 4 } }, text: "{named 1}" },
    { label: "“{byname3}.”", effects: { byname: { pick: 2 }, stats: { renown: 4 } }, text: "{named 2}" },
    { label: "Don't tell anyone, and keep “{byname1}” to yourself.", effects: { byname: { pick: 0, secret: true }, stats: { willpower: 2 } }, text: "{named 3}" },
  ],
},
  ] });
})();
