/* =============================================================
   THE SIXTH ORDEAL — THE WORLD WITHOUT ENDINGS
   A world where nothing ends, and somebody has to become its ending. This
   pack adds the offer, the Ordeal, and a way for the life of a sun to end.
   See docs/content/sixth-nightmare.md.
   ============================================================= */
Pack.add({
  id: "sixth-nightmare",

  nightmares: {
    sixth: [ { id:"sx_unwritten", name:"The World Without Endings", entry:"sx_1" } ],
  },

  achievements: {
    divine: { name:"A True Sun", desc:"You won the Sixth {{trial}}. There's no word for that. Nobody ever needed one." },
    wrote_a_law: { name:"Only Light", desc:"You let go of the person you were, and became the sunset." },
  },

  events: [
/* ---------- the offer ---------- */
{
  /* Not `once`: "Not yet" has to lead somewhere (see docs/development.md). */
  id:"sx_offer", chapter:"sacred", weight:20, cooldown:30, days:300,
  requires:{ flags:{ all:["seeking_sixth"], none:["declined_sixth"] }, stats:{ willpower:{ min:70 }, essence:{ min:70 } } },
  title:"The Sixth {{trial}}",
  text:"You've been looking for the next {{well}} for thousands of years, and it was in plain sight.\n\nIt's in the {{caller}} itself. When the sun goes out at {{noon}} and everybody covers their eyes, there's a black disc in the sky. That's the opening. Nobody ever went to look, because nobody could stand to.\n\nThe people in the old ruins knew about the Sixth {{trial}}. They wrote that whoever wins it stops being a small sun and becomes a real one. They didn't write down any names.",
  choices:[
    { label:"Go in.", hint:"This is almost certain death. There's no way out except winning.",
      effects:{ nightmare:"sixth" },
      text:"At noon, all over the world, people cover their eyes. One small light goes up to meet the dark." },
    { label:"Not yet. You have plenty of time.", effects:{ stats:{ willpower:4, essence:4 } },
      text:"You'll be here for the next one, and the one after that. You watch the black disc until it goes away." },
    { label:"Never. You'll stay here, and look after people.", hint:"They won't ask you again.", effects:{ stats:{ renown:10, tether:2 }, flags:{ add:["declined_sixth"] } },
      text:"You turn your back on it. There's a village below you with a broken well, the ordinary kind. You start with that." },
  ]
},

/* ------------------------------------------------ the Ordeal ---- */
{
  id:"sx_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The World Without Endings",
  text:"It's evening, by the sea. It looks peaceful. It takes you a long time to notice what's wrong.\n\nNothing here ever ends. The sun has been setting for millions of years and it's still not down. There's a wave on the beach that never finishes breaking. In the village, an old woman has been dying for ten thousand years, with her whole family around the bed. They can't cry, and they can't go home, because she isn't dead yet.\n\nThis world was made without endings. You're the first person here who knows what one is.",
  choices:[
    { label:"Sit down with the old woman.", hint:"Perception",
      check:{ stat:"perception", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You sit down with her family around the bed. After a while you can't remember arriving. You're still there.",
        fatalCause:"Still sitting by Oda's bed, in a world where nothing ends." },
      success:{ text:"Her name is Oda. You sit with her for a thousand years, and she tells you all of it: the boat, the bad husband, the good one, the dog. She's told it many times. \"It's a good story,\" she says. \"I'd like to get to the end.\"", effects:{ stats:{ perception:8 }, flags:{ add:["sx_understood"] }, goto:"sx_2" } },
      failure:{ text:"You sit with her. You don't understand everything she's trying to tell you, but you see how tired she is.", effects:{ stats:{ perception:3, tether:-2 }, goto:"sx_2" } } },
    { label:"Make one wave break.", hint:"Willpower. It has never happened here.",
      check:{ stat:"willpower", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You push against the wave with all you have. It's not the wave that breaks.",
        fatalCause:"Broken by a wave that wouldn't fall, in a world where nothing ends." },
      success:{ text:"You push at it for a hundred years. Then it falls, and hisses up the sand, and goes back. It's the first thing that has ever ended here. In the village, all the dogs start to bark.", effects:{ stats:{ willpower:8 }, flags:{ add:["sx_forced"] }, goto:"sx_2" } },
      failure:{ text:"It half breaks. It stays like that, bent over the sand. But you felt it move.", effects:{ stats:{ willpower:3, tether:-2 }, goto:"sx_2" } } },
  ]
},
{
  id:"sx_2", scripted:true, once:true, days:0, fixedTime:true,
  title:"The World Without Endings",
  text:"You know what this world needs now. Somebody has to become its ending.\n\nYou'd be there every time a sun goes down, and every time a wave breaks, and next to every bed. You'd be there for ever, everywhere at once. There wouldn't be much left of the person you are.\n\nOda's family has turned round to look at you. They've understood too. You only have to decide what kind of ending you'll be.",
  choices:[
    { label:"A kind one: nothing ends until it's ready.", hint:"Willpower",
      check:{ stat:"willpower", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You try to decide, for every single thing, when it's ready. There are too many of them.",
        fatalCause:"Lost in the Sixth {{trial}}, deciding when everything should end." },
      success:{ text:"The sun goes down. Oda says \"oh, there it is,\" and closes her eyes. Her family cries, and after a while they go home, and somebody makes soup.\n\nYou're in all of it. And in the middle of all of it there's still somebody who remembers being seventeen, and afraid of the dark.", effects:{ goto:"sx_resolve", flags:{ add:["sx_gentle"] } } },
      failure:{ text:"You're a little too quick. Things end just before they're ready. You'll notice it in every sunset from now on.", effects:{ goto:"sx_resolve", stats:{ tether:-4 } } } },
    { label:"A fair one: everything ends in its time, no exceptions.", hint:"Cunning",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"No exceptions. You were standing closest.",
        fatalCause:"Ended by the rule they had just made, in the Sixth {{trial}}." },
      success:{ text:"No favourites and no exceptions. You set it going like a clock, and the world breathes out. Oda goes at her time, and so does the wave, and so does the evening.\n\nYou're mostly a clock now. The part that isn't is pleased with how it turned out.", effects:{ goto:"sx_resolve", flags:{ add:["sx_exact"] } } },
      failure:{ text:"It works, with one exception. You can't end. You don't know if that's a mistake.", effects:{ goto:"sx_resolve", stats:{ tether:-4 } } } },
  ]
},
{
  id:"sx_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{A r6}}",
  text:"The {{trial}} lets you go, and there's no place left that's the right size for you.\n\nYou're {{a r6}}: a true sun. Everybody in the old ruins was waiting for one, and nobody lived to see it. The mark on your wrist has six rings around it, and when you look closely, it's your own fingerprint. It always was.\n\nSomewhere far below, somebody is watching a sunset, and you can feel it.",
  choices:[
    { label:"Rise.", effects:{ rank:1, chapter:"divine", stats:{ essence:40, willpower:20, renown:40 }, flags:{ add:["divine"] }, conquered:true, goto:"dv_first" },
      text:"People will remember that morning. There were two suns in the sky for almost an hour, and nobody was afraid." },
  ]
},

/* ---------- a Divine life ---------- */
{
  id:"dv_first", chapter:"divine", weight:60, once:true, days:10,
  title:"What Does A Sun Do All Day",
  text:"Nobody gives you orders any more. There's no next {{trial}}, no higher rank. The {{caller}} has been pulling at you since you were seventeen, and this morning it's quiet.\n\nFor the first time in your life, you can do anything you like. What will it be?",
  choices:[
    { label:"Watch over the people who are still climbing.", effects:{ stats:{ renown:20, tether:4 }, flags:{ add:["divine_watcher"] } },
      text:"There's a boy on the coast who can't sleep. You make the morning come in at his window, a little early." },
    { label:"Go and see the far ends of the {{farside}}.", effects:{ stats:{ perception:12, essence:10 }, flags:{ add:["divine_wanderer"] } },
      text:"You walk for six hundred years. There's a forest out there that hums. Nobody has a name for it, so you give it your mother's." },
    { label:"Do nothing for a thousand years, and find out who you are now.", effects:{ stats:{ willpower:12 }, flags:{ add:["divine_still"] } },
      text:"You lie on a hill and look at the sky. Around the seventh century, you catch yourself humming." },
  ]
},
{
  id:"dv_ages", chapter:"divine", weight:30, cooldown:20, days:300,
  title:"Ages",
  text:"Cities get built in the {{farside}}, and fall down, and get built again. Some of the people in them pray to you, with names you didn't choose.\n\nThe {{caller}} is still marking seventeen-year-olds. Most of them die in their First {{trial}}. You feel it every time.",
  variants:[
    "Someone climbs up to see you. She's {{a r5}} now. You remember her as a scared little girl with a new mark on her wrist. She asks what it's like, being you.\n\nYou open your mouth, and find that you don't know how to put it.",
    "Far down in the {{farside}}, something very old wakes up, looks at you, and goes back to sleep.\n\nYou're both relieved.",
  ],
  choices:[
    { label:"Answer one prayer, without saying who you are.", effects:{ stats:{ renown:6, tether:2 } },
      text:"A man has lost his daughter's goat. He finds it on the roof the next morning. They talk about it for years." },
    { label:"Let the centuries go by, and do your work.", effects:{ stats:{ willpower:6, essence:6 } },
      text:"Suns set and waves break. You're there for all of it." },
    { label:"Let go of the person you were, and be only the sun.", hint:"This ends your life.",
      effects:{ flags:{ add:["wrote_a_law"] }, death:{ kind:"woven", text:"Let go, and became only light. Somewhere, people still say that the sunsets are kinder than they used to be." } } },
  ]
},
  ],

  patch() {
    /* The end screen's headline for the Divine ending. */
    Hooks.on("endTitle", (title, S) => S.causeKind === "woven" ? "Became Light" : title);
    /* Divine is the most impressive thing a life can do, so its achievement
       goes first on the end screen (ACHIEVEMENTS is shown in key order). */
    const rest = Object.entries(ACHIEVEMENTS).filter(([k]) => k !== "divine");
    for (const [k] of rest) delete ACHIEVEMENTS[k];
    for (const [k, v] of rest) ACHIEVEMENTS[k] = v;
  },
});
