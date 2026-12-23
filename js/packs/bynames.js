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

  Pack.add({ id: "bynames", events: [
{
  id: "bn_named", scripted: true, ambient: true, always: true, once: true, days: 10,
  requires: { chapter: ["ascended", "transcendent"] },
  title: "What They Call You",
  text: "It happens to every {{r2}}. You walk into a room and the room is already using a name that you didn't give it.\n\nThe registrar at the {{fort}}, a patient woman called Jocasta Hume, has a form for this. \"There are usually three or four going round,\" she says. \"If you pick one, I can kill the others. Or you can leave the line empty. People do. They never say why.\"\n\nShe turns the list so that you can read it.",
  variants: [
    "Jocasta Hume, the registrar at the {{fort}}, has sent for you. She already has a form out.\n\n\"Four people came to this desk today to complain about you, or to thank you,\" she says, \"and every one of them used a different name. I've written them all down.\" She needs it settled before Friday, because they're painting the sign for your door.\n\nYou can pick one, or you can leave the line empty. She turns the list so that you can read it.",
    "You find out in the queue at the baker's. The woman in front of you is telling the whole shop a story, and it takes you a while to understand that it's about you. She doesn't use your name. She uses one you've never heard before.\n\nThat afternoon you go to see Jocasta Hume, the registrar at the {{fort}}, who keeps a list of these things. \"Pick one, and I'll tell people to stop using the others,\" she says. \"Or leave the line empty, and they'll go on making up new ones.\"",
  ],
  choices: [
    { label: "“{byname1}.”", effects: { byname: { pick: 0 }, stats: { renown: 4 } },
      text: "Jocasta Hume writes it down in green ink. By the end of the month you hear a stranger use it about you, admiringly, with one detail wrong." },
    { label: "“{byname2}.”", effects: { byname: { pick: 1 }, stats: { renown: 4 } },
      text: "\"I had money on that one,\" says Jocasta Hume. It's on your door the next morning, and you never find out who has such good handwriting." },
    { label: "“{byname3}.”", effects: { byname: { pick: 2 }, stats: { renown: 4 } },
      text: "She reads it back to you, slowly, to be sure. It sounds like somebody else. A few years later it does not." },
    { label: "Leave the line empty, and keep “{byname1}” to myself.", effects: { byname: { pick: 0, secret: true }, stats: { willpower: 2 } },
      text: "You say it once, at home, with the lights off, to see how it feels. After that it belongs to you alone, and in {{a trial}} that will be worth more than being famous." },
  ],
},
  ] });
})();
