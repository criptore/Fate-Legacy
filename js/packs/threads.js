/* =============================================================
   THREADS
   One long story per life, from the first scenes of a Champion on.
   It comes back every few scenes, it gets worse, somebody has to
   decide something, and it ends. There are three, and a player gets a
   different one in each life:
     count    a filing clerk, and the Breaches nobody admits to
     boy      a child on the other side, one year older each time
     second   the friend who has always come second

   State: s.thread = { id, step, from, last }   ages in days
   Storage: localStorage "fatelegacy.thread" = the next one's index
   Text: %since% (time since the last scene of it), %whole% (since the
   first), %hatch% and %hatchFirst% (whoever keeps the binder now).
   See docs/content/threads.md.
   ============================================================= */
(() => {
  const ORDER = ["count", "boy", "second"];
  const FIRST = { count: "tc_basement", boy: "ob_seven", second: "sp_well" };
  const TITLE = { count: "The binder", boy: "The boy in the gap", second: "Pip Crane" };
  const KEY = "fatelegacy.thread";
  const GAP = 3;
  const DAYS = 365;

  /* The next story in line. The first one on a device is drawn at random. A
     seeded life (the daily one) must not depend on the device. */
  function nextThread(s) {
    if (s.seed != null) return ORDER[Math.floor(Rng.next() * ORDER.length)];
    let n = NaN;
    try { n = parseInt(localStorage.getItem(KEY), 10); } catch {}
    if (!(n >= 0)) n = Math.floor(Rng.next() * ORDER.length);
    try { localStorage.setItem(KEY, String((n + 1) % ORDER.length)); } catch {}
    return ORDER[n % ORDER.length];
  }

  Hooks.on("effects", (s, fx) => {
    if (fx.chapter !== "ascended" || s.thread) return;
    s.thread = { id: nextThread(s), step: 0, from: s.ageDays, last: s.ageDays };
    /* Pip Crane comes up twenty minutes after you: nothing may come between. */
    if (s.thread.id === "second") (s.queue ??= []).unshift({ id: FIRST.second, at: s.eventCount });
    else (s.queue ??= []).push({ id: FIRST[s.thread.id], at: s.eventCount + 1 });
  });

  const isOurs = ev => /^(tc|ob|sp)_/.test(ev.id) && ev.thread;
  Hooks.on("draw", (s, ev) => {
    if (!isOurs(ev) || !s.thread) return;
    const t = s.thread;
    if (!t.step) t.from = s.ageDays;
    t.since = s.ageDays - (t.step ? t.last : s.ageDays);
    t.whole = s.ageDays - t.from;
    t.last = s.ageDays;
    t.step++;
  });
  Hooks.on("choose", (s, ev, c) => { if (isOurs(ev) && s.thread && c.end) s.thread.end = c.end; });

  /* ---------- how long it has been, in words ---------- */
  const ONES = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function span(days) {
    const y = Math.max(1, Math.round((days ?? 0) / DAYS));
    if (y === 1) return "a year";
    if (y < 20) return ONES[y] + " years";
    if (y < 95) return TENS[Math.round(y / 10)] + " years";
    if (y < 1000) { const h = Math.max(1, Math.round(y / 100)); return (h === 1 ? "a hundred" : ONES[Math.min(h, 9)] + " hundred") + " years"; }
    return Math.round(y / 1000) === 1 ? "a thousand years" : (ONES[Math.round(y / 1000)] ?? "many") + " thousand years";
  }

  /* The binder is handed down. Every Hatch keeps it for about thirty years. */
  const HATCH = ["Minnie", "Joan", "Bea", "Ruth", "Winifred", "Dot", "Carys", "Una"];
  const KIN = ["", "Minnie Hatch's daughter", "Minnie Hatch's granddaughter", "Minnie Hatch's great-granddaughter"];
  const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
  const generation = t => Math.min(40, Math.floor((t?.whole ?? 0) / DAYS / 32));
  function hatch(t) {
    const g = generation(t), name = HATCH[g % HATCH.length] + " Hatch";
    return g === 0 ? "Minnie Hatch. She has gone grey" : g < 4 ? `${name}. She's ${KIN[g]}` : `${name}. She's the ${NTH[g] ?? "latest"} Hatch to have the job`;
  }
  Hooks.on("text", (str, s) => {
    if (!str || str.indexOf("%") < 0 || !s?.thread) return str;
    const t = s.thread;
    return str.replace(/%since%/g, span(t.since)).replace(/%Since%/g, () => { const w = span(t.since); return w[0].toUpperCase() + w.slice(1); })
      .replace(/%whole%/g, span(t.whole)).replace(/%hatch%/g, hatch(t)).replace(/%hatchFirst%/g, HATCH[generation(t) % HATCH.length]);
  });

  /* ---------- where the story stands, and how it ended ---------- */
  const OPEN = {
    count: "Somebody is hiding Breaches. You've seen the cards.",
    boy: "He's on the other side of a gap, and he's waiting for his turn.",
    second: "She came up out of the Well twenty minutes after you.",
  };
  Hooks.on("sheet", s => s?.thread?.step ? `<div class="sheet-section">Unfinished</div><div class="sheet-line"><span>${TITLE[s.thread.id]}</span><span>${Lexicon.text(s.thread.end ?? OPEN[s.thread.id])}</span></div>` : null);
  /* A finished story is told on the last page (js/modules/afterwards.js reads s.thread.end). */
  Hooks.on("endTiles", s => s?.thread?.step && !s.thread.end ? [[TITLE[s.thread.id], Lexicon.text(`${OPEN[s.thread.id]} You never found out how it ends.`), "wide"]] : null);

  /* A personal check: need 4 is 70%, 5 is 60%, 6 is 50%. */
  const self = (stat, need, more) => ({ stat, dc: need, dcSelf: true, ...more });
  const RANKS = ["ascended", "transcendent", "supreme", "sacred"];
  const scene = (id, flags, e) => ({ id, thread: true, scripted: true, ambient: true, always: true, once: true, days: 150, ...e, requires: { chapter: RANKS, ...(flags ? { flags } : {}) } });
  const next = (...ids) => ids.map(id => ({ id, in: GAP }));

  Pack.add({
    id: "threads",
    achievements: {
      tc_everyone: { name: "One Each", desc: "You took all the lids off, and every kitchen in the world had to deal with it." },
      ob_gone_up: { name: "The Top Step", desc: "You walked a boy to the place he had been waiting for since he was seven." },
      sp_first: { name: "First", desc: "You let Pip Crane win." },
    },
    events: [
/* ================= THE COUNT ================= */
scene("tc_basement", null, {
  days: 3, fixedTime: true,
  title: "The Basement",
  text: "There's a woman standing next to your coat. She has a ring binder in her arms, and two cardigans on.\n\n\"I do the filing,\" says Minnie Hatch. \"For the {{rifts}}. In the basement. Every one that opens gets a card.\" She looks behind her, and then she opens the binder. \"These are the ones that they tell me to throw away.\"\n\nThere are two hundred and fourteen. Each card has a place on it, a date, and how many people. She has put her finger on the last one. It says *Nether Hallow, 60*. The date's next Thursday.",
  choices: [
    { label: "\"How can they have a date for it?\" Go to Nether Hallow on Thursday.", effects: { stats: { perception: 2 }, flags: { add: ["tc_went"] }, later: { id: "tc_thursday", in: 1 } },
      text: "\"That's what I thought,\" says Minnie Hatch. She writes down the bus for you. She's already looked it up. It's the 14, and then you have to walk." },
    { label: "Take it to the people she works for. They'll want to know.", effects: { stats: { renown: 5, tether: -2 }, flags: { add: ["tc_told"] }, later: next("tc_village") },
      text: "They do want to know. They're very grateful. They give you a medal for something else.\n\nThe next time that you're in the building there's a young man in the basement. He's never heard of Minnie Hatch. There's a cardigan on the back of his chair." },
    { label: "Tell her to put it back, and keep her job.", effects: { stats: { cunning: 2 }, later: next("tc_village") },
      text: "\"Right,\" she says. \"Yes.\" She does up the binder. She does up both cardigans.\n\n\"It's only that I've got a sister there,\" says Minnie Hatch." },
  ],
}),
scene("tc_thursday", { all: ["tc_went"] }, {
  days: 6, fixedTime: true,
  title: "Thursday, Nether Hallow",
  text: "It has one street, and a pond. It's a lovely day. Somebody's selling eggs out of a pram.\n\nAt ten to three a van stops by the pond. Two men in brown coats get out something like the lid of a drain, with a handle on it, and they put it down on the grass very carefully. The older one looks at his watch, and then at you. He thinks that you're from the office.\n\n\"There's one due on the hospital in town at three,\" he says. \"Nine hundred beds. So we press it down there and it comes up here.\" He looks at the pram. \"It's got to come up somewhere.\"",
  choices: [
    { label: "Throw the lid in the pond.", hint: "Then it opens over the hospital.", effects: { stats: { renown: -4, willpower: 2 }, flags: { add: ["tc_pond"] }, later: next("tc_map") },
      text: "It goes in with a noise like a kiss. You run. You're in town by four minutes past three, and you fight it in the car park, and then in the corridor, and then on the children's floor.\n\nForty-one people. You learn all of their names. In Nether Hallow they never find out that anything happened. You get a dozen eggs in the post, from Minnie Hatch's sister, for being so nice about the pond." },
    { label: "Let them do it, and get everybody out first.", hint: "Cunning. Sixty people, ten minutes, and no reason that they'd believe.",
      check: self("cunning", 5),
      success: { text: "You tell them that there's a man giving away a cow on the far side of the hill. It's the first thing that comes into your head.\n\nSixty people stand on a hill and watch their street go. Nobody says anything. After a while a boy says, \"So there isn't a cow.\" The man in the brown coat writes on his card. Under *people* he puts a nought, and he looks at it as if he'd never seen one before.", effects: { stats: { cunning: 3, renown: 2 }, flags: { add: ["tc_sixty"] }, later: next("tc_map") } },
      failure: { text: "Fifty-two believe you. Eight go back for something. One goes back for a hen.\n\nThe man in the brown coat fills in his card. \"That's good, that is,\" he says to you. He means it. \"It's usually all of them.\"", effects: { stats: { willpower: -2, vitality: -2 }, flags: { add: ["tc_sixty"] }, later: next("tc_map") } } },
    { label: "Stand on the lid.", hint: "Vitality. It has to come up somewhere. It could try coming up through you.",
      check: self("vitality", 5, { fatal: 2, fatalKind: "gate", fatalText: "At three o'clock it comes up. You're exactly as wide as the hole.", fatalCause: "Killed standing on a lid in Nether Hallow, where nothing had ever happened." }),
      success: { text: "It's like holding a door shut against the sea, with your feet. It goes on until twenty to five. The two men sit down on the grass and watch you. The younger one's crying.\n\nThen it stops. Nothing opens anywhere. The older man looks through his papers for what to write. \"There's four more tomorrow,\" he says, quite gently. \"You can't stand on them all.\"", effects: { stats: { vitality: -4, willpower: 4, renown: 3 }, flags: { add: ["tc_stood"] }, later: next("tc_map") } },
      failure: { text: "You hold it until ten past. Then it comes up round the edges.\n\nYou and the two men and the woman with the eggs get most of them out through the pond. You don't walk properly until the spring.", effects: { stats: { vitality: -7, tether: 1 }, flags: { add: ["tc_stood"] }, later: next("tc_map") } } },
  ],
}),
scene("tc_village", { none: ["tc_went"] }, {
  days: 40, fixedTime: true,
  title: "There Was A Village",
  text: "You only find Nether Hallow because of the pond. There isn't anything else.\n\n{?tc_told:Minnie Hatch is sitting next to it on a suitcase. They'd sacked her. She'd come to stay with her sister, and she'd missed the bus.|Minnie Hatch is sitting next to it on her binder. She'd come on the Thursday to fetch her sister, and she'd missed the bus.} She's found the front door. She's got it lying next to her on the grass.\n\nThere's a round mark by the water, as if somebody had put down something heavy. A van has stopped on the road. Two men in brown coats have come back for the lid.",
  choices: [
    { label: "Ask the men what it was for.", hint: "Then she'll hear the answer too.", effects: { stats: { perception: 3, tether: -1 }, flags: { add: ["tc_asked"] }, later: next("tc_map") },
      text: "\"There was one coming down on the hospital,\" says the older one. \"Nine hundred beds. You press it down there, and it comes up here. It's got to come up somewhere.\"\n\nMinnie Hatch was born in that hospital. So was her sister. She asks him how many beds, again. Then she takes out a card, and she fills it in, in very good handwriting, and she puts it in the binder." },
    { label: "Take the lid off them, and break it.", hint: "Vitality. They won't stop you. It's a very good lid.",
      check: self("vitality", 5),
      success: { text: "It takes you until dark. When it goes, it goes with a noise like a very big plate, and somewhere a long way off something falls down that had been leaning on it.\n\n\"They've got a shed full,\" says the younger man. He sounds sorry. He gives Minnie Hatch a lift home. She holds the door on her knees.", effects: { stats: { vitality: -2, willpower: 3 }, flags: { add: ["tc_broke"] }, later: next("tc_map") } },
      failure: { text: "You break two fingers on it. The older man puts a splint on them for you, with a bit of the pram.\n\n\"I did that myself, the first week,\" he says.", effects: { stats: { vitality: -4, willpower: 1 }, later: next("tc_map") } } },
    { label: "Sit down next to her.", effects: { stats: { tether: 3, vitality: -1 }, later: next("tc_map") },
      text: "It rains. You both sit there. At some point she tells you that her sister was the pretty one, and that she'd borrowed a blue dish and never given it back.\n\nThe men load up their lid and go. You didn't stop them, or ask them anything. By the time you've thought of it there's only the mark in the grass." },
  ],
}),
scene("tc_map", null, {
  title: "Where Would You Like It?",
  text: "%Since% later a car comes for you. It takes you to a dining room with a map on the table instead of a cloth. The {{r4}} Ysolde Corvane is eating a boiled egg at one end of it.\n\n\"There are three times as many as there were,\" she says. \"There'll be nine times as many. The sun's tired, and that's what it does when it's tired. If I told people, they'd stop having children.\" She finds you a pencil. \"There's one coming down on the harbour at six. It's two hundred thousand people. So. Where would *you* like it?\"\n\nThere's already a circle on the map, very faint. It's round the street where you were born.",
  choices: [
    { label: "Draw a circle round somewhere that you've never heard of.", effects: { stats: { cunning: 4, renown: 6, tether: -4 }, flags: { add: ["tc_pencil"] }, later: next("tc_handwriting") },
      text: "It's called Little Marrow. Thirty-eight people. You'd promised yourself that you wouldn't look it up.\n\nAt six the harbour goes on being a harbour. Ysolde Corvane rubs out the circle round your street. \"You're good at this,\" she says. \"I cried for a year.\" She lets you keep the pencil." },
    { label: "Draw it round her dining room.", hint: "Willpower. She's an Archon. She's got a spoon in her hand.",
      check: self("willpower", 5, { fatal: 2, fatalKind: "murdered", fatalText: "\"No,\" says Ysolde Corvane, and she reaches over, and rubs you out.", fatalCause: "Rubbed out by Ysolde Corvane, over breakfast." }),
      success: { text: "She looks at the circle for a long time. Then she laughs. It's a rusty sort of noise. A footman drops something.\n\nIt comes up through the parquet at six, and she fights it in her dressing gown, and you hold the door. It takes twenty minutes. \"Well,\" says Ysolde Corvane. There's egg in her hair. \"That's one. There are nine tomorrow. I suppose I know where Brann Orrin lives.\"", effects: { stats: { willpower: 4, renown: 5, vitality: -3 }, flags: { add: ["tc_house"] }, later: next("tc_dinner") } },
      failure: { text: "\"I've tried that,\" she says. \"It took the whole street. I was away.\" She holds your wrist, and she moves the pencil for you. It isn't rough. It's like being taught to write.\n\nLittle Marrow, thirty-eight. She writes it down on her side of the book. \"That one's mine,\" says Ysolde Corvane.", effects: { stats: { willpower: -2, tether: -2 }, flags: { add: ["tc_wrist"] }, later: next("tc_again") } } },
    { label: "Take the map. Give it to the newspapers.", hint: "Nobody has ever told them how many there are.", effects: { stats: { renown: 8, cunning: -2 }, flags: { add: ["tc_public"] }, later: next("tc_everybody_knows") },
      text: "She doesn't stop you. \"Do you know what they'll do?\" she says. You say that at least they'll know.\n\nIt's on every front page on the Monday, all two hundred and fourteen names. On the Tuesday there isn't a loaf of bread left to buy anywhere in the country. On the Wednesday somebody sets fire to a man in a brown coat." },
  ],
}),
scene("tc_again", { all: ["tc_wrist"] }, {
  title: "Nobody's Holding Your Wrist",
  text: "%Since% later the car comes again. There's a second egg cup on the table this time.\n\n\"Last time I did it for you,\" says Ysolde Corvane. She pushes the pencil across the map. \"There's one at six. It'll be a school or a prison. They're next door to each other. Four hundred children, or ninety-one men who've all killed somebody.\"\n\nShe goes back to her egg. She isn't going to help.",
  choices: [
    { label: "Pick up the pencil.", effects: { stats: { cunning: 3, renown: 5, tether: -4 }, flags: { add: ["tc_pencil"] }, later: next("tc_handwriting") },
      text: "You do the prison. You'd thought that it would be difficult. On the way out a footman holds your coat for you, and he doesn't look at your face.\n\nThe car comes every month after that, and then every week. In the end she just posts you the map." },
    { label: "Leave it on the table.", effects: { stats: { willpower: 3, renown: -4, tether: -1 }, later: next("tc_last_card") },
      text: "\"I see,\" she says. She does the school. She does it slowly, so that you'll know she had a choice.\n\nYou never get another egg from her. On the Thursday there's a card under your door with the school on it, in %hatchFirst% Hatch's writing. Next to *who* she's put two names." },
    { label: "Get up, and go and empty both of them before six.", hint: "Vitality. It's ten to five. The man with the prison keys goes home at half past four.",
      check: self("vitality", 6),
      success: { text: "Four hundred children and ninety-one murderers walk down the same road in one long line. Somebody has told the children to hold hands with the person in front.\n\nIt comes up at six in an empty playground, and you're standing in it. Ysolde Corvane sends you the bill for the school. She hadn't drawn anything that day. You see the map later. There's just a hole in it, where she'd pressed too hard.", effects: { stats: { vitality: -4, renown: 5, tether: 3 }, kill: { rank: 3, size: 2 }, later: next("tc_last_card") } },
      failure: { text: "You get the school out. You're still kicking the prison gate at six o'clock.\n\nThere's a boy who'd held hands with nobody all the way down the road, because the line was an odd number. He asks you what the noise is.", effects: { stats: { vitality: -6, renown: 2, tether: -2 }, later: next("tc_last_card") } } },
  ],
}),
scene("tc_handwriting", { all: ["tc_pencil"] }, {
  title: "Your Handwriting",
  text: "Somebody has got past your guards by asking them nicely. It's %hatch%. She's got the binder. There are nine binders now. She has brought the last one.\n\n\"I've kept it up,\" she says. She turns it round so that you can see. For %since%, all the circles are yours. You've got quite a nice handwriting. \"I'm not here to shout,\" says %hatchFirst% Hatch. \"I only want to put down how you choose. There isn't a box for it on the card.\"",
  choices: [
    { label: "Tell her the truth. You choose the ones that nobody will ring you about.", effects: { stats: { willpower: 2, renown: -5, perception: 2 }, later: next("tc_last_card") },
      text: "She writes it down. She reads it back to you, to check that she's got it right. She has.\n\nShe doesn't close the binder straight away. \"It's just that we haven't got a telephone,\" says %hatchFirst% Hatch, \"where I live.\"" },
    { label: "Give her the pencil. There's one due in an hour.", hint: "She's the only other person who knows all the names.", effects: { stats: { tether: -2, cunning: 3 }, flags: { add: ["tc_passed_on"] }, later: next("tc_last_card") },
      text: "She holds it for fifty minutes. She reads out places, and she can't. She knows who lives there. Then she does it, very fast, with her eyes shut.\n\nShe's there every morning after that, at nine. She's much better at it than you were. She always brings them in under ten. She stops talking to her family." },
    { label: "Take the binder off her, and burn it.", effects: { stats: { renown: 4, tether: -4 }, flags: { add: ["tc_burned"] }, later: next("tc_last_card") },
      text: "It burns green, because of the ink. She stands and watches. You tell yourself that it's kinder. If nobody has counted them, then nobody has got to know.\n\n\"That's all right,\" says %hatchFirst% Hatch. She taps the side of her head. \"We learn them.\" At the gate you can hear her starting at the beginning. *Nether Hallow, sixty.*" },
  ],
}),
scene("tc_dinner", { all: ["tc_house"] }, {
  title: "Everybody Has One At Home",
  text: "For %since% it's worked. Everyone who's strong enough gets them in their own dining room. There's a rota. You've had the ceiling done nine times. It has got to be rather a thing to be asked.\n\n%hatch%. She keeps the rota, in the binder. She's come on foot. \"It's Archon Orrin,\" she says. \"He's stopped opening his door. He says that he's got a cold.\" There were six due at his house this week. They've gone where they used to go. She's brought the cards.\n\nThe top one's a school.",
  choices: [
    { label: "Take his as well as yours.", hint: "It's twelve a week. You'd never have a night off again.", effects: { stats: { vitality: -7, tether: 3, renown: 4 }, flags: { add: ["tc_took_his"] }, later: next("tc_last_card") },
      text: "You eat standing up. You sleep in your boots, under the table, to save time. %hatchFirst% Hatch brings you a sandwich and the list.\n\nOne evening in the third year there's a knock, and it's a tall old man in a scarf. He won't look at you. \"Is it tonight?\" says Brann Orrin. He's brought his own chair. You never do find out what it was. It wasn't a cold." },
    { label: "Go round there and kick his door in.", hint: "Vitality. He's an Archon. He's frightened. That's worse.",
      check: self("vitality", 6, { fatal: 2, fatalKind: "war", fatalText: "He'd been so sure that somebody would come. He'd had the whole hall ready, for years.", fatalCause: "Killed in Brann Orrin's front hall, about whose turn it was." }),
      success: { text: "He's in the cellar with a blanket round him. He's nine feet tall. \"One of them had my mother's voice,\" he says.\n\nYou don't say anything nice to him. You haven't got time. You put a sword in his hand and you turn him round, and at eight it comes up through the coal. It's got his mother's voice. He does it himself. He never misses another one.", effects: { stats: { renown: 6, willpower: 3, vitality: -3 }, later: next("tc_last_card") } },
      failure: { text: "He puts you through his own front wall, and then through the house across the road. He says sorry. He goes back in, and you hear him doing up the bolts.\n\nSix a week, for as long as you live. You put his cards in a separate pile. It gets tall.", effects: { stats: { vitality: -8 }, later: next("tc_last_card") } } },
    { label: "Tell everyone at the school whose turn it was.", effects: { stats: { renown: 3, cunning: 3, tether: -2 }, flags: { add: ["tc_named_him"] }, later: next("tc_last_card") },
      text: "They don't shout. They come up his drive with small chairs, one each, and they put them down on the lawn in rows, and go home.\n\nHe opens the door on the ninth day. He's thinner. He does his six a week after that and he never speaks to you again. He's kept the chairs. He sits in one of them. It doesn't suit him." },
  ],
}),
scene("tc_everybody_knows", { all: ["tc_public"] }, {
  title: "Please Not Us, We've Had Ours",
  text: "You can't drive anywhere now without seeing the signs. PLEASE NOT US, WE'VE HAD OURS. They're hand painted, mostly. It has been %since%, and everybody knows how it works, and they've made it fair. There's a draw, every Friday, on the radio. The places that come up get a week to pack.\n\nIt's %hatch%. She does the draw. She's got the little wooden balls in a bag, and she has come to you in the middle of the night. \"It's not till Friday,\" she says. \"I had a look. I shouldn't have looked.\" She opens her hand. It's the town where her children live. \"I could drop it,\" says %hatchFirst% Hatch.",
  choices: [
    { label: "\"Drop it.\"", effects: { stats: { tether: 3, cunning: 2, willpower: -2 }, flags: { add: ["tc_dropped"] }, later: next("tc_last_card") },
      text: "It rolls under your stove. It's still there. On Friday she puts her hand in the bag, on the radio, and pulls out somewhere else, and her voice doesn't shake at all.\n\nPeople always say how fair it is. You find that you leave the room when it comes on. A few years later you hear that they've started checking the bag, and you wonder who else has got a stove." },
    { label: "\"Put it back.\"", effects: { stats: { willpower: 4, tether: -3, renown: 2 }, flags: { add: ["tc_put_back"] }, later: next("tc_last_card") },
      text: "She puts it back. She reads it out on Friday. You can hear that she's standing up.\n\nThey have a week. They take everything, even the doors. She sends you a photograph of a field with forty families in it, all holding their doors. There's nothing on the back. She does the draw every Friday until she dies." },
    { label: "\"Say my name instead. Say that it came up, and it's coming here.\"", hint: "Vitality. It'd be the whole of a town's, on one house.",
      check: self("vitality", 5, { fatal: 2, fatalKind: "gate", fatalText: "It had been going to be shared out between four thousand people. You get all of it.", fatalCause: "Killed at home by a Breach that was meant for a whole town." }),
      success: { text: "It comes down the chimney at midday. It's the size of a town. You'd moved the good chairs.\n\nThe Friday after that, when she puts her hand in the bag, somebody rings up the radio. It's a woman with a farm. \"I've got a big barn,\" she says, \"and four sons, and no neighbours.\" By the end of the hour there are six of them on the line.", effects: { stats: { vitality: -5, renown: 7, tether: 2 }, flags: { add: ["tc_volunteers"] }, later: next("tc_last_card") } },
      failure: { text: "You hold it in the house until the house goes. Then it's in the street. You get it, by the evening. It was your street.\n\n\"That's what it says on the card,\" says %hatchFirst% Hatch. \"*One street.* It would've been the whole town.\" She's trying to be kind. She fills it in.", effects: { stats: { vitality: -8, tether: -1 }, later: next("tc_last_card") } } },
  ],
}),
scene("tc_last_card", null, {
  title: "The Last Card",
  text: "It's %hatch%. She hasn't brought the binder. She's only brought one card.\n\nIt's %whole% since the basement. \"You know that it's got to come up somewhere,\" she says. \"Well. Some of it didn't. We've been pressing it down, all of us, all this time, and some of it just stayed there.\" She gives you the card. Under *place* she's put a question mark. Under *people* it says: *all of them.*\n\nThe date's today. The cups have started to rattle on their hooks. \"Where would you like it?\" says %hatchFirst% Hatch.",
  choices: [
    { label: "Everywhere. Take off all the lids at once. Everybody gets a small one.", hint: "Willpower. It would come up in every kitchen in the world, about the size of a cat.",
      check: self("willpower", 5, { fatal: 2, fatalKind: "chain", fatalText: "You let go of all of it at the same moment, and it had been waiting for you to.", fatalCause: "Killed taking the lids off." }),
      success: { text: "At four in the afternoon there's one in every kitchen. People scream. Then they look at it. A man in Upper Fenn gets it with a shovel. A class of six-year-olds gets theirs under a bin and sits on the bin. A very old lady hits hers with a tray, and goes on hitting it.\n\nIt isn't all like that. There's a page of names, by the evening, and %hatchFirst% Hatch does them all. Then she sits down in your kitchen. There's a dent in your best saucepan. \"I haven't got any more cards,\" she says.", effects: { stats: { willpower: 5, renown: 10, tether: 4 }, flags: { add: ["tc_everyone"] } } },
      failure: { text: "Most of them are the size of a cat. Some of them aren't.\n\nIt takes a week, and there isn't a street in the world that doesn't lose a window or a person. But it's done. It's all come up. %hatchFirst% Hatch needs four more binders. She writes the first name on the first card, and she asks you how you spell yours, because you'll have to sign.", effects: { stats: { vitality: -6, renown: -4, willpower: 2 }, flags: { add: ["tc_everyone"] } } },
      end: "The lids came off. Everybody got a small one, and nobody has pressed one down since." },
    { label: "Here. Everybody else out.", hint: "Vitality. It's %whole% of other people's bad days.",
      check: self("vitality", 6, { fatal: 3, fatalKind: "gate", fatalText: "It comes up. It keeps on coming up. The last thing you hear is somebody outside the door, counting.", fatalCause: "Stood where all the hidden Breaches came up at once. There weren't any others that day, anywhere." }),
      success: { text: "It lasts for nineteen days. She stays outside on the step and shouts the names in to you through the letter box as they come up, all the way from the first one. Nether Hallow, sixty. Some of the time that's all you've got.\n\nOn the last day there's no noise at all. You open the door. She's lost her voice. She holds up the card, and she's crossed out *all of them*, and put *none*.", effects: { stats: { vitality: -8, renown: 12, willpower: 6 }, flags: { add: ["tc_alone"] } } },
      failure: { text: "You hold most of it. It takes your left hand, and most of what you could do with it, and the hill that the house was on.\n\nWhen they dig you out she's got the card with her. Under *people* she's put four hundred. \"Out of all of them,\" says %hatchFirst% Hatch. She says it several times.", effects: { stats: { vitality: -12, essence: -5, renown: 6 }, flags: { add: ["tc_alone"] } } },
      end: "All the hidden {{rifts}} came up in one place, and you were standing on it." },
    { label: "There's an island with a lighthouse. There's one man on it.", effects: { stats: { renown: 6, tether: -6, cunning: 3 }, flags: { add: ["tc_island"] } },
      text: "You draw the circle. It's a very small circle. At four o'clock there's a light out at sea, and all the cups stop rattling.\n\nEverybody in the world has their supper. %hatchFirst% Hatch is waiting, with the pen. It takes you a moment to see what for. \"I need his name,\" she says.\n\nYou don't know it. She puts the pen down on the table, and she goes home. She's left you the card.",
      end: "It all came up on one small island. You never found out the keeper's name." },
  ],
}),

/* ================= ONE YEAR OLDER ================= */
scene("ob_seven", null, {
  days: 2, fixedTime: true,
  title: "Is It My Turn Yet?",
  text: "It's ten past six in the evening on the ring road, and {{a rift}} has opened in the wall of the underpass. It's the size of a door. You've been standing in front of it for an hour with your sword out. Nothing's come.\n\nThen there's a boy. He's on the other side, in pyjamas, with his toes exactly on the line. He's about seven. On his wrist there's a fingerprint, and you've never seen one on anybody so small.\n\n\"Is it my turn yet?\" he says.",
  choices: [
    { label: "\"No. Not yet.\"", effects: { stats: { perception: 2 }, flags: { add: ["ob_notyet"] }, later: next("ob_eight") },
      text: "\"Oh,\" he says. \"All right.\" He sits down with his back against nothing, and gets a bit of string out of his pocket, and starts to wait.\n\nThe {{rift}} shuts. There's a brick wall, and somebody's bicycle. You stay there until it's dark. You don't know what you've just told him to wait for." },
    { label: "Ask him what his name is.", effects: { stats: { tether: 3 }, flags: { add: ["ob_name"] }, later: next("ob_eight") },
      text: "He has to think. \"I'm ninety-one,\" he says. \"You get a name when you go up.\" He looks at your coat, and at the sword. \"Have you got one?\"\n\nYou tell him. He says it over a few times, quietly, to see what it's like. He's still saying it when the {{rift}} shuts." },
    { label: "Grab him and pull him through.", hint: "Vitality. It's about four feet.",
      check: self("vitality", 6),
      success: { text: "You've got him by the sleeve. You've got both hands on it, and one foot on the wall. He weighs as much as a house. He looks at you with great interest.\n\n\"You can't,\" he says kindly. \"I'm holding on to the others.\" Then it shuts, and you're sitting in the road with a pyjama sleeve. It's got ducks on it.", effects: { stats: { vitality: -2, tether: 2 }, flags: { add: ["ob_sleeve"] }, later: next("ob_eight") } },
      failure: { text: "You get one arm in, up to the shoulder. It's cold in there, like a church. Something takes your hand. It isn't him. It gives you your hand back, very politely, and folds your fingers shut.\n\n\"You're not supposed to do that,\" says the boy.", effects: { stats: { vitality: -4 }, flags: { add: ["ob_sleeve"] }, later: next("ob_eight") } } },
  ],
}),
scene("ob_eight", null, {
  title: "Frozen Peas",
  text: "They've knocked down the underpass and built a supermarket. It's %since% later, at ten past six, and the back wall of the freezers has just opened like a door.\n\nHe's lost a front tooth. He's eight. \"Hello,\" he says. \"You got old quickly.\" It's been a year, for him. {?ob_name:He says your name, to show that he's kept it.|}{?ob_notyet:He'd waited, he says, like you told him to. He's got very good at string.|}{?ob_sleeve:He's got one bare arm. Nobody's sewn him a new sleeve.|}\n\nHe looks at the lights, and the peas. \"What's it like?\" he says. \"When they put you in the {{trial}}. Miss won't say. Does it hurt?\"",
  choices: [
    { label: "Tell him the truth.", effects: { stats: { willpower: 3 }, flags: { add: ["ob_truth"] }, later: next("ob_nine") },
      text: "\"Yes,\" you say. You tell him about yours. You leave out some of it. He listens with his mouth open, so that you can see the gap.\n\n\"Right,\" says the boy. He's gone very white. \"Thank you for telling me.\" When it shuts there's frost on the inside of your coat, and you've bought some peas." },
    { label: "Tell him that it doesn't hurt a bit.", effects: { stats: { tether: 2, cunning: 1 }, flags: { add: ["ob_lied"] }, later: next("ob_nine") },
      text: "He lets out all his breath. \"I'll tell the little ones,\" he says. \"They get in my bed.\"\n\nHe runs off to tell them. It hasn't shut yet. You can hear him, going down a long row, saying it over and over. *It doesn't hurt a bit. Somebody told me who's been.*" },
    { label: "There isn't time. Teach him how to hold a knife.", hint: "Cunning. You've got three minutes, a frozen baguette, and a boy who's eight.",
      check: self("cunning", 4),
      success: { text: "He's quick. By the end he's got you twice in the knee. \"Not like that,\" you say, \"like *that*,\" and he does it like that.\n\nHe asks if he can keep the bread. You think about it afterwards: they'll eat it, or he'll teach the others. Both, probably. You did that. You've put a baguette in the hands of an army.", effects: { stats: { cunning: 2, vitality: 1 }, flags: { add: ["ob_taught"] }, later: next("ob_nine") } },
      failure: { text: "He drops it on his foot. He doesn't cry. He goes red, and he says that he's not usually like this, and could you show him again.\n\nIt shuts while you're showing him. For days, whenever you put your hand in your pocket, you find that you've made a fist.", effects: { stats: { willpower: 1, tether: 1 }, flags: { add: ["ob_taught"] }, later: next("ob_nine") } } },
  ],
}),
scene("ob_nine", null, {
  title: "The Queue",
  text: "The supermarket's a reservoir now. It has been %since%. You're in a rowing boat at ten past six, and the water opens, and there he is, looking up at you.\n\nHe's nearly ten. And this time you can see what's behind him. It's a staircase. There's a child on every step, all the way down, in pyjamas, with their hands on each other's shoulders. {?ob_lied:The nearest ones wave. *It's the one who said that it doesn't hurt*, you hear.|}{?ob_taught:The nearest ones are all holding a stick, the way that you showed him.|}{?ob_truth:Nobody's talking. They've all been told, you think. He must have told them.|}\n\n\"I was ninety-first,\" says the boy. \"I'm twenty-second. Miss says that the sun's tired, and one of us will do.\" He bites his lip. \"The ones who go up don't come back. Miss says it's because they like it there. Is it?\"",
  choices: [
    { label: "\"No. Don't go up. When it's your turn, sit down and don't go.\"", effects: { stats: { willpower: 2, tether: 1 }, flags: { add: ["ob_dont"] }, later: next("ob_twelve") },
      text: "He thinks it through. He's careful, for nearly ten. He turns round and looks at the girl behind him. She's about six. She's got her hand on his shoulder, and her other thumb in her mouth.\n\n\"Then it'd be her,\" says the boy." },
    { label: "\"Tell Miss that I want to see her.\"", effects: { stats: { renown: 2, willpower: 3 }, flags: { add: ["ob_miss"] }, later: next("ob_twelve") },
      text: "All the children say *ooooh*. It goes all the way down the stairs, and it takes a long time to get to the bottom.\n\nThen, from very far down, there's the sound of somebody putting down a piece of chalk. The water shuts so fast that it takes the end off your oar." },
    { label: "Throw him a rope.", hint: "It's got to be something of yours, or it won't reach. It'll be gone for good.", effects: { stats: { essence: -4, vitality: -2, tether: 3 }, flags: { add: ["ob_rope"] }, later: next("ob_twelve") },
      text: "You pull it out of your own {{core}}, hand over hand. It hurts as much as you'd think. He catches it.\n\nHe doesn't climb up. He ties it round his waist, and then round the girl behind him, and then he passes the end down. \"In case,\" says the boy. The last that you see of it, it's still going down the stairs. You can feel it, after that, a small pull. Some nights it's a lot of small pulls." },
  ],
}),
scene("ob_twelve", null, {
  title: "Miss",
  text: "It opens in your own front hall this time. It's %since% later. The boy's twelve, and there's nobody in front of him. {?ob_rope:He's still got your rope round his waist.|{?ob_miss:He's written your name on his hand, so as not to forget to tell her.|He looks as if he hasn't slept.}}\n\nThere's a woman standing beside him. She's as tall as the door. She's got chalk on her sleeves, and a tired, nice face. \"So you're the one who's been talking to them,\" says Miss. \"I don't like it either. But it's going out. You must have noticed how cold the summers are. Somebody always has to go up, and little ones are lighter. They catch.\" She puts her hand on his head. \"He's very good. He'll be next.\"",
  choices: [
    { label: "\"Take me. I've been through more of it than he has.\"", effects: { stats: { willpower: 4, vitality: -3 }, flags: { add: ["ob_me"] }, later: next("ob_seventeen") },
      text: "She holds your wrist up to the light, and turns it, as if you were a melon.\n\n\"But you're on the list already, dear,\" says Miss. \"You always were. You're just taking the long way round.\" She licks her finger and rubs a bit of chalk off the boy's cheek. \"I'll see what I can do. I can let him have a few more years. You'll have to be quick.\"" },
    { label: "Pull him through and slam it.", hint: "Cunning. There's a girl of eight behind him. She'd be at the front.",
      check: self("cunning", 5),
      success: { text: "You ask Miss how you spell her name. She turns round for the chalk. When she turns back you've got him, and your shoulder's against the door.\n\nHe stands in your hall and shakes. He's never been warm before. He keeps looking at the wall where it was. {?ob_rope:Then there's a small pull on the rope, and another. He's still tied to all of them.|\"She's scared of the dark,\" says the boy. \"She's called ninety-two.\"}", effects: { stats: { cunning: 3, tether: 4, renown: -2 }, flags: { add: ["ob_out"] }, later: next("ob_seventeen") } },
      failure: { text: "\"No, dear,\" says Miss. She isn't angry. She takes your hand off his arm, one finger at a time. You don't get the use of it back until the winter.\n\nThe boy's looking at you over his shoulder the whole way up. It isn't a cross look. It's as if he wanted to remember which house.", effects: { stats: { vitality: -6, willpower: 1 }, later: next("ob_seventeen") } } },
    { label: "She's right about the summers. Ask how long he's got.", effects: { stats: { perception: 4, tether: -3 }, flags: { add: ["ob_agreed"] }, later: next("ob_seventeen") },
      text: "\"Five years,\" says Miss. \"Thank you. They hardly ever ask.\" She looks as if she might cry. She's done four thousand of them, she says. She knows all their numbers.\n\nThe boy's looking from one of you to the other. \"Oh,\" he says. He'd thought that you'd come to fetch him. He'd got his string in his pocket, and his other pyjamas, in a roll." },
  ],
}),
scene("ob_seventeen", null, {
  title: "Seventeen",
  text: "{?ob_out:He's washing up. He has lived in your house for %since% and he gets a year older whenever you aren't looking. He's seventeen. There's steam coming off the water, and he hasn't put any hot in.|It's on a hill this time, at ten past six in the morning. There's a gap in the air with a top step in it, and he's sitting on it, waiting for you. He's seventeen. The frost has gone, in a ring all round him.}\n\n\"I think it's now,\" says the boy. {?ob_agreed:He doesn't quite look at you.|He's trying to be ordinary about it.} He holds out his hand. You can see all the bones in it, red, as if somebody were holding a lamp behind. \"I don't mind. I thought I would. It's only that I haven't got a name yet. You're supposed to have a name.\"\n\nIt hasn't been properly warm for %whole%. In the towns they've stopped planting beans.",
  choices: [
    { label: "Give him one. Walk him up.", hint: "It'll be spring. He won't come back.", effects: { stats: { tether: 5, willpower: 4, vitality: -3 }, flags: { add: ["ob_gone_up"] } },
      text: "You give him yours. You've had a lot of use out of it. He says it over, quietly, the way he did with everything. It suits him.\n\nIt's four hundred steps. {?ob_lied:\"Does it really not hurt?\" he says at the top. \"No,\" you say. He looks at you. \"All right,\" he says, and he squeezes your hand, to make you feel better.|He talks the whole way about supermarkets.} You have to let go when your sleeve catches fire.\n\nThe beans come up that year. People take off their coats in the street and stand there, looking stupid. You keep one bit of string.",
      end: "You gave him your name and walked him up. The summers are warm again." },
    { label: "Go instead of him.", hint: "Willpower. You're too old, and too heavy. You might not catch.",
      check: self("willpower", 6, { fatal: 3, fatalKind: "ascension", fatalText: "You catch. It's quicker than you'd thought. The last thing you see is a boy on a hill with his hand up against the light.", fatalCause: "Went up instead of a boy. It was a good summer." }),
      success: { text: "You don't catch. You smoulder. It takes you nine years, up there, to give it everything you've got to spare, and then something very old and very tired says that that will do for now, and thank you.\n\nWhen you come down there's a man on the hill, with grey in his beard, and children. He's been up there every evening. He's called himself after a brand of peas. \"You said a *year*,\" he says, and then he can't say anything.", effects: { stats: { vitality: -9, essence: -5, willpower: 8, tether: 5 }, years: 9, flags: { add: ["ob_instead"] } } },
      failure: { text: "You're too heavy. You get as far as the top step, and it looks at you, and it goes past you as if you were a coat on a hook.\n\n\"It was nice of you,\" says the boy. He's very bright. You can't really look. He puts his hand on your face on the way by, and you've got the mark for the rest of your life, four fingers and a thumb.", effects: { stats: { vitality: -6, tether: 3 }, flags: { add: ["ob_gone_up"] } } },
      end: "You went up the steps yourself, so that he wouldn't have to be first." },
    { label: "\"No. Let it go out.\" Shut the door.", hint: "Nobody else's child, either. It'll be cold.", effects: { stats: { willpower: 5, renown: -8, tether: 2, vitality: -2 }, flags: { add: ["ob_shut"] } },
      text: "You brick it up, the two of you. He hands you the bricks. You can hear chalk being put down on the other side. Then there's a knocking, a lot of small hands, and you stop, and take out four bricks, and you hold the lamp while they climb through. It takes till morning. There are three hundred and six.\n\nThere's snow in June. People starve that year who wouldn't have, and it isn't a small number, and you're told what it is. You've got three hundred and six children in your house. None of them has ever seen a bean. They're out in the frost now, planting some.",
      end: "You shut the door on the sun. The summers are cold, and three hundred and six children grew up." },
  ],
}),

/* ================= SECOND ================= */
scene("sp_well", null, {
  days: 0, fixedTime: true,
  title: "Twenty Minutes Later",
  text: "You've been back for twenty minutes, and somebody has just given you some soup, when the {{well}} coughs up another one.\n\nShe lands on her face. She's soaked. She rolls over, and looks at the sky, and starts to laugh, and then she sees you, sitting there in a blanket, with a spoon.\n\n\"Oh, for God's sake,\" says Pip Crane. \"*Second.*\" She was second at school, she tells you. She's the second twin. In the big race in her town she was beaten by a horse. She has got two tin cups in her bag, because she'd always thought that whoever was first might like a drink.",
  choices: [
    { label: "Have the drink.", effects: { stats: { tether: 4, vitality: -1 }, flags: { add: ["sp_drank"] }, later: next("sp_bath") },
      text: "It's awful. It's made out of plums. By midnight you've told her what you did in your First {{trial}}, and you've never told anybody that.\n\n\"I'll get you next time,\" says Pip Crane. She's asleep before she's finished pointing at you." },
    { label: "Bet her that you'll be first to the next one too.", effects: { stats: { cunning: 2, renown: 2 }, flags: { add: ["sp_bet"] }, later: next("sp_bath") },
      text: "\"What do I get?\" she says at once. You say that she can choose. She thinks about it. She takes one of the cups, and scratches a line on it with her knife, under your name. There's room for a lot of lines.\n\n\"I'm not telling you yet,\" says Pip Crane. She's got a very dirty laugh." },
    { label: "Tell her that you'd like to be on your own.", effects: { stats: { willpower: 2, tether: -2 }, later: next("sp_bath") },
      text: "\"Oh,\" she says. \"Yes. Course.\" She puts the cup down where you can reach it, and takes hers over to the other side of the fire.\n\nIn the morning she's gone. She's left the cup. There's a note in it. It says, *No hard feelings. I'd be cross too if I'd won and had to talk to people.*" },
  ],
}),
scene("sp_bath", null, {
  title: "Somebody's In Your Bath",
  text: "It's %since% later, and there's a trail of mud up your stairs, and some of it's blood.\n\n\"Don't come in,\" says Pip Crane, from the bathroom. \"All right, come in.\" She's in the bath with her boots on. There's a hole in her side that you could put a cup in. There were nineteen {{r1s}} in a cellar, she says, who had stopped wanting to belong to {{house1}}, and she'd been sent to deal with it. She'd let them out of the window instead.\n\nThere's a knock on your front door. It's a very polite knock. There are about forty of them.",
  choices: [
    { label: "Go down and say that you haven't seen her.", hint: "Cunning. There's mud on your stairs. They'll remember who said it.",
      check: self("cunning", 5),
      success: { text: "\"It's me,\" you say. \"I've been gardening.\" You haven't got a garden. The captain looks past you at the stairs, and then at your face. He was in a cellar once himself, it turns out.\n\n\"Mind how you go,\" he says. {{House1}} takes your name off nine lists that week. She's in your bath until March.", effects: { stats: { cunning: 2, tether: 4, renown: -6 }, flags: { add: ["sp_hid"] }, later: next("sp_turn") } },
      failure: { text: "They don't believe you, and they come in. It's a bad fight, on a staircase. You lose the banisters, and two teeth, and a man called Aldous who'd only come about the gas.\n\nShe gets out over the roof. She leaves a wet footprint on every tile. It's a week before you find out that she lived.", effects: { stats: { vitality: -5, renown: -4, tether: 2 }, flags: { add: ["sp_hid"] }, later: next("sp_turn") } } },
    { label: "Let them in.", hint: "You've got sixty people of your own who live in this street.", effects: { stats: { renown: 8, tether: -6 }, flags: { add: ["sp_sold"] }, later: next("sp_turn") },
      text: "They wipe their feet. They carry her down in one of your towels. She doesn't shout. She just looks interested, as though it was a card trick, and she nearly had it.\n\n\"No, that's fair,\" says Pip Crane, on the stairs. \"I would've been second to think of it.\"\n\nNobody touches your street. They keep her for nine years. She sends the towel back, washed." },
    { label: "Go down and fight all forty.", hint: "Vitality. It's the only one of these that she'd have done.",
      check: self("vitality", 6, { fatal: 2, fatalKind: "murdered", fatalText: "You get to thirty-nine.", fatalCause: "Killed on their own front step, by the fortieth." }),
      success: { text: "You're at thirty-one when something goes past your ear, and it's a boot. She's behind you, in a towel, holding the other one.\n\n\"How many've you had?\" shouts Pip Crane. You tell her. \"Oh, for *God's* sake,\" she says.", effects: { stats: { vitality: -4, renown: 4, tether: 5 }, flags: { add: ["sp_hid", "sp_forty"] }, later: next("sp_turn") } },
      failure: { text: "You get to twelve. You wake up in the bath, with your boots on. She's sitting on the edge, holding your side shut, and there are forty of them asleep in your hall. She did it with the towel rail.\n\n\"I'm not going to count that,\" she says. \"You'd started them.\"", effects: { stats: { vitality: -7, tether: 5 }, flags: { add: ["sp_hid"] }, later: next("sp_turn") } } },
  ],
}),
scene("sp_turn", null, {
  title: "Let Me Go First",
  text: "Pip Crane is sitting on the edge of a Third {{well}} with her feet hanging in. It's %since% since {?sp_sold:the bath. Neither of you says anything about it. She's got a mark round each wrist.|you were last in the same room. She's got grey in her hair. She has done it on purpose, she says, to look clever.}\n\n\"I want to go down on my own,\" she says. \"Before anybody can tell me who's done it already. Just once.\" She has got both cups with her.\n\nYou look at how she's sitting. She's holding her side, where the hole was. It never did close up. She isn't strong enough. She's going to die down there. You're the only one who can see it, and she's waiting for you to say something.",
  choices: [
    { label: "Tell her that she isn't strong enough.", hint: "You'd be right.", effects: { stats: { perception: 2, tether: -4 }, flags: { add: ["sp_told_her"] }, later: { id: "sp_second_cup", in: 1 } },
      text: "She doesn't look round. \"You could've let me have that,\" says Pip Crane, after a while.\n\nShe goes anyway. She'd have gone happy, you think. Now she's gone down there knowing it. You sit on the edge with a cup in your hand for sixteen days." },
    { label: "Go down after her, so that she never knows.", hint: "Vitality. You'd have to do it all twice as quietly.",
      check: self("vitality", 6, { fatal: 2, fatalKind: "nightmare", fatalText: "There's a thing down there that had been about to kill her. You get in the way. You do it so quietly that she doesn't turn round.", fatalCause: "Killed in somebody else's {{trial}}. She never knew." }),
      success: { text: "You're ten minutes behind her the whole way. You kill the thing in the second room before she comes back through it. You hold up a bridge from underneath. Once she stops and says, \"Hello?\" and you stand in a cupboard and don't breathe.\n\nYou're sitting on the edge, dry, with the cup, when she comes up. \"*Nobody*,\" she shouts, \"has *ever*,\" and she's crying so much that she can't see your sleeve. It's still smoking.", effects: { stats: { vitality: -6, tether: 5, willpower: 2 }, flags: { add: ["sp_helped"] }, later: { id: "sp_second_cup", in: 1 } } },
      failure: { text: "She catches you in the second room, with your arm down the throat of something. She doesn't say anything for a long time.\n\nShe helps you out of it. You do the rest of it together, and you're very good. She never says a word, all the way up. She lets you go through the door first.", effects: { stats: { vitality: -5, renown: 3, tether: -2 }, flags: { add: ["sp_told_her"] }, later: { id: "sp_second_cup", in: 1 } } } },
    { label: "\"Go on, then. I'll keep your cup warm.\"", hint: "You'd be letting her.", effects: { stats: { tether: 3, willpower: 2 }, flags: { add: ["sp_let"] }, later: { id: "sp_second_cup", in: 1 } },
      text: "She looks at you to see if you're lying. You aren't good enough at it, and she knows, and she decides not to have seen.\n\n\"If I'm not back by Thursday,\" says Pip Crane, \"you can have the horse.\" She hasn't got a horse. She holds her nose, like a child at a swimming pool, and drops." },
  ],
}),
scene("sp_second_cup", null, {
  days: 16, fixedTime: true,
  title: "Have You Been Waiting Long?",
  text: "It's a woman with a very straight back who climbs out of the {{well}}. She has got a third ring on her wrist. {?sp_told_her:She came up in spite of you.|She's the first person who has ever done a Third with a hole in her side.} She's Pip Crane, and she's {{a r3}}.\n\nShe looks at you with nice, polite eyes. \"Hello,\" she says. \"Have you been waiting long?\" She holds out her hand to be shaken. \"I'm so sorry. I think I had to leave some things down there. I seem to have two cups. Do you know who the other one's for?\"",
  choices: [
    { label: "Tell her everything. The horse, the bath, all of it.", effects: { stats: { tether: 2, willpower: -1, vitality: -1 }, flags: { add: ["sp_retold"] }, later: next("sp_last") },
      text: "It takes until it's dark. She laughs in the right places. {?sp_sold:You tell her about the towel. You tell her who opened the door. She nods. \"And I came to see you after that?\" says Pip Crane. \"I must have liked you.\"|\"She sounds fun,\" says Pip Crane, when you've finished. She means herself.}\n\nShe writes it all down. After that, whenever you meet, she's read her notes. You can see her getting to the jokes." },
    { label: "\"It's for whoever comes up first. That was you.\"", effects: { stats: { tether: 3, cunning: 1 }, flags: { add: ["sp_first_now"] }, later: next("sp_last") },
      text: "\"Was it?\" she says. She looks at the ring, and at the cup, and back at the {{well}}. Something goes across her face, very fast, like a bird across a window. She sits up straighter.\n\n\"I don't think I've ever won anything,\" says Pip Crane. You pour. It's plum. You say that your name's not important, and that you've only just got here." },
    { label: "\"No idea.\" Take your coat, and let her be somebody new.", effects: { stats: { willpower: 3, tether: -5 }, flags: { add: ["sp_left_her"] }, later: next("sp_last") },
      text: "She thanks you. She goes off down the hill, whistling. She used to whistle flat. She doesn't now.\n\nYou hear about her for years. She's a judge, she's a hero, she has got four children. Everybody says how calm she is. You've still got a cup with your name scratched on it. You drink your tea out of it, and it tastes of tin." },
  ],
}),
scene("sp_last", null, {
  title: "Come First For Once",
  text: "It's %whole% since the soup. A parcel has come, wrapped in newspaper. It's a tin cup, and there's a card in it. COME FIRST FOR ONCE, it says. BEFORE THE OTHERS GET HERE.\n\nShe's on a balcony, in a bed with wheels. The hole in her side has got all the way through. {?sp_left_her:\"It *was* yours,\" she says. \"I found it in my notes. I'd written it down before I went in, in case. You rat.\"|{?sp_retold:She hasn't got her notes with her. She doesn't seem to need them.|She looks at you for a long time. \"I remember about the soup,\" she says. \"It came back. You had a *spoon*.\"}}\n\n\"I've worked something out,\" says Pip Crane. She's grey, and she can hardly lift her head, and she's grinning. \"I'm going to do this one before you. I'm going to be *first*.\"",
  choices: [
    { label: "Pour the plum stuff. Let her win.", effects: { stats: { tether: 5, willpower: 3 }, flags: { add: ["sp_first"] } },
      text: "It's still awful. She tells you what she'd have asked for, if she'd won the bet. It was only that you should come second at something and see that it was all right.\n\nThe sun goes down. She lifts her cup at you, about an inch. When you look round again she's beaten you to it. You sit there. It's all right. It's horrible, and it's all right. In her other hand she's got a knife, and she's scratched one line on the cup, under her own name.",
      end: "She died before you did. She was very pleased about it." },
    { label: "\"No, you're not.\" Give her sixty of your own years.", hint: "She hasn't asked.", effects: { stats: { vitality: -6, essence: -3, tether: 4 }, years: 60, flags: { add: ["sp_years"] } },
      text: "You take hold of her wrist, and push. It comes out of your knees first, and then your back. Her colour comes up like a lamp. She's shouting at you to stop. She hits you with the cup.\n\nShe sits up. She's furious. She's *forty*. \"I had it,\" says Pip Crane. \"I was *there*. I had one foot over the line.\" She doesn't speak to you until the winter. Then there's mud on your stairs, and somebody's in your bath, singing, flat.",
      end: "You gave her sixty of your years. She has never forgiven you, and she's in your bath." },
    { label: "Ask her what she wants on the stone.", effects: { stats: { perception: 2, renown: 3, tether: 2 }, flags: { add: ["sp_stone"] } },
      text: "\"FIRST,\" she says at once. \"Big. And then your name underneath, with the date left blank, and SECOND.\"\n\nYou say that you're not having that. You argue about it for four hours, about the size of the letters, and whether there's a horse on it. You're still arguing when you notice that it's only you.\n\nThere's a horse on it. People come a long way to see who's going to be SECOND. Some of them ask you how you're feeling.",
      end: "There's a stone with a horse on it. It says FIRST, and under that it says your name." },
  ],
}),
    ],
  });
  globalThis.Threads = { span };
})();
