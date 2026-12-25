/* =============================================================
   THRESHOLDS
   The four moments every life goes through: falling asleep, waking
   up from the First Ordeal, leaving on Black Noon, and coming home.
   Each used to be one screen with one button, the same in every
   life. Here each of them is a set of scenes with something to
   decide, and what you decide is remembered on the other side.

   LAST    the last hour awake. Each one has its own waking scene
           (WOKE), in the same place, with the same people.
   NOON    leaving. What you hold in your hands comes with you.
   HOME    coming back through the Crossing.

   data.js still points at `as_lastnight`, `fn_resolve` and
   `sl_return`; swap() replaces them on the way. A scene is not used
   again on this device until the others of its kind have been.
   Placeholders: {spark} and {warden} explain the word the first
   time, and take one line afterwards. The cast ({home}...) and
   {?flag:yes|no} come from quiet-years.js.
   See docs/content/thresholds.md.
   ============================================================= */
(() => {
  /* ---------- which one comes next ---------- */
  const KEY = "fatelegacy.thresholds";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
  const write = m => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch {} };
  /* New to the words, or to the rank, until a life has got that far: whoever
     died in their first week has not been told anything yet. Decided at birth,
     so that a scene says the same thing twice when it is drawn twice. */
  Hooks.on("newRun", s => { const seen = read(); s.newcomer = !seen.woke; s.unranked = !seen.ranked; });
  const note = (s, key) => { if (s.seed == null) write({ ...read(), [key]: true }); };
  Hooks.on("draw", (s, ev) => { if (ev.id === "sl_after") note(s, "woke"); });
  Hooks.on("effects", (s, fx) => { if (fx.rank && s.rank === 1) note(s, "ranked"); });
  const origin = s => /camp|evac/.test(s.origin) ? "tents" : /clan|sworn/.test(s.origin) ? "house" : "town";
  const roll = () => typeof Rng === "undefined" ? Math.random() : Rng.next();

  function next(s, kind, list) {
    /* A seeded life is the same for everybody, so it ignores what was seen. */
    if (s.seed != null) return list[Math.floor(roll() * list.length)];
    const seen = read(), used = (seen[kind] ?? []);
    let left = list.filter(id => !used.includes(id));
    if (!left.length) { seen[kind] = used.filter(id => !list.includes(id)); left = list; }
    const id = left[Math.floor(roll() * left.length)];
    (seen[kind] ??= []).push(id);
    write(seen);
    return id;
  }
  const allowed = (s, list) => list.filter(e => !e.born || e.born.includes(origin(s))).map(e => e.id);

  function swap(s) {
    if (s.pending === "as_lastnight") s.pending = next(s, "last", allowed(s, LAST));
    else if (s.pending === "fn_resolve") { if (s.lastNight) s.pending = "wk_" + s.lastNight; }
    else if (s.pending === "sl_return" && !s.unranked) s.pending = next(s, "home", allowed(s, HOME));
  }
  Hooks.on("draw", (s, ev) => { if (ev.id.startsWith("ln_")) s.lastNight = ev.id.slice(3); });
  Hooks.on("choose", s => swap(s));

  const SPARK = "Something new is sitting under your ribs, small and cold and turning slowly. It's a power, and nobody else has got the same one. That's your {{gift}}. It wasn't free. Something has been taken for it, or it's going to be. That's your {{price}}, and you'll find out soon enough what it is.";
  const SPARK_AGAIN = [
    "Under your ribs your {{core}} is turning, the size of a cherry stone and very cold.",
    "You can feel your {{core}} turning when you breathe in. The {{gift}} came with it, and so did the {{price}}.",
    "There's a {{core}} under your ribs now. You keep putting your hand there, like someone checking for a wallet.",
  ];
  const WARDEN = "Something finishes turning under your ribs. You aren't {{r0}} any more. You're {{a r1}}: your {{gift}} has grown a new power, and you'll live to about a hundred and forty if nothing kills you. There's a lot that will try.";
  const WARDEN_AGAIN = "Something finishes turning under your ribs. You're {{a r1}}.";
  Hooks.on("text", (str, s) => !str || str.indexOf("{") < 0 ? str : str
    .replace("{spark}", () => Lexicon.text(s.newcomer ? SPARK : SPARK_AGAIN[(s.eventCount ?? 0) % SPARK_AGAIN.length]))
    .replace("{warden}", () => Lexicon.text(s.unranked ? WARDEN : WARDEN_AGAIN)));
  /* The steps that every life has: the same card, but not the same words. Which
     one is kept in the life, and is never the one that this device saw last. */
  const STEP = {
    "told home": [
      "{home} is in the middle of cooking. She makes you turn round, twice, with the spoon in her hand.\n\n\"You don't look any different,\" she says. Then she sees the clock in the hall. It has stopped, and so has the one in the kitchen, and so has her watch.",
      "{home} is asleep in the chair with the lamp on. You put a blanket over her. You've lifted the chair off the floor, with her in it, before you notice.\n\n\"Put me down,\" she says, with her eyes shut. \"Was it bad?\" You put her down. You say that it was a bit bad.",
      "{home} asks if you'll live longer now. You tell her how long. She does the sum on the back of an envelope, and then she turns the envelope over.\n\n\"Well, somebody will have to teach you how to iron,\" she says. \"You can't go three hundred years like that.\"",
      "The door's locked. You turn the key, and it comes off in your hand, and then the handle does, and then the door.\n\n{home} is standing in the hall behind it with an umbrella over her shoulder, ready to hit somebody. She looks at you. She looks at the door. \"You passed, then,\" she says.",
    ],
    "told nobody": [
      "It takes them nine days to notice. A child's ball has gone under a parked car, and you pick the car up to have a look.",
      "You do four night shifts. On the fifth, the radio says that {{a r2}} would be useful, if anybody knows where to find one. There's a silence. \"It's me,\" you say. \"Sorry. I meant to mention it.\"",
      "It's the canteen that finds out. You've had six breakfasts and you're looking at a seventh. The woman with the ladle leans over and looks at your wrist. She doesn't say a word to anybody, but from then on there's an extra plate.",
    ],
    "new hands": [
      "They feel like somebody else's. You close them round a rock as big as a pram, and it breaks into crumbs.\n\nYou're there until it gets dark. Then you have to work out how to do up your buttons.",
      "You jump, to see. You come down on the roof of a bus shelter two streets away. There's a man under it with a newspaper, and he folds it up.\n\n\"Is the 14 still running?\" he says. You can see over all the houses from there. You tell him that it's just turned the corner.",
      "You call your {{gift}} as you always do, and it comes from much further down. All the birds in the street go up at once. When it's quiet again there's a crack in the road, as long as you are, and it has frost in it.\n\nYou put a cone next to it before you go home.",
    ],
    "down the well": [
      "The rope burns your hands. At the bottom there's a light, and you let go.",
      "Somebody behind you says good luck, and then says it again, because the first time came out as a squeak. You go in feet first.",
      "There are steps for the first hundred metres. After that there are holes for your hands. After that you can hear the others breathing above you, and nobody has said a word for an hour.",
      "You've tied your boots on with string, twice round. It's what you're looking at when the edge goes: your own two feet, and nothing under them.",
    ],
    "leaving the keys": [
      "You leave your keys with a neighbour and tell them it might be a while.",
      "You turn the gas off. You turn it back on, make some coffee, drink it standing up, and turn it off again. Then you go.",
      "You've written a letter, in case. You read it again at the edge. It's mostly about the boiler. You put it under a stone, and climb down.",
    ],
  };
  Hooks.on("text", (str, s) => !str || !s || str.indexOf("{") < 0 ? str
    : str.replace(/\{([a-z ]+)\}/g, (all, k) => STEP[k] ? Engine.told(Lexicon.text(STEP[k][(s.steps ??= {})[k] ??= other(s, k)]), s) : all));
  function other(s, k) {
    const seen = read(), last = s.seed == null ? seen.steps?.[k] : null, n = STEP[k].length;
    const i = last == null ? Math.floor(roll() * n) : (last + 1 + Math.floor(roll() * (n - 1))) % n;
    if (s.seed == null) write({ ...seen, steps: { ...seen.steps, [k]: i } });
    return i;
  }

  /* What a Price looks like when it arrives in the middle of something. */
  const MOMENT = {
    sleepless: "Everything goes slow and far away, as it does after five nights without sleep. The edges of the room start to breathe.",
    tether: "There's a pain in your side, and it isn't yours. Somebody a long way off has just been hurt, and you know who.",
    hunger: "Your {{core}} turns over like an empty stomach. You can smell the Essence in everybody around you, and it smells like bread.",
    debt: "You feel something being taken. It's a small thing, this time. You can't remember when your birthday is.",
    silence: "You reach inside for your {{gift}}, just to check, and there's nobody home. It's like putting your foot on a stair that isn't there.",
    mark: "The dogs outside start barking, one street after another. They've smelled something coming this way, and it has smelled you.",
    witness: "Across the crowd there's an old man with his hand on his chest, and your head turns to him by itself, and it won't turn back.",
    echoing: "An old scar on your leg pulls, like a hook. You've taken two steps towards the place where you got it before you can stop.",
    unasked: "Something's stuck in your throat, and you can't breathe. All you'd have to do is ask for help. Your mouth opens, and closes again.",
    ledgered: "You start counting. Who paid for the last round, who saved whom, who never said thank you. It gets louder and louder, and it won't add up.",
    forewarned: "You see it again: the floor, the light, your own hand lying there open. It has never been this clear. The wallpaper's nearly right.",
    unhoused: "You were here last night, too. Your skin has worked that out before you have, and it wants to leave by the nearest window.",
    first: "Your arm shoots out. You're holding somebody's wrist, very hard, and you've got no idea why.",
    unspent: "Your {{gift}} goes quiet and closes its hand on something. It's keeping back a part of you again, and it won't say what for.",
  };
  Hooks.on("text", (str, s) => str && s && str.includes("{price moment}")
    ? str.replace("{price moment}", () => Lexicon.text(MOMENT[s.flaw] ?? MOMENT.silence)) : str);
  /* quiet-years.js fills a condition; here one can sit inside another, so
     the outer ones are filled once the inner ones are gone. */
  const COND = /\{\?(\w+):([^|{}]*)\|([^{}]*)\}/;
  Hooks.on("text", (str, s) => {
    while (str && s && COND.test(str)) str = str.replace(COND, (_, flag, yes, no) => s.flags.includes(flag) ? yes : no);
    return str;
  });

  /* A personal check, as in quiet-years.js: need 4 is 70%, 5 is 60%. */
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });

  const last = e => ({ scripted: true, days: 3, title: "The Last Hour Awake", ...e, choices: e.choices.map(c => fall(c)) });
  /* Whatever you choose, you fall asleep. */
  const fall = c => into(c, { nightmare: "first" });
  const wake = e => ({ scripted: true, days: 0, ...e, choices: e.choices.map(c => up(c, { awardFlaw: true, chapter: "sleeper", conquered: true }, "sleeper")) });
  const back = e => ({ scripted: true, days: 0, ...e, choices: e.choices.map(c => up(c, { rank: 1, chapter: "awakened", stats: { essence: 4, renown: 2 } })) });
  function into(b, fx, flag) {
    const e = { ...b.effects, ...fx };
    if (fx.stats) { e.stats = { ...fx.stats }; for (const [k, v] of Object.entries(b.effects?.stats ?? {})) e.stats[k] = (e.stats[k] ?? 0) + v; }
    if (flag) e.flags = { ...b.effects?.flags, add: [...(b.effects?.flags?.add ?? []), flag] };
    return { ...b, effects: e };
  }
  const up = (c, fx, flag) => c.check ? { ...c, success: into(c.success, fx, flag), failure: into(c.failure, fx, flag) } : into(c, fx, flag);

  /* ======================= THE LAST HOUR AWAKE ======================= */
  const LAST = [
last({
  id:"ln_bus", born:["town", "tents"],
  text:"You're on the number nine, upstairs at the front, when your head gets heavy. People have seen your wrist. The seats around you have emptied, because everybody knows what opens in the place where somebody like you dies.\n\nOne man stays. He's about sixty and he has a bag of leeks on his knees. \"Well,\" he says. \"Is it now?\"\n\nYou think it's now.",
  choices:[
    { label:"Give him a number, and ask him to ring it.", effects:{ stats:{ tether:1, willpower:1 }, flags:{ add:["ln_rang"] } },
      text:"He writes {home}'s number on a leek, because he has no paper. He reads it back to you twice. The second time, you're too far away to say yes." },
    { label:"Ask him to get everybody off the bus.", effects:{ stats:{ renown:2, willpower:1 }, flags:{ add:["ln_cleared"] } },
      text:"He has a voice like a gym teacher. You hear him going down the stairs with it. The bus tilts as they all get off on one side.\n\nThen somebody comes back up, slowly, and sits down again next to you. You can smell leeks." },
    { label:"Say no, you're only tired, and lean on the window.", effects:{ stats:{ cunning:2 }, flags:{ add:["ln_alone"] } },
      text:"\"Right you are,\" he says. He gets off at the next stop. From the pavement he looks up at you, and he takes his hat off." },
  ],
}),
last({
  id:"ln_chair", born:["town", "tents"],
  text:"Somebody has to sit with you, that's the law. If you die in there, {{a rift}} opens in the bed, and somebody has to ring the bell.\n\n{HomeRole} has put a kitchen chair next to you. {home} has the bell in her lap, and under the bell, where she thinks you can't see it, she has the big hammer from the cupboard.\n\nSometimes what wakes up isn't the person who went to sleep.",
  choices:[
    { label:"Agree on a question that only you could answer.", hint:"So that she can be sure.", effects:{ stats:{ cunning:1, tether:1 }, flags:{ add:["ln_question"] } },
      text:"You think about it together for so long that you both start laughing. In the end it's what you did with the neighbour's tortoise.\n\nYou fall asleep before she has finished being angry about the tortoise." },
    { label:"Tell her that if it isn't you, she mustn't wait.", effects:{ stats:{ willpower:3 }, flags:{ add:["ln_hammer"] } },
      text:"\"I know what it's for,\" says {home}. She moves the bell to the floor and puts the hammer on top of the blanket, where you can both see it.\n\nIt's easier after that. She tells you about her day." },
    { label:"Take the hammer away from her.", effects:{ stats:{ tether:2, vitality:1 }, flags:{ add:["ln_nohammer"] } },
      text:"She doesn't let go at first. Then she does, and you push it under the bed with your foot.\n\n\"If it isn't you, I don't care what it does,\" she says. You're not supposed to hear that. You're nearly gone." },
  ],
}),
last({
  id:"ln_baths", born:["town", "tents"],
  text:"The city makes its {{novices}} sleep in the old swimming baths. Forty beds on the bottom of an empty pool, and soldiers around the edge, looking down.\n\nAn orderly ties a label to your toe and asks how to spell your name. In the next bed there's a boy called Ennis. He's fifteen, they've never had one so young, and he has kept his shoes on.\n\n\"Does it hurt?\" he says.",
  choices:[
    { label:"Tell him everything you know about {{trials}}.", hint:"Perception. You have about ten minutes.",
      check: self("perception", 5),
      success:{ text:"There's one monster. Something in that place is broken. Find out what, before you do anything brave. You make him say it back to you.\n\n\"One monster,\" says Ennis. \"Something's broken. Nothing brave.\" He's still saying it when you go.", effects:{ stats:{ perception:1, tether:1 }, flags:{ add:["ln_ennis_lives"] } } },
      failure:{ text:"You start in the wrong place, and then you have to go back and explain. You get as far as the monster. His eyes are closing. \"And then what?\" says Ennis. \"What do I do about it?\"\n\nYou hear yourself saying something. It isn't an answer.", effects:{ stats:{ willpower:1 }, flags:{ add:["ln_ennis_dies"] } } } },
    { label:"Say that it doesn't hurt, and hold his hand.", effects:{ stats:{ tether:2 }, flags:{ add:["ln_ennis_dies"] } },
      text:"You have to lean right out of your bed to reach. His hand is very hot.\n\n\"You're lying,\" says Ennis. He doesn't let go, though. He goes first." },
    { label:"Turn over. You need this hour for yourself.", effects:{ stats:{ willpower:2, perception:1 }, flags:{ add:["ln_ennis_dies", "ln_turned_over"] } },
      text:"You go through your plan with your face to the tiles. There's a depth marked on them, in blue: 1.8 m.\n\nBehind you he asks the person on the other side. She's already asleep." },
  ],
}),
last({
  id:"ln_queue", born:["town", "tents"],
  text:"There's a number to ring if you've been {{chosen}}. You've been listening to the music for two hours and ten minutes. It's eight bars of a waltz, on a toy piano.\n\n\"You are number. Thirty. One. In the queue,\" says the phone.\n\nYou're sitting on the kitchen floor, and it's getting difficult to hold your head up.",
  choices:[
    { label:"Stay on the line.", effects:{ stats:{ willpower:3 }, flags:{ add:["ln_held"] } },
      text:"You put the phone between your ear and the cupboard, so that it can't fall.\n\n\"You are number. Thirty.\"" },
    { label:"Hang up, and ring the first person you think of.", effects:{ stats:{ tether:2 }, flags:{ add:["ln_friend"] } },
      text:"It's someone you haven't spoken to since a stupid argument about a bicycle. They pick up on the first ring.\n\n\"I heard,\" they say. \"I've been sitting here. I didn't know if I was allowed to ring.\"" },
    { label:"Write a note for whoever finds you.", effects:{ stats:{ cunning:1, perception:1 }, flags:{ add:["ln_note"] } },
      text:"MARKED, NOT DRUNK. DO NOT MOVE. IF THE AIR BEHIND ME LOOKS WRONG, RUN. Then there's a lot of paper left, so you add: The plant needs water on Sundays." },
  ],
}),
last({
  id:"ln_barber", born:["town", "house"],
  text:"You wanted to look like yourself, if anybody has to identify you. So you're in the barber's chair, with half of your hair cut, when the scissors start to sound very far away.\n\nThe barber is called Osman. He sees your wrist in the mirror, and he sees your eyes. He has two customers waiting behind him with magazines.",
  choices:[
    { label:"Ask him to finish the other half, whatever happens.", effects:{ stats:{ willpower:2, renown:1 }, flags:{ add:["ln_haircut"] } },
      text:"\"I've never sent anybody out with half,\" says Osman. He's very offended. The scissors start again.\n\nIt's the last thing you hear, and it's a good sound." },
    { label:"Tell him to send the others home and lock the door.", hint:"He'd be locking himself in with you.", effects:{ stats:{ perception:1, vitality:1 }, flags:{ add:["ln_locked"] } },
      text:"The bell on the door rings twice, and then the key turns. He locks it from the inside.\n\nYou try to tell him that this isn't what you meant. \"It's my shop,\" says Osman, and he turns the sign round." },
    { label:"Pay him now. Leave a ridiculous tip.", effects:{ stats:{ cunning:1, renown:2 }, flags:{ add:["ln_tip"] } },
      text:"You put everything you have on the shelf, next to the combs. You won't need it in there.\n\n\"That's nine haircuts,\" says Osman. \"I'll hold you to it.\" He writes your name in his book, nine times, one under the other." },
  ],
}),
last({
  id:"ln_laundry", born:["town", "tents"],
  text:"It's one in the morning, and the only other person in the laundrette has a fingerprint on her wrist too. You both see it at the same time. You both pull your sleeves down.\n\nHer name is Nadia Kovar. She's washing everything she owns, so that nobody else has to do it. \"Bet I go before you do,\" she says.",
  choices:[
    { label:"Promise each other to tell the family, if only one of you wakes up.", effects:{ stats:{ tether:1, willpower:1 }, flags:{ add:["ln_promise"] } },
      text:"She has a brother, Luka, who mends violins on Tanner Street. You tell her who you have. You write the addresses on each other's arms, under the mark.\n\nYou lose the bet. She's asleep before the pen is dry." },
    { label:"Teach her a card game, and cheat.", hint:"Cunning. She has washed the only pack.", check: self("cunning", 4),
      success:{ text:"She catches you on the fourth hand. She's delighted. It turns out that she has been cheating since the first one.\n\nYou play until the cards fall out of your fingers.", effects:{ stats:{ cunning:3 }, flags:{ add:["ln_cards"] } } },
      failure:{ text:"You both keep losing count. She reads the washing instructions on a jumper out loud, very seriously, like a poem, and that's what you go to sleep to.", effects:{ stats:{ tether:1 }, flags:{ add:["ln_cards"] } } } },
    { label:"Fold her washing for her. She's falling asleep.", effects:{ stats:{ tether:1, perception:1 }, flags:{ add:["ln_folded"] } },
      text:"She has eleven odd socks. You put them in pairs anyway, by how much they'd get on.\n\nYou're holding the last one when your own head goes down." },
  ],
}),
last({
  id:"ln_portrait", born:["house"],
  text:"In your family it's done in the great hall, lying down, in front of everybody. The candles are lit. The relatives are in evening dress, and somebody's stomach is making a noise.\n\nA painter called Ottoline Vane has put her easel at your feet. If you don't wake up, they'll want a portrait, and she only has you until then. \"Try to look noble,\" says your uncle.",
  choices:[
    { label:"Tell her to paint you laughing.", effects:{ stats:{ renown:1, willpower:1 }, flags:{ add:["ln_laughing"] } },
      text:"\"I need a reason,\" says Ottoline, with a brush in her teeth. So your little cousin makes the noise that your uncle makes when he sits down.\n\nThe last thing you see is your uncle's face. It's a very good reason." },
    { label:"Lie still, and do it properly.", effects:{ stats:{ willpower:3 }, flags:{ add:["ln_noble"] } },
      text:"You've seen forty of these on the walls. You know how to hold your chin. You think about something else while it gets darker, as they all must have done.\n\n\"That's it,\" says the painter quietly. She sounds sorry." },
    { label:"Send them all out, except the painter.", hint:"It has never been done.", effects:{ stats:{ cunning:1, vitality:1, renown:-1 }, flags:{ add:["ln_private"] } },
      text:"Your great-aunt is the last to go, and she goes backwards. The big door shuts.\n\nIt's quiet. You take your shoes off. \"Is it all right if I sing?\" asks Ottoline Vane. \"I do, when I work.\"" },
  ],
}),
  ];

  /* ======================= WAKING UP ======================= */
  const WOKE = [
wake({
  id:"wk_bus", title:"The Depot",
  text:"You wake up upstairs at the front of the number nine. It's night. The bus is standing in a row of other buses, and all the lights are off. You're alive.\n\n{spark}\n\n{?ln_rang:At the back, {home} is asleep across two seats in her coat, with a leek in her hand.|{?ln_cleared:The man with the leeks is still in the next seat, snoring. He has put his scarf round your neck.|There's a sheet of paper pinned to your coat. DO NOT MOVE. MARKED. SHOUT IF ALIVE. DRIVER.}}",
  choices:[
    { label:"Shout.", effects:{ stats:{ renown:1, vitality:1 } },
      text:"It comes out as a croak, and then as a proper shout. Torches come on, one after another, all down the yard. Eleven drivers have been sitting in the canteen all night with the door open, listening for that.\n\nBy the end of the week you've found out what your {{price}} is." },
    { label:"Sit there a little longer, and look at the buses.", effects:{ stats:{ willpower:2 } },
      text:"There's frost on their roofs, and a cat going from one to the next. You'd never noticed how much there is to look at in a bus depot.\n\nOver the next days you notice something else as well, and you learn what your {{price}} is." },
    { label:"Drive the bus home.", hint:"Cunning. How hard can it be?", check: self("cunning", 5),
      success:{ text:"You only hit one thing, and it was a hedge. You park it across four spaces outside your door and leave the hazard lights on.\n\nNobody ever sends you a bill. The {{price}} you do get is of a different kind, and by the weekend you know which.", effects:{ stats:{ cunning:2, renown:1 } } },
      failure:{ text:"It's in reverse. You go very slowly through the wall of the canteen, where eleven drivers are waiting to hear if you've lived.\n\nThey're so pleased that it takes them some time to be angry. By then you've begun to notice your {{price}}.", effects:{ stats:{ renown:2, cunning:-1 } } } },
  ],
}),
wake({
  id:"wk_chair", title:"Is It You?",
  text:"The first thing you see is the hammer. The second is {home}, holding it in both hands, over your face. She hasn't slept. Her arms are shaking.\n\nYou're alive. {spark}\n\n\"Say something,\" says {home}.",
  choices:[
    { label:"Tell her about the tortoise.", requires:{ flags:{ any:["ln_question"] } }, effects:{ stats:{ tether:2, cunning:1 } },
      text:"\"I painted it,\" you say. \"I painted it to look like a pie, and he nearly...\"\n\nThe hammer goes through the bedside table. She's holding your head so hard that your ear hurts. It's a few days before either of you notices that something else came back with you, and that it's your {{price}}." },
    { label:"Say, \"Your arms must hurt.\"", effects:{ stats:{ tether:1, perception:1 } },
      text:"She looks at her arms. She looks at you for a long time, first at one eye and then at the other.\n\n\"They do,\" says {home}, and she puts it down, and then she has to sit on the floor. She keeps watching you all week. That's how you both find out what your {{price}} is." },
    { label:"Say nothing. Hold out your wrist, and let her decide.", hint:"Willpower. It could go either way.", check: self("willpower", 4),
      success:{ text:"She puts two fingers on it and counts, moving her lips. She gets to a hundred.\n\n\"A thing wouldn't have waited,\" says {home}. She makes you eggs. You find out about your {{price}} halfway through the third one.", effects:{ stats:{ willpower:3, tether:1 } } },
      failure:{ text:"She hits the pillow next to your head. There are feathers everywhere. You both scream, and it turns out that you scream exactly like yourself.\n\nShe never quite forgives you for that. By the weekend you both know what your {{price}} is.", effects:{ stats:{ vitality:-1, tether:1 } } } },
    { label:"Ask what day it is.", effects:{ stats:{ willpower:1 } },
      text:"\"Thursday,\" says {home}. \"You've been gone since Monday.\" The hammer comes down slowly, a few inches at a time.\n\nShe tells everybody that she never doubted it for a second. She keeps the hammer by her bed. In those days you learn what your {{price}} is." },
  ],
}),
wake({
  id:"wk_baths", title:"The Next Bed",
  text:"You wake up on the bottom of the swimming pool, with a label on your toe. Of the forty beds, seven still have somebody in them. You're alive.\n\n{spark}\n\n{?ln_ennis_lives:In the next bed, Ennis is sitting up in his shoes, eating toast. \"One monster,\" he says with his mouth full. \"Something broken. I didn't do anything brave at all.\"|Where the next bed was there's a hole in the tiles, a metre wide and very neatly swept. Somebody has put his shoes together beside it.}",
  choices:[
    { label:"Ask him what was broken.", requires:{ flags:{ any:["ln_ennis_lives"] } }, effects:{ stats:{ tether:2, renown:1 }, flags:{ add:["th_ennis"] } },
      text:"\"The clock,\" says Ennis. \"It was the clock, the whole time! Everyone was hiding from the wrong thing.\" He gives you a piece of the toast.\n\nHe's going to be unbearable. In the next days you compare {{prices}}, and argue about whose is worse." },
    { label:"Ask for the shoes.", requires:{ flags:{ any:["ln_ennis_dies"] } }, hint:"Somebody has to take them to his family.", effects:{ stats:{ willpower:2, tether:-1 }, flags:{ add:["th_shoes"] } },
      text:"The orderly looks in his book. You're allowed to have them if you sign. They're size six, and he's written ENNIS inside, in biro, in case they got mixed up.\n\nYou put them on the shelf by your door. By then you've begun to understand your {{price}}, too." },
    { label:"Take the label off your toe and keep it.", effects:{ stats:{ willpower:1, cunning:1 } },
      text:"They spelled your name wrong. You keep it for that reason, in the back of your wallet, for as long as you have a wallet.\n\nWithin a few days you know what your {{price}} is." },
    { label:"Go along the beds and see who else woke up.", effects:{ stats:{ perception:1, renown:1 } },
      text:"There's a woman crying with her whole face, and two brothers who can't stop shaking hands. A soldier comes down the ladder with a tray, though he isn't supposed to.\n\nNone of you wants to be the first to leave. Most of you find out about your {{prices}} right there." },
  ],
}),
wake({
  id:"wk_queue", title:"Number Two",
  text:"\"You are number. Two. In the queue,\" says the phone.\n\nYou're on the kitchen floor with your face stuck to the cupboard. It's light outside. You were in there for days, and here it has been one night. You're alive.\n\n{spark}\n\nThe waltz stops. \"Marked persons' helpline, this is Doreen,\" says a voice. \"Are you calling about a new mark?\"",
  choices:[
    { label:"Say, \"Not any more.\"", effects:{ stats:{ cunning:1, renown:1 } },
      text:"There's a pause. Then you hear a chair being pushed back, and Doreen shouting to a whole room, and the whole room cheering.\n\n\"We don't get many of those,\" she says when she comes back. She sends you a form. There's a box on it for your {{price}}, and by the time it arrives you can fill it in." },
    { label:"Tell her everything that happened in there.", effects:{ stats:{ willpower:1, tether:1 } },
      text:"It takes forty minutes, and there are people waiting. She doesn't hurry you once. At the end she asks if you've got any bread in the house, and tells you to eat some while she listens.\n\nShe's the first person who hears about your {{price}}, on Friday, when you ring again." },
    { label:"Ask her who number three is, and tell her to take them first.", hint:"Perception. There's someone breathing on the line.", check: self("perception", 5),
      success:{ text:"She puts you through to each other by accident. It's a man called Bertil, who is on his bathroom floor and has about five minutes. You tell him what you wish you'd known.\n\nHe rings the following week to say thank you, and what his {{price}} is. So you tell him yours.", effects:{ stats:{ perception:2, renown:2 } } },
      failure:{ text:"\"They've gone, love,\" says Doreen. \"They were there a minute ago.\"\n\nNeither of you says anything for a bit. Then she helps you with your form. The last box is for your {{price}}, and you have to ring her back about that.", effects:{ stats:{ willpower:2, tether:-1 } } } },
  ],
}),
wake({
  id:"wk_barber", title:"Nine Haircuts",
  text:"You wake up in the barber's chair, under a striped sheet. It's dark, and the sign is turned round. You're alive.\n\n{spark}\n\nIn the mirror your hair is finished. It's the best haircut you've ever had. Osman is asleep in the next chair, with his arms crossed and a broom across his knees, like a man with a rifle.",
  choices:[
    { label:"Wake him up and pay him.", effects:{ stats:{ renown:1, tether:1 } },
      text:"{?ln_tip:\"You've paid,\" says Osman, before he has opened his eyes. \"You have eight left.\"|\"On the house,\" says Osman, before he has opened his eyes. Then he opens them, and sees you, and has to go and look for something in the back.}\n\nHe's cutting your hair again a week later when he's the first one to notice your {{price}}." },
    { label:"Take the broom and sweep up.", effects:{ stats:{ willpower:1, vitality:1 } },
      text:"Your own hair is all over the floor, from before. It looks like it belongs to somebody younger.\n\nHe wakes up when you're nearly done, and lets you finish. You find out what your {{price}} is on the way home." },
    { label:"Look at your new self in the mirror for a while.", effects:{ stats:{ perception:2 } },
      text:"Same nose. Same ears. There's something about the eyes, but you can't say what it is, and when you lean closer it leans closer too.\n\nIt comes to you over the next few days, along with the {{price}}." },
  ],
}),
wake({
  id:"wk_laundry", title:"One Of The Machines Is Still Going",
  text:"You wake up with your cheek on a pile of warm washing. The lights are still on, and it's getting light outside. You're alive.\n\n{spark}\n\nNadia Kovar is sitting opposite, with her eyes shut and her hands in her lap. She's breathing, very slowly. There's nothing wrong with the air behind her yet.",
  choices:[
    { label:"Wait with her, however long it takes.", hint:"Willpower. If she dies, a {{rift}} opens right there.", check: self("willpower", 4),
      success:{ text:"You put coins in the machines so that it stays warm. You wait two days. People come in, look at the two of you, and take their washing somewhere else.\n\nOn the third morning she says, \"Told you I'd go first,\" without opening her eyes. By then you know your {{price}}. She finds hers on the bus home.", effects:{ stats:{ willpower:2, tether:2 }, flags:{ add:["th_nadia"] } } },
      failure:{ text:"You last until the evening. You only close your eyes for a minute. It's a cold draught that wakes you, and the chair in front of you is empty, and the wall behind it is starting to bend.\n\nYou get out. You ring the bell in the street until your hands bleed. You learn your {{price}} that same night.", effects:{ stats:{ vitality:-1, willpower:2, tether:-1 }, flags:{ add:["th_luka"] } } } },
    { label:"Go to Tanner Street and find her brother.", requires:{ flags:{ any:["ln_promise"] } }, effects:{ stats:{ tether:1, renown:1 }, flags:{ add:["th_nadia"] } },
      text:"The address on your arm has run a bit. Luka Kovar comes to the door with glue on his fingers. You bring him back at a run, and he sits down next to her and tells her off, without stopping, for a day and a half.\n\nShe wakes up to argue. Neither of them ever forgets it. You've found your {{price}} by then." },
    { label:"Put her washing in a bag, and leave quietly.", effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["th_luka"] } },
      text:"You fold the last jumper and put it on top. At the door you look back. One of the machines is still going round, with nothing in it.\n\nYou read about it on Wednesday, four lines, with the name of the street. You know what your {{price}} is by then." },
  ],
}),
wake({
  id:"wk_portrait", title:"Unfinished",
  text:"You wake up in the great hall. The candles have burned down and the relatives have gone to bed. You're alive.\n\n{spark}\n\nOttoline Vane is still painting. She doesn't look round. \"Don't move,\" she says. \"I'm on the hand.\" {?ln_laughing:On the canvas you're laughing so hard that you've nearly come off the edge of it.|{?ln_noble:On the canvas you look exactly like all the others, except that she hasn't been able to finish the eyes.|She has painted your bare feet, very carefully, both of them.}}",
  choices:[
    { label:"Stay still until she's finished the hand.", effects:{ stats:{ willpower:2 } },
      text:"It takes an hour. She talks to you the whole time, about varnish. It's the most peaceful hour you've ever spent in that hall.\n\nThe family finds you both at breakfast. In the next days they find out what your {{price}} is as well, and they aren't kind about it." },
    { label:"Ask her to leave it unfinished.", effects:{ stats:{ cunning:1, renown:1 }, flags:{ add:["th_portrait"] } },
      text:"She puts the brush down and thinks about it. Then she turns the painting to the wall and writes your name on the back, and after the name a dash, and after the dash nothing.\n\nBy the end of the week you know your {{price}}. It isn't in the painting." },
    { label:"Get up, ring the dinner gong, and wake the whole house.", effects:{ stats:{ vitality:2, renown:1 } },
      text:"They come down in their nightclothes, forty of them, with swords and candlesticks. Your little cousin gets to you first and nearly knocks you over.\n\nYour great-aunt says that it wasn't necessary. She's crying when she says it. Your {{price}} shows itself a few days later, in the middle of dinner." },
  ],
}),
  ];

  /* ======================= BLACK NOON ======================= */
  const noon = e => ({ chapter:"sleeper", weight:40, days:180, requires:{ flags:{ none:["went_solstice"] } }, title:"{{Noon}}", ...e,
    choices: e.choices.map(c => up(c, { solstice: true }, "went_solstice")) });
  const NOON = [
noon({
  id:"nn_stadium",
  text:"The city asks its {{r0s}} to come to the football stadium. Somebody has worked out that if you lie close together, you might land close together. Nobody has worked out if it's true.\n\nThere are two hundred and fourteen of you on the grass, in rows. A woman with a loudhailer reads out the letters. It's four minutes to twelve, and the light is going brown.",
  choices:[
    { label:"Take the hand of whoever is on your left.", effects:{ stats:{ tether:1, willpower:1 }, flags:{ add:["nn_hand"] } },
      text:"It's a big, dry hand. \"Tibor,\" says its owner, looking at the sky. \"Row M.\" You tell him your name. You're both holding on much too hard.\n\nThen the grass is gone, and so is the hand." },
    { label:"Swap places, so that you're next to the gate.", hint:"Cunning. The soldiers have orders.", check: self("cunning", 4),
      success:{ text:"You land forty steps from the others, on your own, on higher ground. You can see all of them. So can everything else. But not you.", effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["nn_gate"] } } },
      failure:{ text:"A soldier walks you back to your row, quite kindly. You're still arguing when the sun goes out, and you land in the middle of a sentence.", effects:{ stats:{ renown:1 } } } },
    { label:"Get up and tell a joke. Somebody has to.", hint:"In front of two hundred and thirteen people.", effects:{ stats:{ renown:3, vitality:-1 }, flags:{ add:["nn_joke"] } },
      text:"It's the one about the priest and the ladder. You can hear the laugh starting in row A and coming towards you.\n\nIt's halfway across the pitch when the light goes. You never find out if row Z got it." },
  ],
}),
noon({
  id:"nn_hands",
  text:"You can only take what you're holding. Everybody knows that. Two years ago a man held on to his dog, and it worked, and nobody likes to talk about it.\n\nYou're sitting on the edge of your bed with your boots on. At twelve o'clock the sun will go out. There are three things on the blanket, and you've only got strength for one of them.",
  choices:[
    { label:"Twenty metres of rope.", effects:{ stats:{ perception:1, vitality:2 }, flags:{ add:["nn_rope"] } },
      text:"You wrap it twice round your wrist. The light in the window turns grey, then brown, then goes out.\n\nWhen there's ground under your feet again, the rope is still there. It weighs a lot more in the {{farside}}." },
    { label:"Bread, cheese, and the big bottle of water.", effects:{ stats:{ vitality:3 }, flags:{ add:["nn_bread"] } },
      text:"You look like somebody who's going on a picnic. You're hugging the bag with both arms when the window goes dark.\n\nThe bread is still warm when you land. For a moment it's the only thing there that smells of anything." },
    { label:"The photograph.", hint:"It weighs nothing, and it's no use at all.", effects:{ stats:{ willpower:3, tether:1 }, flags:{ add:["nn_photo"] } },
      text:"It's the one where {home} has her eyes shut. She hates it.\n\nThe street goes silent. You hold on to it with both hands, like a tray, and the floor goes away." },
  ],
}),
noon({
  id:"nn_roof",
  text:"People rent out their roofs for {{Noon}}. There are families up here with blankets and little cardboard glasses, waiting to watch the sun go out. A man is selling hot wine.\n\nThen a child sees your wrist, and it gets quiet, and there's suddenly a lot of room around you. You only came up because you wanted to see it, too.",
  choices:[
    { label:"Show the children your mark, and let them touch it.", effects:{ stats:{ tether:1, renown:1 }, flags:{ add:["nn_children"] } },
      text:"\"It's warm,\" says a girl called Paulina. She keeps her finger on it. \"Are you scared?\" You tell her the truth. She says that she's scared of the dentist.\n\nHer finger is still there when the sun goes out. Then there's only the cold." },
    { label:"Buy a cup of wine and watch the sky.", effects:{ stats:{ willpower:2, perception:1 }, flags:{ add:["nn_watched"] } },
      text:"A black edge comes across the sun, very slowly, like a coin being pushed. In the last second you see a line in it, and then another, going round and round.\n\nIt looks exactly like the one on your wrist. Then you aren't on the roof any more." },
    { label:"Ask them to turn round. You don't want to be watched.", effects:{ stats:{ cunning:1, vitality:1 }, flags:{ add:["nn_turned"] } },
      text:"They do. All of them, even the man with the wine. Sixty people with their backs to the best view in the city.\n\nWhen the light comes back they'll turn round again, and there'll be a cup standing where you were." },
  ],
}),
noon({
  id:"nn_boiler",
  text:"It's ten to twelve. You're dressed, you're packed, you're sitting by the phone, and it rings. It's {home}, and she wants to talk about the boiler.\n\nIt's making the noise again. The man came, and he said it was the pump, and she told him that it wasn't the pump last time. She knows exactly what time it is. She's talking a bit too fast.",
  choices:[
    { label:"Talk about the boiler.", effects:{ stats:{ tether:2, willpower:1 }, flags:{ add:["nn_boiler"] } },
      text:"You ask what sort of noise. She does the noise. You tell her to turn the little valve on the left, and she goes to look, and she puts the phone down on the shelf.\n\n\"It's stopped!\" you hear, from the other room. Then the window goes dark, and you're holding nothing." },
    { label:"Tell her where you've put the important papers.", effects:{ stats:{ cunning:2 }, flags:{ add:["nn_papers"] } },
      text:"\"Second drawer,\" you say. \"Under the tea towels.\" She doesn't answer. You can hear the boiler.\n\n\"I won't need them,\" says {home}. \"Don't you dare make me look in that drawer.\" You're about to promise. You don't get the time." },
    { label:"Hang up before noon, so she doesn't hear it happen.", effects:{ stats:{ willpower:3, tether:-1 }, flags:{ add:["nn_hungup"] } },
      text:"\"I have to go now,\" you say. \"It's the pump.\"\n\nYou put the receiver down with two minutes left, and you spend them looking at it. It starts to ring again just as the light goes." },
  ],
}),
noon({
  id:"nn_rope_team",
  text:"There's a group that meets in the back of a climbing shop. There are six of them, all {{r0}}, and they have a theory: if you're tied together when the sun goes out, you'll arrive tied together.\n\nA thin, very serious girl called Maret Cobb is holding out the end of the rope to you. \"Five is a bad number,\" she says. \"Seven is all right.\"",
  choices:[
    { label:"Tie yourself in.", effects:{ stats:{ tether:1, vitality:1, willpower:1 }, flags:{ add:["nn_tied"] } },
      text:"She checks your knot, and then makes you check hers. At twelve everything goes, all at once.\n\nWhen you can see again there's a rope round your waist, three feet long, cut as clean as with a razor. You're alone. A very long way off you can hear somebody shouting numbers, one to seven, and stopping after three." },
    { label:"Tie yourself in, with a knot that you can pull open.", hint:"Cunning. She's looking at your hands.", check: self("cunning", 5),
      success:{ text:"She doesn't notice. It doesn't matter. When you land there's only a bit of rope, cut clean, with your clever knot still in it.\n\nYou think about her face anyway.", effects:{ stats:{ cunning:3 }, flags:{ add:["nn_slip"] } } },
      failure:{ text:"\"That's a slip knot,\" says Maret Cobb. She isn't angry. She unties you and moves the others up by one. \"Six, then.\"\n\nYou're standing next to them, tied to nothing, when the light goes out.", effects:{ stats:{ willpower:1, tether:-1 }, flags:{ add:["nn_slip"] } } } },
    { label:"Say no, and wish them luck.", effects:{ stats:{ perception:2 }, flags:{ add:["nn_untied"] } },
      text:"\"Everyone says that it can't hurt,\" you tell her. \"What if something gets hold of the other end?\"\n\nMaret Cobb looks at the rope for a while. She ties it anyway, but she puts a knife in everybody's hand." },
  ],
}),
  ];

  /* ======================= COMING HOME ======================= */
  const HOME = [
back({
  id:"hm_late", title:"Three Weeks Late",
  text:"You fall out of the Crossing into a car park with nobody in it. {{Noon}} was three weeks ago. Everyone who was coming back has come back, and they've taken the tents down.\n\n{warden}\n\nThere's a wall for the others, across the road. The names are fresh. A stonemason is sitting under it on an upturned bucket, eating his lunch, and next to his head, quite nicely done, is yours.",
  choices:[
    { label:"Ask him to take it off again.", effects:{ stats:{ willpower:1 } },
      text:"\"I can't take it off,\" says the mason. \"It's stone.\" He chews. \"I can add something.\"\n\nSo now it's your name, and after it, in smaller letters: CAME BACK LATER. People leave flowers there anyway. They seem to think it's a comfort." },
    { label:"Leave it there. It might be useful to be dead.", effects:{ stats:{ cunning:3, renown:-1 }, flags:{ add:["hm_on_wall"] } },
      text:"You share his sandwich and ask him to forget your face. For about a month you get no letters, no visits and no bills.\n\nThen somebody from the office works it out. They're very annoyed about the bills." },
    { label:"Read the other names.", effects:{ stats:{ tether:1, perception:1 } },
      text:"There are a hundred and ninety. {?nn_hand:Row M has nine, and one of them is Tibor.|{?nn_tied:There are five from the climbing shop, one under the other, and M. Cobb is not one of them.|You know more of them than you expected to.}}\n\nThe mason waits until you've got to the end. Then he gives you the chisel, and shows you how to hold it, and lets you straighten the last letter of the last one." },
  ],
}),
back({
  id:"hm_aisle", title:"Aisle Nine",
  text:"The Crossing lets go of you in a supermarket. You come out through the door of a freezer, on your hands and knees, with frost on your eyebrows and something else's blood down your front.\n\n{warden}\n\nThere are about twenty people in the aisle with their trolleys. Nobody moves. The music is still playing. You've knocked over a pyramid of tinned peas.",
  choices:[
    { label:"Start picking up the peas.", effects:{ stats:{ willpower:1, tether:1 } },
      text:"You've put back four tins when an old lady gets down on her knees next to you, with some difficulty, and hands you the fifth. Then everybody's doing it.\n\nThe pyramid's better than it was before. They let you keep a tin. The manager takes your name and the number where you can be reached at night." },
    { label:"Ask if somebody could lend you a phone.", effects:{ stats:{ tether:2 }, flags:{ add:["hm_rang"] } },
      text:"Eleven people hold out eleven phones. You ring {home}. {?nn_boiler:\"It's stopped,\" she says, before you can say anything. \"The boiler. It's been fine ever since.\" Then she can't talk any more.|She picks up and doesn't say hello. She just breathes. So you say it first.}\n\nThe whole aisle is pretending to read labels." },
    { label:"Eat something. Anything. Now.", effects:{ stats:{ vitality:3 } },
      text:"{?nn_bread:The bread ran out on the second day. You've been thinking about cheese for eleven.|You've eaten nothing for eleven days that you want to remember.}\n\nYou sit down on the floor of aisle nine and eat a whole chicken, with your hands. The cashier comes over and scans it, very gently, while you're holding it. \"It's half price today,\" she says." },
  ],
}),
back({
  id:"hm_net", title:"The Catch",
  text:"You come home through the bottom of the sea. There's a green light above you, and you kick towards it, and then there's a net all round you, full of herring, going up.\n\n{warden}\n\nYou land on the deck of a fishing boat called the Second Marriage. The skipper is a small, wide woman called Magda Ruiz. She looks at the fish, and she looks at you.\n\n\"You're not in season,\" she says.",
  choices:[
    { label:"Stay on until the hold is full. You owe her a net.", effects:{ stats:{ vitality:2, willpower:1 }, flags:{ add:["hm_magda"] } },
      text:"Nine days. You can pull a full net on your own now, which surprises both of you. You sleep on a pile of rope and don't dream at all.\n\nWhen you come into harbour there's a man with a clipboard on the quay, asking for your name. Magda tells him to wait until you've finished with the crates." },
    { label:"Ask her to radio the coast.", effects:{ stats:{ tether:1, renown:1 } },
      text:"She lets you hold the thing yourself. You say your name, and then you say it again, and then the radio is full of people, all the way down the coast, passing it from boat to boat.\n\nBy the time you get in they're standing on the harbour wall. You don't know any of them." },
    { label:"Ask what the boat is called after.", hint:"Perception. She has been waiting for somebody to ask.", check: self("perception", 4),
      success:{ text:"The first one is still down there, with his boat. \"He'd have liked you,\" says Magda. \"He never caught anything interesting.\"\n\nYou tell her about the light under the water, and which way it was shining from. She writes it down on the back of a chart, and never says what for.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["hm_magda"] } } },
      failure:{ text:"\"After my second marriage,\" says Magda Ruiz.\n\nThe rest of the crew laughs until the net has to be tied off. Somebody gives you a jumper. It smells of herring, and you wear it for years.", effects:{ stats:{ vitality:1, tether:1 } } } },
  ],
}),
back({
  id:"hm_wrong", title:"The Wrong City",
  text:"You fall out of the Crossing onto your hands and knees, in the snow, in the wrong city. The street signs are in letters that you can't read. You're eleven hundred miles from home, and you've lost a shoe.\n\n{warden}\n\nA boy with a sledge has stopped to look at you. He says something. It sounds like a question.",
  choices:[
    { label:"Point at your wrist, and then at the sky.", effects:{ stats:{ tether:1, cunning:1 } },
      text:"He understands at once. He pats the sledge.\n\nHe pulls you through the whole town on it, shouting, and people come out of their houses. A woman gives you a shoe. It's a left one, and you needed a right. You wear it home." },
    { label:"Start walking. You'll find somebody who speaks your language.", hint:"Vitality. With one shoe.", check: self("vitality", 5),
      success:{ text:"It takes you nine weeks. You arrive with a beard's worth of dirt, eleven words of four languages, and legs like fence posts.\n\nThe man with the clipboard has already crossed you out. He uncrosses you. He has a special stamp for it.", effects:{ stats:{ vitality:4, perception:1 } } },
      failure:{ text:"You get about a mile. You wake up under a heap of blankets, with six people standing round the bed and a hot brick at your feet.\n\nThey put you on a train with a label on your coat, like a parcel. It works perfectly well.", effects:{ stats:{ vitality:-1, tether:2 } } } },
    { label:"Sit down on the sledge and laugh.", effects:{ stats:{ willpower:3 } },
      text:"You can't stop. The boy starts laughing too, because it's catching, and then his mother does, at the window.\n\n{?nn_photo:You show them the photograph. They think that {home} is your wife. They think she's asleep.|They take you in for the night. There's soup, and a goose that hates you.} In the morning somebody finds a telephone." },
  ],
}),
back({
  id:"hm_count", title:"Number Nineteen",
  text:"You come out of the Crossing between two rows of soldiers. Somebody shouts, \"Nineteen!\" and somebody else writes it down.\n\n{warden}\n\nThere's a tent, and a stove, and a blanket. Two hundred and fourteen people went from this city. A captain called Ines Falk sits down next to you with the list on her knee and a pencil. \"I'm sorry,\" she says. \"I have to do this while you still remember. Did you see any of the others?\"",
  choices:[
    { label:"Tell her everything you saw, name by name.", effects:{ stats:{ willpower:2, renown:1, tether:-1 } },
      text:"It takes until the stove goes out. For some of them you only have a coat, or a voice. She writes that down too.\n\n\"That's thirty-one families who won't have to wait,\" says the captain. She holds the pencil for a while after you've finished, without writing anything." },
    { label:"Say that you were alone the whole time.", hint:"Cunning. She has heard it eighteen times today.", check: self("cunning", 5),
      success:{ text:"She closes the list. \"All right,\" she says, and she tells you where the soup is.\n\nLater you see her looking at your hands. You go and wash them again.", effects:{ stats:{ cunning:3 }, flags:{ add:["hm_lied"] } } },
      failure:{ text:"\"There's a name written on your sleeve,\" says the captain.\n\nThere is. You'd forgotten. You tell her about him, and then about the others, and she gives you her own handkerchief.", effects:{ stats:{ willpower:1, tether:1 } } } },
    { label:"Ask for the pencil, and wait there for number twenty.", effects:{ stats:{ tether:2, renown:2, vitality:-1 }, flags:{ add:["hm_waited"] } },
      text:"She lets you. You sit between the soldiers for two days and a night, and every time the light bends you stand up.\n\nThere are six more. The last one's a woman carrying another woman. \"Twenty-four,\" you shout, and your voice cracks. \"Twenty-five!\"" },
  ],
}),
  ];

  Pack.add({
    id: "thresholds",
    events: [...LAST, ...WOKE, ...NOON, ...HOME],
    patch() {
      /* The old one-button departure. The five above take its place. */
      const i = EVENTS.findIndex(e => e.id === "sl_solstice");
      if (i >= 0) EVENTS.splice(i, 1);
      const after = EVENTS.find(e => e.id === "sl_after");
      if (after) after.once = true;
    },
  });
  /* `Kindled`, the page that explains the winter, is for people who have
     never seen one: always there in a first life, rare after that. */
  Hooks.on("choose", (s, ev) => { if (/^wk\d?_/.test(ev.id) && s.newcomer && !s.dead && !s.pending) s.pending = "sl_after"; });
  Hooks.on("weight", (w, s, ev) => ev.id === "sl_after" && !s.newcomer ? w * 0.05 : w);
})();
