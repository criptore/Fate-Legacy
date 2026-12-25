/* =============================================================
   THIRD ORDEAL — THE ENDLESS FLEET
   Ten thousand ships, a thousand years at sea, and years of the player's
   life spent inside. See docs/content/fleet-never-lands.md.
   ============================================================= */
Pack.add({
  id: "fleet-never-lands",

  nightmares: {
    third: [ { id:"tn_fleet", name:"The Endless Fleet", entry:"tn3_1" } ],
  },

  memories: {
    shoreless_chart: { name:"Josef's Map", type:"Utility", rank:"Ascended",
      desc:"A sea map that took a thousand years. All the shores are crossed out except one.",
      stats:{ perception:4, cunning:2 } },
  },

  echoes: {
    shepherd_calf: { name:"Young Shepherd", rank:"Ascended", bound:4,
      desc:"It swims in circles around you, as if you were a ship that might get lost.",
      stats:{ vitality:4, willpower:2 } },
  },

  achievements: {
    made_landfall: { name:"Land", desc:"You brought ten thousand ships to a shore after a thousand years at sea." },
  },

  events: [
{
  id:"tn3_1", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Endless Fleet",
  text:"You wake up on the deck of a ship, with salt in your mouth and rope burns on your hands.\n\nThere are ten thousand ships around you, and they've been at sea for a thousand years. Nobody on board has ever seen land. They're looking for the shore that was promised to their ancestors. Every night they sing about it.\n\nSomething huge swims under the fleet. They call it the Shepherd, and it's from the {{dark5}}. When a ship drifts too far away, the Shepherd pushes it back.\n\nThe other {{r2s}} who came in with you are out there somewhere, on other ships.",
  choices:[
    { label:"Study the old maps, and find out where you're going.", hint:"Perception",
      check:{ stat:"perception", dc:20 },
      success:{ text:"Every map puts the promised shore somewhere else. Each one has been crossed out by somebody who got there and found only water. On the newest map there isn't any shore at all.", effects:{ stats:{ perception:4 }, flags:{ add:["fleet_charts"] } } },
      failure:{ text:"You read for a year. No two maps agree. You start to think that nobody on this ship knows where it's going.", effects:{ stats:{ perception:1, willpower:-1 } } },
      effects:{ goto:"tn3_2" } },
    { label:"Row from ship to ship and find the others.", hint:"Cunning",
      check:{ stat:"cunning", dc:20, fatal:6, fatalKind:"nightmare",
        fatalText:"You've rowed too far out. The Shepherd pushes you back towards the fleet, the way it always does. Your boat is very small.",
        fatalCause:"Crushed in a rowing boat by the Shepherd of the Endless Fleet." },
      success:{ text:"It takes you three years. You find five of them. Ines has been made a captain, Josef a cook. One is a priest, one is in prison, and one is a nine-year-old boy, and he's furious about it. Between you, you know more about this fleet than anyone.", effects:{ stats:{ cunning:4, renown:3 }, flags:{ add:["fleet_allies"] } } },
      failure:{ text:"You find two. Then a third one finds you, and tells you to stay out of her way.", effects:{ stats:{ vitality:-4, cunning:1 } } },
      effects:{ goto:"tn3_2" } },
    { label:"Dive down at night to see the Shepherd.", hint:"Willpower. It's from the {{dark5}}.",
      check:{ stat:"willpower", dc:20, fatal:6, fatalKind:"nightmare",
        fatalText:"You get close enough to see it. That's also close enough for it to see you.",
        fatalCause:"Drowned under the Endless Fleet, very close to the Shepherd." },
      success:{ text:"There's more than one. It's a whole herd, with old ones and young ones. The old ones have scars all over their backs, on the side away from the ships. Something has been attacking them, and they've kept it off you.", effects:{ stats:{ willpower:4 }, flags:{ add:["fleet_herd"] } } },
      failure:{ text:"You see an eye as big as a sail, and you come up as fast as you can. You don't sleep for a week.", effects:{ stats:{ vitality:-3, willpower:1 } } },
      effects:{ goto:"tn3_2" } },
  ]
},
{
  id:"tn3_2", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Endless Fleet",
  text:"Eleven years go by. You learn the songs. You bury friends.\n\nThen a ship at the edge of the fleet reports something on the horizon. It's a storm, a wall of black cloud that doesn't move with the wind. The Shepherd turns the whole fleet away from it at once.\n\nIn the old logbooks, you find that this has happened many times before. The fleet isn't sailing towards anything. It's running away from that storm, and it's been running for so long that everyone has forgotten.",
  choices:[
    { label:"Take one ship into the storm, and see what's inside.", hint:"Vitality",
      check:{ stat:"vitality", dc:25, fatal:6, fatalKind:"nightmare",
        fatalText:"The ship goes into the dark. Nobody sees it come out.",
        fatalCause:"Lost in the storm behind the Endless Fleet." },
      success:{ text:"The promised shore is inside. The songs got every detail right, down to the white rocks. But it's rotten. Something from the {{dark4}} lives in the ground, and black roots come out of the beach towards you. You cut one, and it bleeds.", effects:{ stats:{ vitality:-5, renown:6 }, kill:{ rank:4, size:1 }, flags:{ add:["fleet_shore"] } } },
      failure:{ text:"You turn back before the clouds close behind you. Half of your crew is gone. The others never talk about what they heard.", effects:{ stats:{ vitality:-7, willpower:2 } } },
      effects:{ goto:"tn3_3" } },
    { label:"Call all the captains together and tell them the truth.", hint:"Willpower. They won't want to hear it.",
      /* Deliberately high: at this rank Willpower averages ~39, and talking
         ten thousand captains out of a thousand-year-old song should fail
         about half the time. */
      check:{ stat:"willpower", dc:44, fatal:6, fatalKind:"nightmare",
        fatalText:"They listen, and then they vote. They'd rather have the song than you.",
        fatalCause:"Thrown overboard by the captains of the Endless Fleet, for telling them the truth." },
      success:{ text:"They don't believe you. Then the outer ships see the storm again, closer. An old captain called Ruda stands up and says that her grandmother told her the same thing, and she was too ashamed to repeat it.\n\nThat night, nobody sings.", effects:{ stats:{ willpower:4, renown:6 }, flags:{ add:["fleet_council"] } } },
      failure:{ text:"They vote you off the ship. You spend a year gutting fish at the edge of the fleet, with a very good view of the storm.", effects:{ stats:{ renown:-3, willpower:2 } } },
      effects:{ goto:"tn3_3" } },
    { label:"Hunt one of the young Shepherds.", hint:"Vitality. The herd will be close.",
      check:{ stat:"vitality", dc:24, fatal:6, fatalKind:"nightmare",
        fatalText:"The young one is slow. Its mother isn't.",
        fatalCause:"Killed by the mother of a young Shepherd, under the Endless Fleet." },
      success:{ text:"You kill it. For a whole day the herd doesn't move, and you understand that they're grieving.\n\nThat night its {{thrall}} comes to you, and swims in circles around you, as if you were a ship.", effects:{ stats:{ vitality:-4, renown:4 }, kill:{ rank:2, size:2 }, echo:"shepherd_calf", flags:{ add:["fleet_calf"] } } },
      failure:{ text:"You only wound it. The herd goes mad, and for three days the waves are as high as masts. Forty ships sink. Everybody knows whose fault it was.", effects:{ stats:{ vitality:-6, renown:-3 } } },
      effects:{ goto:"tn3_3" } },
  ]
},
{
  id:"tn3_3", scripted:true, once:true, days:60, fixedTime:true,
  title:"The Endless Fleet",
  text:"The storm is faster than the ships now. It will catch you before the end of the year.\n\nEveryone has a different idea. A captain called Ines wants to turn round and take the shore back. Another one wants to kill the Shepherd, so that the fleet can go where it likes. Josef, who cooks on your ship and who used to draw maps, has stopped talking to anybody. He's building something at the bottom of the flagship.\n\nHowever it goes, the fleet has to stop running. That's what ends this {{trial}}.",
  choices:[
    { label:"Turn the whole fleet round and take back the shore.", requires:{ flags:{ any:["fleet_shore", "fleet_council"] } }, hint:"Willpower. Ten thousand ships have to follow you.",
      check:{ stat:"willpower", dc:6, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"They follow you into the dark. The thing in the ground has been waiting a thousand years for that.",
        fatalCause:"Killed on the promised shore, with the Endless Fleet behind them." },
      success:{ text:"Ten thousand ships turn at the same time. Nobody alive has ever seen that.\n\nThe fighting on the beach lasts for three months. When it's over the ground is clean, and children who've never stood on anything that didn't move are falling over in the sand, laughing. The Shepherds stay offshore for one more night. Then they swim away.", effects:{ stats:{ willpower:5, renown:12 }, kill:{ rank:4, size:2 }, memory:"shoreless_chart", flags:{ add:["made_landfall", "carried_them"] }, goto:"tn_resolve" } },
      failure:{ text:"You take the shore. A third of the ships are gone, and the tide is red, and you're too tired to stand up when the {{trial}} ends.", effects:{ stats:{ vitality:-10, willpower:2, renown:6 }, flags:{ add:["made_landfall"] }, goto:"tn_resolve" } } },
    { label:"Kill the oldest Shepherd, and let the fleet choose.", hint:"Vitality. It's from the {{dark5}}, and it's in its own sea.",
      check:{ stat:"vitality", dc:6, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You jump in with the oldest thing in the sea. One of you comes up again.",
        fatalCause:"Killed by the oldest Shepherd, under the Endless Fleet." },
      success:{ text:"It takes you two days, and the sea is white with foam. When the old Shepherd sinks, there's nobody left to push the ships around.\n\nThey don't run. Very slowly, all ten thousand of them turn and face the storm. The {{trial}} ends there. You never find out what they did next.", effects:{ stats:{ vitality:-6, renown:10 }, kill:{ rank:4, size:1 }, flags:{ add:["freed_the_fleet"] }, goto:"tn_resolve" } },
      failure:{ text:"It dies, and you nearly do too. They're still pulling you out of the water when the {{trial}} ends.", effects:{ stats:{ vitality:-11, willpower:2 }, kill:{ rank:4, size:1 }, goto:"tn_resolve" } } },
    { label:"Help Josef finish what he's building.", requires:{ flags:{ any:["fleet_allies", "fleet_charts"] } }, hint:"Cunning",
      check:{ stat:"cunning", dc:6, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You promised them a shore, and the map was wrong. They'd been promised a shore before.",
        fatalCause:"Killed by the crews of the Endless Fleet, over a map that was wrong." },
      success:{ text:"It's a map. He's drawn it from every crossed-out shore on every old map, and there's one place left where nobody ever looked, because it's behind the storm.\n\nIt takes you a year to sail around. There's a clean beach there, with a river. Josef gives you the map. You're still holding it when the {{trial}} ends.", effects:{ stats:{ cunning:5, perception:3, renown:10 }, memory:"shoreless_chart", flags:{ add:["made_landfall"] }, goto:"tn_resolve" } },
      failure:{ text:"The map is nearly right, and most of the fleet gets there. Josef goes back to find the others. He doesn't return.", effects:{ stats:{ vitality:-7, cunning:2, renown:4 }, goto:"tn_resolve" } } },
    { label:"Take a fast ship and leave them all behind.", hint:"Cunning. You can't sail out of {{a trial}}.",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You sail for a year and the horizon never changes. Then the storm finds you, all alone.",
        fatalCause:"Lost at sea, trying to sail away from the Endless Fleet." },
      success:{ text:"You sail for a year, and then you see black clouds ahead of you. You've come round to the far side of the storm.\n\nThe thing in the shore is reaching out after the fleet with everything it has. It isn't looking behind it. You drop anchor very quietly.", effects:{ stats:{ cunning:4, renown:6 }, kill:{ rank:4, size:1 }, flags:{ add:["left_the_fleet"] }, goto:"tn_resolve" } },
      failure:{ text:"You get back just in time to see the others finish it without you. You get your rank all the same. Nobody says goodbye to you.", effects:{ stats:{ vitality:-6, renown:-5 }, goto:"tn_resolve" } } },
  ]
},
  ],

  /* Years pass inside this Ordeal and none outside it, so say so. */
  patch() {
    Hooks.on("choose", (s, ev) => {
      if (ev.id === "tn3_3" && !s.dead && s.pending === "tn_resolve") s.fleetReturned = true;
    });
    Hooks.on("draw", (s, ev) => {
      if (ev.id === "tn_resolve" && s.fleetReturned)
        s.prelude = { id: ev.id, text: "You spent twelve years at sea. Out here, no time has passed at all. Your hands still feel for the ropes." };
      s.fleetReturned = false;
    });
  },
});
