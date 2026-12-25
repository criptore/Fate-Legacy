/* =============================================================
   CONDUCT
   How you have been behaving, noticed by other people. Nothing asks
   you what sort of person you are: the choices are counted, and
   when one habit stands out somebody comes to talk to you about it.

   State: s.conduct = { warm, cold, force, trick, watch, iron }
   Flags, kept up to date: cd_warm cd_cold (your heart), cd_force
   cd_trick cd_watch cd_iron (your manner, one at a time).
   See docs/content/conduct.md.
   ============================================================= */
(() => {
  const LEFT = ["left_them", "abandoned", "held_back", "sent_others", "shirked"];
  const MANNER = { vitality: "force", cunning: "trick", perception: "watch", willpower: "iron" };
  const NONE = { warm: 0, cold: 0, force: 0, trick: 0, watch: 0, iron: 0 };

  /* One manner at a time, and only once it clearly stands out. */
  function manner(c) {
    const [a, b] = Object.values(MANNER).sort((x, y) => c[y] - c[x]);
    return c[a] >= 6 && c[a] >= c[b] * 1.3 ? a : null;
  }
  const heart = c => c.cold >= 4 && c.cold >= c.warm ? "cold" : c.warm >= 6 && c.warm >= c.cold * 2 ? "warm" : null;

  Hooks.on("choose", (s, ev, c, out) => {
    const n = s.conduct ??= { ...NONE };
    const fx = { ...c.effects, ...(c.check ? (out?.ok ? c.success : c.failure)?.effects : null) };
    const t = (c.effects?.stats?.tether ?? 0);
    if (t >= 2) n.warm++;
    if (t <= -2 || (fx.flags?.add ?? []).some(f => LEFT.some(l => f.startsWith(l)))) n.cold++;
    if (c.check && MANNER[c.check.stat]) n[MANNER[c.check.stat]]++;
    else for (const [stat, m] of Object.entries(MANNER)) if ((c.effects?.stats?.[stat] ?? 0) >= 2) n[m]++;
    const on = [heart(n), manner(n)];
    for (const k of Object.keys(NONE)) {
      const f = "cd_" + k, i = s.flags.indexOf(f), want = on.includes(k);
      if (want && i < 0) s.flags.push(f);
      if (!want && i >= 0) s.flags.splice(i, 1);
    }
  });

  /* Several ways to say each, or every kind player got the same epitaph. */
  const HEART = {
    cold: ["didn't look back much", "left before the thanks, and once or twice before the end", "kept a bag packed", "never asked how it turned out"],
    warm: ["never could walk past anybody", "said yes before they'd finished asking", "always had somebody asleep on the sofa", "gave your gloves away every winter", "knew everybody's mother by name"],
    none: ["helped some people and not others, and remembered which", "were kind on some days, and people learned which", "did what you'd said you would, and nothing extra"],
  };
  const oneOf = (list, s) => list[[...(s.name ?? "") + s.eventCount].reduce((n, ch) => n * 31 + ch.charCodeAt(0) >>> 0, 7) % list.length];
  const HAND = { force: "went through the door before trying the handle", trick: "had a story ready for everybody", watch: "always saw it first, and said so quietly", iron: "wouldn't be moved, not even when it would have been sensible", none: ["did it a different way every time", "never seemed to have a plan, and got home anyway", "asked what everybody else would do, and then did something else", "could be talked into anything once"] };
  Hooks.on("endTiles", s => s?.conduct && s.rank >= 1 ? [["What people said about you", `You ${oneOf(HEART[heart(s.conduct) ?? "none"], s)}. You ${[HAND[manner(s.conduct) ?? "none"]].flat()[s.eventCount % 4] ?? HAND[manner(s.conduct)]}.`, "wide"]] : null);

  /* For the last page (js/modules/afterwards.js). */
  const LAST = {
    cold: s => !s.seen.cd_wednesdays ? "Your rooms were let again by the Friday. Somebody came to the door and asked if you'd left an address. The landlord said that you'd never told him where you'd come from, either." : "On the Wednesday there were a lot of folding chairs out, behind the baths. Nobody had much to say. Somebody had brought a photograph of you, and they passed it along the row, and it came back.",
    warm: s => !s.seen.cd_queue ? "It turned out that nineteen people had a key to your house. They all came round on the same morning, to do the washing-up." : "The queue still went round the corner the next morning. Nobody had told them. They stood there until about noon, and then a man with a goat went to the front, and turned round, and said, \"Right. Who's got what?\"",
    force: "They found that there wasn't a door in your house that shut properly. The carpenter did them all. He said that he'd never seen hinges so surprised.",
    trick: "Four different towns said that you'd been born there. They'd all been told so by you.",
    watch: "Somebody went round after you'd gone, and found chalk marks on half of the steps in the city. They'd wondered why nobody ever tripped.",
    iron: "It took six of them to carry you. \"We did ask,\" said one of them, on the hill, and they had to put you down for a minute because they were laughing.",
  };
  Hooks.on("afterwards", s => {
    const last = s.rank >= 1 && s.conduct ? LAST[heart(s.conduct) ?? manner(s.conduct)] : null;
    return (typeof last === "function" ? last(s) : last) ?? null;
  });

  const self = (stat, need, more) => ({ stat, dc: need, dcSelf: true, ...more });
  const seen = (id, flag, e) => ({ id, once: true, weight: 160, days: 14, ...e, requires: { chapter: ["awakened", "ascended", "transcendent"], flags: { all: [flag] } } });

  Pack.add({ id: "conduct", events: [
seen("cd_wednesdays", "cd_cold", {
  title: "Wednesdays, Seven O'Clock",
  text: "There's a card in the newsagent's window with your name on it. It says WERE YOU LEFT BEHIND BY, and then you, and then WEDNESDAYS, 7PM, TEA PROVIDED.\n\nIt's in the hall behind the baths. There are fourteen of them, on folding chairs. One has a wooden leg. One's only a boy, who has come for his dad. You know about half of the faces. You'd been running at the time.\n\nThere's an empty chair. They've always put one out, says the woman with the urn. Her name's Gwen Tarrant. \"Just in case,\" she says.",
  choices: [
    { label: "Sit in it.", hint: "They've all got something to say.", effects: { stats: { tether: 5, willpower: -3, renown: 1 }, flags: { add: ["cd_sat"] } },
      text: "It takes three hours. Nobody shouts. The boy asks what his dad was doing when you last saw him, and you tell him: he was holding a gate.\n\n\"He never told us he could do that,\" says the boy. You go every Wednesday after that. You're put on the rota for the urn." },
    { label: "Tell them why. You'd do every one of them again.", hint: "Willpower. You'd be dead otherwise, and so would whoever you saved next.",
      check: self("willpower", 5),
      success: { text: "You give them the numbers. It's the first time that you've added them up. If you'd turned back at the gate, there's a tram that you wouldn't have got to.\n\nThe man with the leg looks at you. \"I was *on* that tram,\" he says slowly. \"The second time.\" Nobody forgives you. But Gwen Tarrant takes the card out of the window.", effects: { stats: { willpower: 4, renown: 3 } } },
      failure: { text: "You get as far as the numbers. \"Which one was I?\" says a woman at the back. You don't know. She tells you. She was nineteen.\n\nThey put the chairs away round you.", effects: { stats: { willpower: -2, renown: -3, tether: 1 } } } },
    { label: "Take the card down, and walk on.", effects: { stats: { cunning: 1, tether: -4 }, flags: { add: ["cd_card"] } },
      text: "There's another one there by the evening. It's in a different handwriting. Then there's one at the station.\n\nBy the end of the year you can buy a tea towel." },
  ],
}),
seen("cd_queue", "cd_warm", {
  title: "The Queue Outside Your Door",
  text: "It's half past six in the morning, and it goes round the corner. There's a woman with a cough, and a man with a goat. There are two people who've only come because they saw a queue. You've got a name for never saying no.\n\nHalfway down there's a man called Len Pruett with his hat in his hands. He was here yesterday too. He'd come about a noise in the wall, and you were at a birthday party for somebody's gran. He'd left a note.\n\nHe hasn't come about the noise. \"It was only that I thought you'd want to know,\" says Len Pruett. \"It was my wife who'd heard it. I'd told her you'd be along.\"",
  choices: [
    { label: "Send all the rest of them home, for good. Only the {{rifts}}, from now on.", effects: { stats: { willpower: 4, perception: 2, tether: -4 }, flags: { add: ["cd_shut"] } },
      text: "You put a sign on the door. The man with the goat reads it out loud to the ones who can't.\n\nYou get to nineteen walls in time that winter. Nobody asks you to a birthday any more. Len Pruett goes past sometimes, and he looks at the sign, and he nods at it." },
    { label: "Teach the queue to do it for each other.", hint: "Cunning. The one with the cough's a carpenter. The two at the back have got nothing on.",
      check: self("cunning", 5),
      success: { text: "It's chaos until about ten. By noon the goat's found a home, and the carpenter has looked at four walls, and somebody's opened your kitchen.\n\nYou're not needed. It's a funny feeling. You go and sit with Len Pruett. He'd like to talk about what she was going to plant.", effects: { stats: { cunning: 2, tether: 2, renown: 3 }, org: { grow: 1 } } },
      failure: { text: "They're polite about it. They look at each other, and they go on looking at you. They've come to see *you*.\n\nBy the evening you've done all of it, badly, and there's a note under the door from somebody that you didn't get to.", effects: { stats: { vitality: -3, willpower: -1, tether: 1 } } } },
    { label: "Go to the funeral. Then carry on as before.", effects: { stats: { tether: 4, vitality: -3, renown: -2 } },
      text: "You carry one corner. Afterwards there's a woman waiting at the churchyard gate, who's sorry to bother you, today of all days.\n\nYou go with her. It's a cat, up a tree. Len Pruett watches you go. You get the cat." },
  ],
}),
seen("cd_wolf", "cd_trick", {
  title: "Pull The Other One",
  text: "There's going to be {{a rift}} in the market square in a quarter of an hour. You can feel it in your teeth. There are nine hundred people in it, buying cabbages.\n\n\"Get out!\" you shout. \"All of you! Now!\"\n\nThey laugh. A man selling fish wipes his eyes. \"What is it this time?\" he says. \"Another gas leak?\" You did tell them it was a gas leak, in the spring. Before that you told them it was a film. You've told this town eight different things, one way and another, and they were all very good.",
  choices: [
    { label: "Tell them another one. A better one.", hint: "Cunning. It'd have to be the best you've ever done. They know all the others.",
      check: self("cunning", 9),
      success: { text: "You stop. You laugh too. \"All right, you've got me,\" you say. \"There isn't anything. Only don't tell the people round in Chapel Street that they're giving away shoes.\"\n\nThe square's empty in four minutes. They come back very cross about the shoes, and look at where the square was. After that they believe even less of what you say, and they do all of it at once.", effects: { stats: { cunning: 4, renown: 2 }, kill: { rank: 1, size: 3 } } },
      failure: { text: "\"Ooh, that's good,\" says the man with the fish. He calls his wife over to hear it again.\n\nHe's telling it to her when the clock stops. You get two hundred of them out by the arms. He was a big man. You'd got him by the apron.", effects: { stats: { vitality: -5, renown: -4, tether: -2 }, kill: { rank: 1, size: 2 } } } },
    { label: "Tell them the truth. All of it, starting with the film.", hint: "Willpower. You've got fifteen minutes, and you aren't used to it.",
      check: self("willpower", 5),
      success: { text: "You tell them what the film was. You tell them what the gas leak was, and how many. It goes quiet from the front to the back.\n\n\"My sister was in that,\" says the woman with the eggs. You say that you know. She picks up her basket. She starts to walk, and they all walk after her. Nobody in that town ever buys you a drink again. They're all alive to not do it.", effects: { stats: { willpower: 4, renown: -3, tether: 2 }, kill: { rank: 1, size: 3 }, flags: { add: ["cd_came_clean"] } } },
      failure: { text: "It comes out in the wrong order. You're still at the film when the paving stones lift.\n\nYou save the ones who were near enough to be angry with you.", effects: { stats: { vitality: -5, willpower: 1, renown: -3 }, kill: { rank: 1, size: 2 } } } },
    { label: "Push the fish stall over, and hit the nearest policeman.", effects: { stats: { vitality: -2, renown: -5, cunning: 2 }, kill: { rank: 1, size: 3 } },
      text: "It works. There's a riot. Nine hundred people chase you out of the square and up the hill, and they've very nearly got you when there's a noise behind them.\n\nThey stand on the hill and look at it. Somebody's still got you by the hair. After a while they let go. You're fined for the fish." },
  ],
}),
seen("cd_china", "cd_force", {
  title: "They've Put The China Away",
  text: "You've been asked to tea. It's by the people whose roof you stopped the thing on. There's a cloth, and a big cake, and everybody has got their best shoes on.\n\nThere's a pale ring on the dresser, and another, and another, all along it, where the plates usually are. They've given you a tin mug. When you put your hand out for the sugar, the smallest one gets under the table.\n\n\"She's shy,\" says the mother, Hetty Combes, much too fast. There's a hole in the wall behind her, the size of you. You'd gone through it. There'd been a door.",
  choices: [
    { label: "Get under the table as well.", effects: { stats: { tether: 4, renown: -1 }, flags: { add: ["cd_table"] } },
      text: "It's quite nice under there. You both look at the shoes. \"Are you going to break it?\" she says. She means the table. You say that you'll try not to.\n\nYou're there for the whole of tea. Somebody passes down a slice. After a bit there's a very small cough, up above, and Hetty Combes puts a real cup on the floor next to you." },
    { label: "Mend the wall.", hint: "Perception. You've only ever done the other half of this job.",
      check: self("perception", 5),
      success: { text: "It takes you until nine at night. You have to do the bottom four rows again. The little one passes you the bricks, from further and further out.\n\nIt isn't straight. They never have it plastered. When people come to tea, Hetty Combes shows them: \"That's where they came in,\" she says, \"and that's where they stopped and fixed it.\"", effects: { stats: { perception: 3, tether: 3, vitality: -1 } } },
      failure: { text: "You lean on it to see if it's dry.\n\nThey're very good about it. It was an old sort of house anyway. They go and stay with her mother.", effects: { stats: { tether: -2, renown: -3, vitality: -1 } } } },
    { label: "\"There were nine of you on that roof.\"", hint: "And there still are.", effects: { stats: { willpower: 3, renown: 3, tether: -3 } },
      text: "It's quiet after that. \"Yes,\" says Hetty Combes. She cuts the cake. Her hand isn't steady. \"We say it every night. We say thank you, and we say please don't let there be another one, and I'm never sure if we mean the thing or you.\"\n\nThere's a small face, looking at you from between two chairs. She's counting them. She gets to nine." },
  ],
}),
seen("cd_notebook", "cd_watch", {
  title: "You Saw It, Though",
  text: "A young man called Edmund Voll has read all your reports. There's a trolley. You've got a name for them: you always see it coming, and you always write it down.\n\n\"This one,\" he says. \"The dye works. You wrote that the third step was loose.\" He's very careful with the paper. \"And then you wrote what happened. My brother was the fourth one down. I only wondered,\" says Edmund Voll. \"You saw it, though. Did you say?\"\n\nYou look at your own handwriting. You'd been watching the thing at the bottom.",
  choices: [
    { label: "\"No. I saw it, and I didn't say.\"", effects: { stats: { willpower: -2, tether: 3, perception: 2 }, flags: { add: ["cd_says"] } },
      text: "He nods. He folds it up. \"Thank you,\" he says. \"Everybody else told me that it was quick.\"\n\nFor the rest of your life you say things out loud. *Step. Low beam. He's got a knife.* It drives people mad. In the winter an old woman stops with her foot in the air, on the stairs at the baths, and says, \"What? Oh.\"" },
    { label: "\"There wasn't time.\"", hint: "Cunning. There was about four seconds.",
      check: self("cunning", 4),
      success: { text: "You're good at this. You tell him how fast it was. You put your hand on his arm. He goes home nearly happy.\n\nHe leaves the trolley. That night you go through all of it, with a pencil. There are thirty-one places where there'd been about four seconds.", effects: { stats: { cunning: 2, perception: 2, willpower: -2 } } },
      failure: { text: "\"It says here,\" says Edmund Voll, and he turns the page over, \"*waited four seconds to be sure*.\" You'd forgotten that you'd put that.\n\nHe takes the trolley with him. It's got a squeaky wheel. You can hear it all the way to the lift.", effects: { stats: { renown: -4, willpower: -1 } } } },
    { label: "Give him a job. He's found the only mistake in nine years of them.", effects: { stats: { cunning: 2, renown: 2, tether: -1 }, org: { grow: 1 } },
      text: "\"I don't want a job,\" he says. He starts on the Monday.\n\nHe goes down in front of you everywhere, after that, with a torch and a bit of chalk, putting a cross on every loose step. He never once asks you how you are. You've never been so safe." },
  ],
}),
seen("cd_stone", "cd_iron", {
  title: "Lift With Your Knees",
  text: "On Tuesday night something wanted to come in at the end of a corridor, and you held the door shut. There were six other people in the corridor. They kept asking if you'd like to swap. It took nineteen hours.\n\nNow it's Thursday, and Dr. Farida Nasser has got your back up on the light box. It's like a picture of a road.\n\n\"When did you last let anybody help you with something?\" she says. You think. You really do try. She waits. There's a clock. \"They've all told me the same thing,\" she says. \"They said, *we did ask*.\" She turns the light off. \"I've got a man outside who'd like to carry your bag to the car. He's waited since ten. You're going to say no, aren't you?\"",
  choices: [
    { label: "Let him carry the bag.", hint: "Willpower. It's heavier than the door was.",
      check: self("willpower", 5),
      success: { text: "His name's Colin. He was in the corridor. He carries it as if it had an egg in it, and he talks all the way, about nothing, about parking. You keep your hands in your pockets. It's agony.\n\nHe puts it in the boot. \"There,\" he says. The next time that there's a door, you hear yourself say it: \"Colin. Get the other side.\"", effects: { stats: { vitality: 5, tether: 4 }, flags: { add: ["cd_colin"] } } },
      failure: { text: "You let him have it as far as the stairs. Then he changes hands, and you've taken it off him before you know it.\n\n\"It's all right,\" says Colin. He walks next to you to the car. He opens the door for you, and you'd already got the other one.", effects: { stats: { vitality: 1, willpower: 1, tether: -1 } } } },
    { label: "Say no.", effects: { stats: { willpower: 4, vitality: -2, tether: -3 } },
      text: "\"There we are,\" says Dr. Nasser. She writes it down.\n\nYou carry it to the car. You get in very slowly. He's standing there in the car park with his hands a bit open. There's a hill on the way home, and you find that you're leaning forward, to help the car." },
    { label: "Ask her what happens if you carry on.", effects: { stats: { perception: 3, willpower: 1 } },
      text: "\"Nothing,\" she says. \"That's the trouble with you. Nothing, and nothing, and nothing. And then you'll be holding something up, and there'll be a noise.\"\n\nShe gives you a date, roughly. You put it in your diary. You start leaving a gap on your left, when there's something heavy, about as wide as a person. Nobody notices for years." },
  ],
}),
  ] });
  globalThis.Conduct = { heart, manner };
})();
