/* =============================================================
   REGION OF THE UNDERDAY — THE HANGING FOREST
   A forest that grows upside down, and a Crossing at the bottom. Ends at
   sl_return, like every region. See docs/content/hanging-forest.md.
   ============================================================= */
Pack.add({
  id: "hanging-forest",

  solstice: [
    { id:"sol_hanging", name:"The Hanging Forest", entry:"hf_1",
      blurb:"A forest that grows upside down from a ceiling of stone. The ground is a very long way below." },
  ],

  memories: {
    rootsilk: { name:"Coil of Rootsilk", type:"Utility", rank:"Dormant",
      desc:"Pale thread from the Hanging Forest. It can hold forty people.",
      stats:{ vitality:1, perception:2 } },
  },

  echoes: {
    canopy_crawler: { name:"Canopy Crawler", rank:"Dormant", bound:1,
      desc:"It has long legs and lives upside down. You'll usually find it on the ceiling.",
      stats:{ perception:2, cunning:1 } },
  },

  achievements: {
    climbed_down: { name:"All the Way Down", desc:"You climbed down the whole Hanging Forest on your first {{noon}}." },
  },

  events: [
{
  id:"hf_1", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Hanging Forest",
  text:"You wake up lying on your back in a pile of leaves, and you're looking down.\n\nIt takes a moment to make sense. You're at the top of a tree that grows upside down, out of a ceiling of grey stone. Thousands of trees hang there with you. The ground is so far below that it looks blue.\n\nThe way home is down there somewhere. You can hear other {{r0s}} waking up in the branches. One of them is screaming.",
  choices:[
    { label:"Call the others over before someone falls.", hint:"Willpower",
      check:{ stat:"willpower", dc:8 },
      success:{ text:"Six people climb over to your branch. One of them, a girl from {{a fort}}, has already noticed that the pale threads between the trees are strong enough to stand on.", effects:{ stats:{ willpower:2, renown:2 }, flags:{ add:["hf_band"] } } },
      failure:{ text:"Two people answer. The rest are too scared to listen. After a while, the screaming stops, and that's worse.", effects:{ stats:{ willpower:-1 } } },
      effects:{ goto:"hf_2" } },
    { label:"Start climbing down, alone, right now.",
      effects:{ stats:{ vitality:1, cunning:1 }, flags:{ add:["hf_alone"] }, goto:"hf_2" },
      text:"You go down hand under hand, and you don't look at the blue." },
    { label:"Lie still and watch the forest first.", hint:"Perception",
      check:{ stat:"perception", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"You lie still for an hour. Something under your branch takes you for dead, and it's hungry.",
        fatalCause:"Taken from below in the Hanging Forest." },
      success:{ text:"The pale threads aren't spider silk. The forest grows them. But things live on the underside, with long legs, and they attack whatever makes the threads shake.\n\nSo: climb on the bark, and stay off the silk.", effects:{ stats:{ perception:3 }, flags:{ add:["hf_silk"] } } },
      failure:{ text:"Some of the branches move when there's no wind. That's all you find out before you lose your nerve.", effects:{ stats:{ willpower:-1 } } },
      effects:{ goto:"hf_2" } },
  ]
},
{
  id:"hf_2", scripted:true, once:true, days:5, fixedTime:true,
  title:"The Hanging Forest",
  text:"You've been climbing down for five days. You sleep tied to a branch and drink the water that collects in the leaves.\n\nToday your tree ends. The next one starts on the other side of a gap, a hundred feet of empty air. A single rope of pale silk crosses it. Something with long legs is hanging under the middle, not moving.",
  choices:[
    { label:"Cross on the silk, very slowly.", hint:"Vitality",
      check:{ stat:"vitality", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"Halfway across, the silk trembles. The thing under it turns over.",
        fatalCause:"Fell into the blue from the silk of the Hanging Forest." },
      success:{ text:"It never moves. When you get to the other side your hands are shaking so badly that it takes you three tries to cut a piece of the silk to keep.", effects:{ stats:{ vitality:1, perception:1 }, memory:"rootsilk", flags:{ add:["hf_crossed"] } } },
      failure:{ text:"You make it, with no skin left on your palms.", effects:{ stats:{ vitality:-2 } } },
      effects:{ goto:"hf_3" } },
    { label:"Kill the thing first, while it's asleep.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"It wasn't asleep.",
        fatalCause:"Killed by a crawler in the Hanging Forest." },
      success:{ text:"You crawl out above it and drive a sharp branch down between its legs. It drops without a sound.\n\nThat night {{a thrall}} comes to you. It hangs upside down over your head and keeps watch.", effects:{ stats:{ vitality:-2, renown:2 }, kill:{ rank:0, size:2 }, echo:"canopy_crawler", flags:{ add:["blooded"] } } },
      failure:{ text:"You only hurt it. It lets go and disappears into the blue, and you spend the day waiting for it to climb back up.", effects:{ stats:{ vitality:-3 } } },
      effects:{ goto:"hf_3" } },
    { label:"Go the long way round, on the bark.", requires:{ flags:{ all:["hf_silk"] } }, hint:"Perception. Slower, and much safer.",
      effects:{ stats:{ perception:2, cunning:1 }, flags:{ add:["hf_bark"] }, goto:"hf_3" },
      text:"It takes two more days. The things on the silk never even turn their heads." },
  ]
},
{
  id:"hf_3", scripted:true, once:true, days:6, fixedTime:true,
  title:"The {{crossing}}",
  text:"The lowest branches stop sixty feet above the ground. Under them is a meadow of grey grass, and in the middle of the meadow is the {{crossing}}, a ring of white stone.\n\nThe grass is full of heavy, low animals that can't climb. They have learned to wait here for whatever falls.\n\nForty {{r0s}} are sitting in the branches, looking down.",
  choices:[
    { label:"Drop, and run for it.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"It's a good landing and a good run. The meadow is wider than it looked from above.",
        fatalCause:"Caught in the meadow under the Hanging Forest." },
      success:{ text:"You land, roll and run. The grass bursts open behind you. You dive through the ring.", effects:{ stats:{ vitality:-1, renown:3 }, flags:{ add:["climbed_down"] }, goto:"sl_return" } },
      failure:{ text:"You get there with teeth in your coat. You leave them the coat.", effects:{ stats:{ vitality:-4 }, flags:{ add:["climbed_down"] }, goto:"sl_return" } } },
    { label:"Lower everyone down on a rope of silk.", requires:{ flags:{ any:["hf_crossed", "hf_band"] } }, hint:"Cunning. Forty people have to trust you.",
      check:{ stat:"cunning", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"The silk holds. The branch doesn't.",
        fatalCause:"Fell with the rope over the Hanging Forest's {{crossing}}." },
      success:{ text:"One branch hangs almost straight over the ring. You tie the silk to it, and forty people slide down one after another before the animals work out what's going on. You go last.", effects:{ stats:{ cunning:2, renown:5 }, flags:{ add:["climbed_down", "carried_them"] }, goto:"sl_return" } },
      failure:{ text:"Thirty people get down before the grass starts to move. You're the thirty-first, and you fall the last ten feet.", effects:{ stats:{ vitality:-3, renown:2 }, flags:{ add:["climbed_down"] }, goto:"sl_return" } } },
    { label:"Let someone else drop first, and run while the animals are busy.", hint:"Cunning",
      check:{ stat:"cunning", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"Everybody had the same idea. When the first one drops, they all drop, right on top of you.",
        fatalCause:"Killed in the crowd under the Hanging Forest." },
      success:{ text:"A boy goes first, and he makes it. While the whole meadow is chasing him, you drop on the other side and run. You don't look at the people who go after you.", effects:{ stats:{ cunning:3 }, flags:{ add:["left_them"] }, goto:"sl_return" } },
      failure:{ text:"You wait too long. By the time you drop, everything in the grass is awake and angry.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
  ]
},
  ],
});
