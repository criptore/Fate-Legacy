/* =============================================================
   MODULE — THE ANCHOR
   An optional way back (issue #52: "a checkpoint at the start of a
   Ordeal"). Chosen when the life begins. Each time you enter a
   Ordeal the state is kept as it was at the threshold; if you
   die in there you are asked, once per life, whether to go back.

   Going back is not free of consequences: the chronicle and the end
   screen say it happened, and it is spent for good.
   State: s.anchorKept   the player asked for one
          s.anchor       JSON of the state at the last threshold
          s.anchorUsed   the Ordeal it was spent on
          s.tried        { event id: { choice index: how it went } }, for
                         the Ordeal you are in
          s.recall       { trial, died, tried } after coming back, until
                         that Ordeal is over

   Coming back is not reading it again. Each page opens on what you
   remember of it, the choices you tried say how they went, and at the
   threshold there is one thing to do that only somebody who has been
   here before could do (MEMORY).
   See docs/content/anchor.md.
   ============================================================= */
(() => {
  Hooks.on("choose", (s, ev, c, out) => {
    if (c.effects?.conquered) delete s.anchor;
    if (!s.currentTrial) delete s.recall;
    if (c.effects?.nightmare) s.tried = {};
    else if (s.currentTrial && s.anchorKept && !s.anchorUsed)
      ((s.tried ??= {})[ev.id] ??= {})[ev.choices.indexOf(c)] = s.dead ? "died" : out.ok == null ? "did" : out.ok ? "won" : "lost";
    if (!s.anchorKept || s.anchorUsed || !c.effects?.nightmare || s.dead) return;
    const { anchor, ...rest } = s;
    s.anchor = JSON.stringify(rest);
  });

  const here = s => s.anchor && !s.anchorUsed && s.dead && s.currentTrial && s.causeKind !== "laid_down";

  function back(s) {
    const was = JSON.parse(s.anchor);
    globalThis.LegacyHall?.forget(s.hallId);
    was.anchorUsed = s.currentTrial.name;
    was.recall = { trial: s.currentTrial.name, died: s.current, tried: s.tried ?? {} };
    (was.chronicle ??= []).push({ y: Engine.years(was), t: `Died in ${s.currentTrial.name}, and went back to the start of it. The Anchor is used up.` });
    return was;
  }

  Hooks.on("lastChance", s => here(s) ? {
    kicker: s.currentTrial.name,
    title: "The Anchor Holds",
    text: `${s.cause}\n\nThat's how you died. You remember all of it.\n\nBut you left an Anchor at the entrance, and it's still there. You can follow it back, once.`,
    choices: [
      { label: "Go back to the start of it.", note: "You can only do this once in a life. Your life story will mention it.", run: () => back(s) },
      { label: "Let go. This was the end.", run: () => null },
    ],
  } : null);

  /* ---------- the second time through ---------- */
  const second = s => s.recall && s.currentTrial?.name === s.recall.trial ? s.recall : null;

  /* What you remember, page by page: where you came in, on the way, where
     you died, and the pages that you never got to. */
  const LINES = {
    first: [
      "You've been here before. Everything looks exactly as it did.\n\nNobody recognises you. You're the only one who knows what happens next.",
      "It's the same place, with the same light and the same smell. You died here.\n\nYour legs are shaking. You wait until they stop.",
      "You're back at the start. Nothing has moved, and nobody remembers you.\n\nLast time, you were dead not long after this.",
    ],
    way: [
      "You remember this part. You know what people are going to say before they say it.",
      "You've been through this once already. On the way back you thought of all the things you should have done differently.",
      "This is the same as last time. You're not, and somebody asks if you're all right.",
    ],
    died: [
      "This is where you died. You know the exact spot, and you keep away from it.",
      "Last time you got this far, and it killed you. You make yourself look at the place where it happened.",
      "This is it. Last time you didn't get past this. Your hands come up in front of your face by themselves, and you have to put them down.",
    ],
    beyond: [
      "You never got this far last time. From here on, you don't know what's coming.",
      "This part is new. You died before you ever saw it.",
      "You've lived longer than you did last time. Nothing you remember will help you from here.",
    ],
  };
  const pick = (list, id) => list[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % list.length];

  /* The page as somebody who has read it would: the memory first, then only
     the end of the scene, which says where things stand. */
  Hooks.on("page", (text, s, ev) => {
    const r = second(s);
    if (!r || !ev.scripted || /_resolve$/.test(ev.id)) return text;
    const kind = ev.id === r.died ? "died" : MEMORY[ev.id] ? "first" : r.tried[ev.id] ? "way" : "beyond";
    if (kind === "beyond") return `${pick(LINES.beyond, ev.id)}\n\n${text}`;
    return `${pick(LINES[kind], ev.id)}\n\n${text.split("\n\n").pop()}`;
  });

  const WENT = { did: "You did this last time", won: "Last time, this worked", lost: "Last time, this went badly", died: "Last time, this killed you" };
  Hooks.on("cardNote", (s, c) => {
    const r = second(s), ev = r && Engine.eventById(s.current);
    return r ? WENT[r.tried[ev.id]?.[ev.choices.indexOf(c)]] ?? null : null;
  });

  /* threshold scene -> [what it teaches, the choice, how it goes]. The flags
     are those that the last roll asks about (BOONS in groundwork.js). The
     Quiet Between Stars has none: it is one crossing, and gives a second try
     of its own. */
  const MEMORY = {
    fnc_1: ["outsmarted_it", "Hum under the singing, so the count comes out right.",
      "Last time you heard what happened when the number was wrong, so this time you don't add a voice. You hum along with the man next to you, on exactly the same note.\n\nThe voice in the dark counts to eight hundred and stops there. It starts again from one. It hasn't noticed you."],
    fnt_1: ["walked_toward", "Go straight to the spot where the water is still.",
      "You don't need anybody to show you. You go down to the end of the street, past the broken lamp, and put your hand flat on the water. It doesn't move there.\n\nThe creature comes round, right on time. You take your hand out one second before it gets to you."],
    fnd_1: ["walked_toward", "Tell him your name before he asks for it.",
      "\"I was in your book,\" you say. \"You can look.\"\n\nHe looks, and it takes him a while. There's your name, crossed out, in his own handwriting. He doesn't remember writing it. He's a careful man, and you've ruined his afternoon."],
    fnm_1: ["outsmarted_it", "Swap your chart with the one on the empty bed.",
      "Last time you noticed too late that the orderly never looks at faces. He only reads the chart at the end of the bed.\n\nYou swap yours before he gets to you. He stops and reads that you've already been taken away. \"Oh,\" he says sadly. He pulls the sheet up to your chin and moves on without giving you the needle."],
    fnk_1: ["outsmarted_it", "Count the links until you find the weak one.",
      "Last time you saw it from much too close: one link that shines, when all the others are rusty. You walk along the chain and count. It's the ninth one from the post.\n\nA villager asks what you're looking for. You tell him you've found it. He's been feeding that thing for forty years, and he has never once touched the chain."],
    sn1_1: ["knows_the_rule", "Blow out your own lantern, and count to four.",
      "Everyone around you gasps. One. Two. You know how long the thing takes to come in from the dark, because you've seen it do it. Three.\n\nYou light the lantern again from the one in front. Something very big has stopped one step away from you, and it has to go back. Forty thousand people are on this road, and none of them ever dared to find out how long you get."],
    sn2_1: ["knows_the_orchard", "Dig where the gardeners never walk.",
      "Last time you only saw it at the end, from the ground: one strip between the rows where the grass has never been cut.\n\nYou kneel down and dig with your hands. There's a root as thick as your leg, and it's warm. Every tree in the orchard is growing out of it. In the far rows, all the gardeners have looked up."],
    sn3_1: ["refused_docket", "Ask for the file on your own death.",
      "The clerk goes away and comes back with a second clerk. There is a file. It has today's date on it, and it's stamped CLOSED, and you're standing in front of it.\n\n\"We can't collect twice,\" says the second clerk unhappily. \"There'd be an inquiry.\" They ask you not to mention it to the others."],
    sn4_1: ["noon_watched", "Go up on the wall, and watch the big one in the middle.",
      "Last time you had other things to think about. But you did see where it was looking.\n\nYou go up on the wall and wait for it. There it is. It never looks at the gate or at the people. It looks at the clock tower. A sentry has been up here for eleven years, and he'd never noticed."],
    tn1_1: ["knows_the_motion", "Finish the sentence they were saying when you died.",
      "They were halfway through it last time, and you remember how it started. You stand up, say the whole thing before they can, and tell them you disagree.\n\nEleven thousand mouths shut at once. That has never happened before. Outside the windows, the land stops changing. Then somebody at the back asks how you knew."],
    tn2_1: ["heard_the_keeper", "Sit down with the Keeper, and tell it what it did last time.",
      "You find it where you knew it would be. You tell it that you came here once before, and you died, and you tell it how.\n\nIt doesn't argue. It asks if it hurt. \"A bit,\" you say. It puts its huge head down on the road. For a thousand years it has thought it was keeping everybody safe, and now it isn't sure."],
    tn3_1: ["fleet_herd", "Knock on the hull, the way you heard it knock last time.",
      "Three knocks, then two. You heard it through the wood just before you died.\n\nYou lean over the side in the dark and knock. For a while there's only the sea. Then, from far below, it comes back: three, then two. A second one answers, further off, and then a third. There's a whole herd down there."],
    qn2_1: ["crown_walked", "Ask the first person you meet if they remember you.",
      "It's an old man with a goat. He looks at you for a long time. \"My grandmother used to tell a story,\" he says. \"Somebody came for the throne, and never got there.\"\n\nHe walks with you as far as the crossroads. By the evening there are forty people walking with you. They want to see if you get there this time."],
    fv_1: ["fifth_held", "Tell it that you've died here once, and what happened next.",
      "It says that it did fine without you. You tell it which of the voices went quiet first.\n\nIt doesn't answer for a long time. It had thought that everything would be easier once you were gone. You were there for the first minute of it, and you tell it the truth: nobody was in charge, and all those people were frightened."],
    fs_1: ["fifth_held", "Don't get up when you're called.",
      "Last time you ate the breakfast. This time you stay where you are, with your eyes shut, and you listen to the voice at the bottom of the stairs.\n\nIt calls you four times. The fourth time it forgets to sound like anybody. You put your shoes on then, and go down, and there isn't any kitchen."],
    sx_1: ["sx_understood", "Tell the old woman what dying is like.",
      "You're the only person in this world who can. You sit down on the edge of the bed and tell her. You don't make it sound better than it was, or worse.\n\n\"Is that all?\" she says. Nobody has heard her speak for ten thousand years. Her son has to go and stand by the window. She pats your hand, and asks if you'll be here when it happens."],
  };

  Hooks.on("hideChoice", (s, c) => !!c.memory && !second(s));
  Pack.add({ id: "anchor", patch() {
    for (const [id, [flag, label, text]] of Object.entries(MEMORY)) {
      const ev = Pack.byId(id), next = ev && (ev.choices[0].effects?.goto ?? ev.choices[0].success?.effects?.goto);
      if (next) ev.choices.push({ label, memory: true, hint: "You only know this because you died here.", text,
        effects: { goto: next, ground: 2, ...(/^fn/.test(id) ? { appraisal: 2 } : {}), stats: { willpower: 2 }, flags: { add: [flag] } } });
    }
  } });

  /* Said at every step of an Ordeal: two players died believing that they
     had one. */
  Hooks.on("choiceBar", s => {
    if (!s.currentTrial) return null;
    const line = document.createElement("p");
    line.className = "anchor-line";
    line.textContent = s.anchorUsed ? "You've used your Anchor. If you die here, your life is over."
      : s.anchor ? "You have an Anchor. If you die here, you can go back to the start of this once."
      : s.anchorKept ? "Your Anchor doesn't work here. If you die here, your life is over."
      : "You have no Anchor. If you die here, your life is over.";
    return line;
  });

  Hooks.on("sheet", s => s.anchorKept
    ? `<div class="sheet-section">Anchor</div><div class="sheet-line"><span>${s.anchorUsed ? "Spent" : "Holding"}</span><span>${s.anchorUsed ? Lexicon.text("You came back from one {{trial}} already.") : Lexicon.text("If {{a trial}} kills you, you can go back to the start of it, once.")}</span></div>` : null);
  Hooks.on("endTiles", s => s.anchorUsed ? [["Anchor", "Came back once"]] : null);
})();
