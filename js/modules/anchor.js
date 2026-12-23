/* =============================================================
   MODULE — THE ANCHOR
   An optional way back (issue #52: "a checkpoint at the start of a
   Nightmare"). Chosen when the life begins. Each time you enter a
   Nightmare the state is kept as it was at the threshold; if you
   die in there you are asked, once per life, whether to go back.

   Going back is not free of consequences: the chronicle and the end
   screen say it happened, and it is spent for good.
   State: s.anchorKept   the player asked for one
          s.anchor       JSON of the state at the last threshold
          s.anchorUsed   the Nightmare it was spent on
          s.tried        { event id: { choice index: how it went } }, for
                         the Nightmare you are in
          s.recall       { trial, died, tried } after coming back, until
                         that Nightmare is over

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
    (was.chronicle ??= []).push({ y: Engine.years(was), t: `Died in ${s.currentTrial.name}, and came back to its threshold. The Anchor is gone.` });
    return was;
  }

  Hooks.on("lastChance", s => here(s) ? {
    kicker: s.currentTrial.name,
    title: "The Anchor Holds",
    text: `${s.cause}\n\nThat is how it ended. You remember all of it.\n\nBut something of yours is still tied to the threshold, where you left it, and the line is tight. It will take your weight once.`,
    choices: [
      { label: "Follow it back to the threshold.", note: "Once in a life. The record will say so.", run: () => back(s) },
      { label: "Let go. This was the end.", run: () => null },
    ],
  } : null);

  /* ---------- the second time through ---------- */
  const second = s => s.recall && s.currentTrial?.name === s.recall.trial ? s.recall : null;

  /* What you remember, page by page: where you came in, on the way, where
     you died, and the pages that you never got to. */
  const LINES = {
    first: [
      "You know this place. You know who is going to look round first, and which way.\n\nNobody here has met you. You could tell them things about today that would frighten them.",
      "It is the same light, and the same smell, and the same small noise off to the left that you never found out about.\n\nYour legs would like to leave. You let them shake until they have finished.",
      "Everything is where it was. You are the only thing in here that has moved.\n\nYou died in here about an hour from now. You try not to look at the clock, and then you look at it.",
    ],
    way: [
      "You have been here before too. It goes faster when you know where the floor is loose.\n\nSomebody says a thing to you that they said last time, word for word, and you answer before they have finished.",
      "This part you remember well, because you went over it so often on the way back. You had thought of a lot of clever things.\n\nNow you are here, you can remember two of them.",
      "Last time you came into this with your heart in your mouth. This time you see that there are people in it.\n\nOne of them asks if you are all right. Nobody asked that before. You must look different.",
    ],
    died: [
      "It was here. You know the exact spot, and you go round it.\n\nYou can remember what it felt like, if you let yourself. It was mostly surprise.",
      "This is where it stopped, last time. You had got as far as thinking that it was going rather well.\n\nYou stand a step to the left of where you stood. It is not much of a plan. It is one step better than the last one.",
      "Here. It has not been told that it already won.\n\nYour hands remember it before you do. They have gone up in front of your face by themselves, and you have to put them down.",
    ],
    beyond: [
      "You never got this far. From here on you know as little as anybody.\n\nYou had not expected to miss it, knowing.",
      "This is new. You have no idea what is behind the next door, and it is almost a relief.",
      "After the place where you died there turns out to be more of it. You had been thinking of that as the end of the world. It was only the end of you.",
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

  const WENT = { did: "Last time you did this", won: "Last time: this worked", lost: "Last time: this went badly", died: "Last time: this killed you" };
  Hooks.on("cardNote", (s, c) => {
    const r = second(s), ev = r && Engine.eventById(s.current);
    return r ? WENT[r.tried[ev.id]?.[ev.choices.indexOf(c)]] ?? null : null;
  });

  /* threshold scene -> [what it teaches, the choice, how it goes]. The flags
     are those that the last roll asks about (BOONS in groundwork.js). The
     Quiet Between Stars has none: it is one crossing, and gives a second try
     of its own. */
  const MEMORY = {
    fnc_1: ["outsmarted_it", "Hum the note that was missing, before it starts to count.",
      "You heard the count come up short, last time, so you know which voice it is listening for. You hum it, very low, with your mouth shut.\n\nIn the dark behind the last row the counting goes on past you without stopping. The woman next to you turns her head. She has stopped being tired, for a second, out of pure surprise."],
    fnt_1: ["walked_toward", "Go straight to the place where the water is thin.",
      "Nobody shows you the way this time. You go down the third street, past the lamp that does not work, and put your hand flat on the water where it goes soft.\n\nThe thing inside comes round. You know how long it takes. You have your hand out of the way with a second to spare, and it stops, and looks for the hand."],
    fnd_1: ["walked_toward", "Tell him my name before he can ask for it.",
      "\"I was in your book,\" you say. \"You can look.\"\n\nHe looks. It takes him a long time, for him. There is your name with a line through it, in his own handwriting, and he has no memory of writing it. He is a careful man. You have ruined his afternoon."],
    fnm_1: ["outsmarted_it", "Swap my chart with the empty bed's.",
      "It took you a whole death to notice that he never looks at faces. He reads the board at the foot of the bed, and does what it says.\n\nYou have the boards changed before he has reached the row. He stops at yours. It says that you have already gone. \"Oh,\" he says, quite sadly, and pulls the sheet up to your chin, and moves on."],
    fnk_1: ["outsmarted_it", "Count the links until I find the bad one.",
      "You saw it last time, from much too near: one link that shines where the others are rusty. You walk along the chain with your hand on it, and count. It is the ninth from the post.\n\nOne of the villagers asks what you are looking for. You tell him that you have already found it. He has fed that thing for forty years, and never once touched the chain."],
    sn1_1: ["knows_the_rule", "Blow out my own lantern, and count to four.",
      "The whole column gasps. One. Two. You know how long it takes to come in from the edge of the light, because you were there. Three.\n\nYou light it again from the lantern of the man in front. Something very big has stopped, one step away from you, and has to turn round and go back. There are forty thousand people on this road, and not one of them had ever dared to find out how long you get."],
    sn2_1: ["knows_the_orchard", "Dig where the gardeners do not walk.",
      "They have paths. You only saw it at the end, from the ground. In all those rows there is one strip where the grass has been left to grow.\n\nYou go down on your knees and dig with your hands. The root is as thick as your leg, and warm, and it goes straight down. Every tree here is the same tree. In the far rows the gardeners have all looked up."],
    sn3_1: ["refused_docket", "Ask for the file on my own death.",
      "The clerk goes away, and comes back with a second clerk. There is a file. It has today's date on it, and it is closed, and stamped, and you are standing in front of it.\n\n\"We can't collect twice,\" says the second clerk, unhappily. \"There'd be an inquiry.\" They ask you, in a low voice, not to mention it to the others."],
    sn4_1: ["noon_watched", "Stand at the gate before noon, and watch its feet.",
      "You saw them last time when you had other things to think about. The thing that leads the circle limps. It hides it well, and just before it turns, for one step, it can't.\n\nYou go up on the wall and wait, and there it is. You make a mark on the stone where it happens. A sentry asks you what you are drawing. He has been up here for eleven years, and he has never looked at its feet."],
    tn1_1: ["knows_the_motion", "Vote against the thing I heard them say when I died.",
      "They were halfway through a sentence when you died, and you remember how it began. You stand up and finish it for them, and say that you object.\n\nEleven thousand mouths shut. It has never happened before. In the silence you can hear the land outside, not knowing what to turn into. Somebody at the back asks for the minutes to be read."],
    tn2_1: ["heard_the_keeper", "Sit down with it, and tell it what it did last time.",
      "You find it where you knew it would be. You tell it that it has already killed you once. You tell it quite calmly, with the details.\n\nIt does not argue. It asks if you suffered. You say, \"A bit.\" It puts its great head down on the road, and for the first time in a thousand years it is thinking about something other than keeping everybody quiet."],
    tn3_1: ["fleet_herd", "Knock on the hull, the way I heard it knock last time.",
      "Three, and then two. You heard it through the wood, right at the end, and you have not been able to stop hearing it.\n\nYou lean over the side in the dark, and knock. For a while there is only the sea. Then, from a long way down, so deep that you feel it in your knees: three, and then two. It had thought that nobody up there could talk."],
    qn2_1: ["crown_walked", "Ask the first person I meet if they remember me.",
      "It is the same old man with the same goat. He looks at you for a long time. \"There was somebody,\" he says. \"My grandmother used to tell it. They came for the throne, and they did not get there.\"\n\nHe walks with you as far as the crossroads. By the evening there are forty people, and none of them has asked you where you are going. They want to see how it comes out this time."],
    fv_1: ["fifth_held", "Tell it that I have already died of this once, and that it wept.",
      "It says that it did not. You tell it which of the voices went first.\n\nThere is a long silence. All those people, all those roads. It had thought that it would be clean, without you, and light. You did not know what it would be either, but you were there for the first minute of it, and it was only quiet."],
    sx_1: ["sx_understood", "Tell the old woman what it is like.",
      "You are the only person in this world who can. You sit down on the edge of the bed and tell her. You do not make it better than it was, or worse.\n\n\"Is that all?\" she says. It is the first thing that she has said in ten thousand years. Her son has to go and stand by the window. She pats your hand, and asks you if you will still be here for it."],
  };

  Hooks.on("hideChoice", (s, c) => !!c.memory && !second(s));
  Pack.add({ id: "anchor", patch() {
    for (const [id, [flag, label, text]] of Object.entries(MEMORY)) {
      const ev = Pack.byId(id), next = ev && (ev.choices[0].effects?.goto ?? ev.choices[0].success?.effects?.goto);
      if (next) ev.choices.push({ label, memory: true, hint: "Only somebody who has been here would know.", text,
        effects: { goto: next, ground: 2, ...(/^fn/.test(id) ? { appraisal: 2 } : {}), stats: { willpower: 2 }, flags: { add: [flag] } } });
    }
  } });

  /* Said at every step of a Nightmare: two players died believing that they
     had one. */
  Hooks.on("choiceBar", s => {
    if (!s.currentTrial) return null;
    const line = document.createElement("p");
    line.className = "anchor-line";
    line.textContent = s.anchorUsed ? "Your Anchor is spent. If this kills you, it is over."
      : s.anchor ? "Your Anchor holds. If this kills you, you can go back to the threshold, once."
      : s.anchorKept ? "Your Anchor was not set for this one. If this kills you, it is over."
      : "No Anchor in this life. If this kills you, it is over.";
    return line;
  });

  Hooks.on("sheet", s => s.anchorKept
    ? `<div class="sheet-section">Anchor</div><div class="sheet-line"><span>${s.anchorUsed ? "Spent" : "Holding"}</span><span>${s.anchorUsed ? "You came back from one Nightmare already." : "If a Nightmare kills you, you can go back to its threshold, once."}</span></div>` : null);
  Hooks.on("endTiles", s => s.anchorUsed ? [["Anchor", "Came back once"]] : null);
})();
