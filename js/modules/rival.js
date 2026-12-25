/* =============================================================
   MODULE — THE RIVAL
   Someone else came home from Black Noon the same winter you did, and they
   will be in your life for as long as both of you live. When you kill
   somebody of your own kind you take part of their strength, so it can end
   badly.

   State: s.rival = { name, aspect, rank, standing, alive, fate }
   - standing runs from -3 (would kill you) to +3 (would die for you)
   - their rank climbs on its own, roughly in step with yours, up to CAP
   Placeholders in event text: {rival}, {rivalAspect}, {rivalRank}.
   See docs/content/rival.md.
   ============================================================= */
(() => {
  const NAMES = ["Anton Vantrice", "Ines Marrow", "Oren Calloway", "Sable Ruiz", "Tobi Okonkwo",
    "Mirela Hask", "Jun Ashby", "Rook Delacroix", "Petra Wold", "Idris Lorne", "Nadia Corve", "Emre Halloran"];
  const BACKGROUNDS = [
    "the youngest child of {{a lesser}}, trained since they could walk",
    "a kid from the {{slums}} who has never been given anything",
    "the best student in their {{fort}}, and tired of hearing it",
  ];

  const R = s => s.rival;
  /* Never above the fourth rank. Only three people ever survived a Fourth
     Ordeal before the player, so a rival who did would break that count. */
  const CAP = 3;
  const alive = s => !!(s.rival && s.rival.alive);
  const rankName = r => RANKS[Math.min(r, RANKS.length - 1)].common;
  const standingWord = st => st <= -3 ? "would kill you" : st <= -1 ? "rival" : st === 0 ? "wary" : st <= 2 ? "something like a friend" : "would die for you";

  function syncFlags(s) {
    const r = s.rival, f = s.flags;
    const set = (flag, on) => { const i = f.indexOf(flag); if (on && i < 0) f.push(flag); if (!on && i >= 0) f.splice(i, 1); };
    set("rival_alive", alive(s));
    set("rival_hostile", alive(s) && r.standing <= -2);
    set("rival_friend", alive(s) && r.standing >= 2);
    set("rival_ahead", alive(s) && r.rank > s.rank);
  }

  function create(s) {
    const pick = a => a[Math.floor(Rng.next() * a.length)];
    const others = ASPECTS.filter(a => a.id !== s.aspect);
    s.rival = { name: pick(NAMES), aspect: pick(others).name, background: Lexicon.text(pick(BACKGROUNDS)),
                rank: 1, standing: -1, alive: true, fate: null };
    syncFlags(s);
  }

  /* Not every life has a rival. The first meeting is an ordinary event, and
     the rival only exists once it is drawn. */
  Hooks.on("draw", (s, ev) => {
    if (!s.rival && ev.id === "rv_meet") create(s);
    if (s.rival) syncFlags(s);
  });

  /* fx.rival: { standing:+n, kill:true, spare:true, die:"text" } */
  Hooks.on("effects", (s, fx, deltas) => {
    const r = s.rival;
    if (r && fx.rank && r.alive && r.rank <= s.rank && Rng.next() < 0.6) r.rank = Math.min(r.rank + 1, CAP);
    if (!fx.rival || !r) return;
    if (fx.rival.standing) r.standing = Math.max(-3, Math.min(3, r.standing + fx.rival.standing));
    if (fx.rival.climb && r.alive) r.rank = Math.min(r.rank + 1, CAP);
    if (fx.rival.kill && r.alive) {
      r.alive = false; r.fate = `Killed by you, as ${rankName(r.rank)}.`;
      if (!s.flags.includes("killed_rival")) s.flags.push("killed_rival");
    }
    if (fx.rival.die && r.alive) { r.alive = false; r.fate = fx.rival.die; }
    syncFlags(s);
  });

  Hooks.on("text", (str, s) => !str || !s?.rival ? str : str
    .replace(/\{rival\}/g, s.rival.name)
    .replace(/\{rivalAspect\}/g, s.rival.aspect)
    .replace(/\{rivalBackground\}/g, s.rival.background)
    .replace(/\{rivalRank\}/g, rankName(s.rival.rank)));

  /* Choice labels go through the UI, not the engine, so placeholders in
     them are filled here, once per draw. */
  Hooks.on("draw", (s, ev) => {
    if (!s.rival || !ev.id.startsWith("rv_")) return;
    ev._title = ev._title ?? ev.title;
    ev.title = Hooks.reduce("text", ev._title, s);
    for (const c of ev.choices) {
      c._label = c._label ?? c.label;
      c.label = Hooks.reduce("text", c._label, s);
    }
  });

  /* A death's cause is written straight from the check, so fill it here. */
  Hooks.on("death", s => { if (s.rival && s.cause) s.cause = Hooks.reduce("text", s.cause, s); });

  Hooks.on("sheet", S => {
    const r = S.rival; if (!r) return null;
    return `<div class="sheet-section">Rival</div><div class="sheet-line"><span>${r.name}</span><span>${r.alive
      ? `${rankName(r.rank)} · ${r.aspect} · ${standingWord(r.standing)}`
      : `Dead. ${r.fate ?? ""}`}</span></div>`;
  });

  Hooks.on("endTiles", S => {
    const r = S.rival; if (!r) return null;
    return [["Your rival", r.alive
      ? `${r.name} outlived you, as ${rankName(r.rank)}. At the end ${/^would/.test(standingWord(r.standing)) ? "they" : "they were"} ${standingWord(r.standing)}.`
      : `${r.name}. ${r.fate ?? ""}`, "wide"]];
  });

  Pack.add({
    id: "rival",
    achievements: {
      killed_rival: { name:"Only One of You", desc:"You killed the rival who had been following you since the winter you became {{a r1}}." },
      rival_saved: { name:"Saved by a Rival", desc:"Your oldest rival came back for you when nobody else would." },
    },
    events: [
{
  /* Once per life at most. About half of the lives that get this far meet a
     rival; the rest never do. */
  id:"rv_meet", once:true, weight:6, days:5,
  requires:{ chapter:["awakened"] },
  title:"Someone Else Who Made It",
  text:"Someone's waiting for you behind the police tape. You don't know the face. They know yours.\n\n\"The night you woke up,\" they say. \"There were two of us on that last stretch before the {{crossing}}. You were running. You never looked up.\" Their name's {rival}: {rivalBackground}. Their {{gift}} is {rivalAspect}.\n\n\"I got there first,\" says {rival}. \"I just wanted you to know that there was somebody to beat.\"",
  choices:[
    { label:"Shake their hand. They did get there first.", effects:{ stats:{ renown:1 }, rival:{ standing:2 } },
      text:"They look at your hand as if it might be a trick. Then they shake it. \"All right,\" {rival} says." },
    { label:"Tell them it wasn't a race.", hint:"Cunning",
      check:{ stat:"cunning", dc:9, dcScale:2 },
      success:{ text:"A few people laugh. {rival} doesn't, but one corner of their mouth moves.", effects:{ stats:{ cunning:1, renown:2 } } },
      failure:{ text:"It sounds nastier than you meant it to. {rival} smiles. You'll get to know that smile.", effects:{ rival:{ standing:-1 } } } },
    { label:"Ignore them.", effects:{ stats:{ willpower:1 }, rival:{ standing:-1 } },
      text:"You fill in your forms as if nobody was there. You can feel them watching you the whole time." },
  ]
},
{
  id:"rv_gate", weight:12, cooldown:120, days:30,
  requires:{ chapter:["awakened", "ascended"], flags:{ all:["rival_alive"] } },
  title:"{rival} Got There First",
  text:"They called both of you, and {rival} lives closer. When you get there, they're already standing over {{a monster}}.\n\n\"Mine,\" they say, without turning round.\n\nBehind them, it starts to get up.",
  variants:[
    "You and {rival} come running from opposite ends of the city, and meet in the middle, completely out of breath.\n\nThere's something enormous between you.",
    "{rival} is {rivalRank} now. You run into each other at {{a rift}} that neither of you was sent to.\n\n\"I knew you'd come,\" they say. They don't sound unhappy about it.",
  ],
  choices:[
    { label:"Fight it together.", hint:"Willpower",
      check:{ stat:"willpower", dc:12, dcScale:2, dcEra:1, fatal:6, fatalKind:"gate",
        fatalText:"It was too strong for one of you. It was too strong for two of you as well.",
        fatalCause:"Killed at {{a rift}}, fighting next to {rival}." },
      success:{ text:"You get it between you, and it goes down. You both know who hit it last. Neither of you brings it up.", effects:{ stats:{ renown:3 }, kill:{ rank:1, size:2 }, rival:{ standing:1 } } },
      failure:{ text:"It goes down in the end. You go home with their blood on your coat, and they go home with yours.", effects:{ stats:{ vitality:-3 }, kill:{ rank:1, size:1 }, rival:{ standing:1 } } } },
    { label:"Let them have it, and watch how they fight.", hint:"Perception",
      check:{ stat:"perception", dc:12, dcScale:2, dcEra:1 },
      success:{ text:"In ten minutes you learn more about {rivalAspect} than you had from ten years of gossip. {rival} knows that you're watching, and shows off a little.", effects:{ stats:{ perception:3 }, flags:{ add:["knows_rival"] } } },
      failure:{ text:"You learn that they're better than you'd hoped.", effects:{ stats:{ willpower:-1 }, rival:{ climb:true } } } },
    { label:"Get in first and steal the kill.", hint:"Vitality",
      check:{ stat:"vitality", dc:13, dcScale:2, dcEra:1, fatal:6, fatalKind:"gate",
        fatalText:"You jump at it. It was waiting for one of you to do that.",
        fatalCause:"Killed at {{a rift}}, trying to steal a kill from {rival}." },
      success:{ text:"You get the {{cinders}}. You also get a very long look from {rival}.", effects:{ stats:{ renown:2 }, kill:{ rank:1, size:2 }, rival:{ standing:-2 } } },
      failure:{ text:"You run into each other, and it nearly gets both of you.", effects:{ stats:{ vitality:-4 }, rival:{ standing:-1 } } } },
  ]
},
{
  id:"rv_news", weight:8, cooldown:200, days:20,
  requires:{ chapter:["awakened", "ascended", "transcendent"], flags:{ all:["rival_alive"] } },
  title:"News Of {rival}",
  text:"You hear about {rival} the way you hear about everybody: late, and from someone who wasn't there.\n\nThey're {rivalRank} now. People say they've been asking about you.",
  choices:[
    { label:"Send them a message.", effects:{ rival:{ standing:1 } },
      text:"\"Still alive,\" you write. Three weeks later you get an answer: \"Same.\" You keep it." },
    { label:"Train harder. You won't let them get ahead.", effects:{ stats:{ willpower:2, vitality:1 } },
      text:"You think about that last stretch before the {{crossing}} the whole time. You shave four seconds off your best run." },
    { label:"Ask around about what they've been up to.", hint:"Cunning",
      check:{ stat:"cunning", dc:12, dcScale:2 },
      success:{ text:"They're doing well, and they're lonely. They keep a list of everyone who came out of that {{crossing}} with them. The names have been crossed out, one by one. Yours is the only one left.", effects:{ stats:{ cunning:2 }, flags:{ add:["knows_rival"] } } },
      failure:{ text:"Most of what you hear is made up. Some of it is about you.", effects:{ stats:{ renown:-1 } } } },
  ]
},
{
  id:"rv_duel", weight:20, once:true, days:30,
  requires:{ chapter:["awakened", "ascended", "transcendent"], flags:{ all:["rival_alive", "rival_hostile"] } },
  title:"{rival} Comes For You",
  text:"It happens in the {{farside}}, a long way from anyone who could see.\n\n{rival} steps out from behind a wall. They're ready to fight, and you can already feel their {{gift}} in the air. When you kill {{a r1}}, you take part of their strength. You've both always known that.\n\n\"It was always going to be one of us,\" they say. Their voice isn't steady.",
  choices:[
    { label:"Fight.", hint:"Vitality. Only one of you will walk away.",
      check:{ stat:"vitality", dc:14, dcScale:2, dcEra:1, fatal:4, fatalKind:"murdered",
        fatalText:"They were right. It was always going to be one of you.",
        fatalCause:"Killed in the {{farside}} by {rival}." },
      success:{ text:"It's long, and it's ugly, and at the end {rival} is lying on the ground. Their strength comes to you. You'd give it back if you could.", effects:{ stats:{ vitality:-5, renown:3 }, kill:{ rank:1, size:3 }, rival:{ kill:true } } },
      failure:{ text:"Neither of you can finish it. You both limp away, in different directions.", effects:{ stats:{ vitality:-8 }, rival:{ standing:1 } } } },
    { label:"Talk to them. You know them better than they think.", requires:{ flags:{ all:["knows_rival"] } }, hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:1, fatal:4, fatalKind:"murdered",
        fatalText:"You say the right thing. You say it one second too late.",
        fatalCause:"Killed in the {{farside}} by {rival}, in the middle of a sentence." },
      success:{ text:"You tell them you know about the list. You know why your name isn't crossed out.\n\n{rival} lowers their hands. After a while they sit down on the broken wall, and you sit down next to them. It gets dark. Neither of you says anything.", effects:{ stats:{ willpower:4, renown:2 }, rival:{ standing:4 } } },
      failure:{ text:"They hear you, and it doesn't stop them. You barely get away.", effects:{ stats:{ vitality:-7 } } } },
    { label:"Run.", hint:"Cunning",
      check:{ stat:"cunning", dc:13, dcScale:2, dcEra:1, fatal:5, fatalKind:"murdered",
        fatalText:"They know this place better than you do.",
        fatalCause:"Hunted down in the {{farside}} by {rival}." },
      success:{ text:"You lose them in the ruins. They'll try again.", effects:{ stats:{ cunning:2, renown:-2 } } },
      failure:{ text:"You get away, with a wound that takes a year to heal.", effects:{ stats:{ vitality:-6 } } } },
  ]
},
{
  id:"rv_rescue", weight:16, once:true, days:30,
  requires:{ chapter:["awakened", "ascended", "transcendent"], flags:{ all:["rival_alive", "rival_friend"] } },
  title:"{rival} Comes Back For You",
  text:"This one was graded much too low. You're flat on your back under something huge, and nobody is answering on the radio.\n\nThen the wall on your left explodes, and {rival} comes through the hole with their {{gift}} blazing.\n\n\"You owe me one,\" they say.",
  choices:[
    { label:"Get up and fight.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:2, size:2 }, flags:{ add:["rival_saved"] } },
      text:"It takes the two of you an hour. Afterwards you sit on the rubble and share the last of their water. \"I was closer,\" {rival} says. \"That's all.\" They live on the other side of town." },
  ]
},
{
  id:"rv_fall", weight:5, once:true, days:10,
  requires:{ chapter:["ascended", "transcendent", "supreme"], flags:{ all:["rival_alive"] } },
  title:"{rival}",
  text:"Somebody mentions it in a queue. They don't know that you knew each other.\n\n{rival} died at {{a rift}} last week. They were {rivalRank}. It was graded two levels too low. They held it long enough for everyone behind them to get out.",
  choices:[
    { label:"Go and see the place.", effects:{ stats:{ willpower:3, tether:1 }, rival:{ die:"Died holding {{a rift}} so that others could get out." } },
      text:"There's nothing there except burnt ground. Someone has left a list of names under a stone, all of them crossed out except one." },
    { label:"Drink to them, and go back to work.", effects:{ stats:{ cunning:1 }, rival:{ die:"Died holding {{a rift}} so that others could get out." } },
      text:"You order two glasses. You drink yours, and leave the other one on the bar." },
  ]
},
    ],
  });
})();
