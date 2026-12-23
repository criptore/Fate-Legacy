/* =============================================================
   THE FIFTH ORDEAL
   Two tests, and failing either is death. Alone: everything you ever held
   together wants to become a sun without you in it. Together: a crowd on a
   burning road, and a door that opens for everyone or for nobody.
   See docs/content/fifth-nightmare.md.
   ============================================================= */
Pack.add({
  id: "fifth-nightmare",

  nightmares: {
    fifth: [ { id:"fv_apotheosis", name:"The Burning Road", entry:"fv_1" } ],
  },

  achievements: {
    still_yourself: { name:"Still You", desc:"You came back from the Fifth {{trial}} as the person who went in. Almost nobody manages that." },
  },

  events: [
{
  id:"fv_1", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Fifth {{trial}}: Alone",
  text:"You know this place. It's yours. Everything you ever looked after is here: the {{forts}}, the roads, the towns, and all the people who follow you.\n\nAnd it's looking at you. When it speaks, it uses all their voices at once. It says it has grown up, and that it could be a sun now. There's only one thing in the way. There's still a person in the middle of it, small and tired, and it would like that person to leave.",
  choices:[
    { label:"Refuse. You're staying who you are.", hint:"Willpower",
      check:{ stat:"willpower", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You hold on for a very long time. It has more time than you do.",
        fatalCause:"Erased in the Fifth {{trial}}. Everything they had built went on without them." },
      success:{ text:"It pushes for what feels like a thousand years. You stay exactly the size you are. In the end it stops.\n\nIf it's going to be a sun, it'll be a sun with somebody in it. It doesn't like that, but it agrees.", effects:{ stats:{ willpower:6 }, flags:{ add:["fifth_held"] }, goto:"fv_2" } },
      failure:{ text:"You keep most of yourself. Something small is gone when it's over. You used to hum when you cooked. You don't know that any more.", effects:{ stats:{ willpower:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fv_2" } } },
    { label:"Give in, but hide one memory where it won't look.", hint:"Cunning",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"It's made out of you. It knows all your hiding places.",
        fatalCause:"Erased in the Fifth {{trial}}, down to the last memory." },
      success:{ text:"It takes you apart and builds something enormous. When it's finished, one memory is still there, right in the middle: a kitchen, early, somebody singing badly. The enormous thing looks at it for a long time. Then it remembers whose kitchen it was.", effects:{ stats:{ cunning:6 }, flags:{ add:["fifth_held"] }, goto:"fv_2" } },
      failure:{ text:"It finds most of what you hid. You still know your name. You don't remember who gave it to you.", effects:{ stats:{ cunning:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fv_2" } } },
    { label:"Look for who you were before all this.", hint:"Perception. You were seventeen, and scared.",
      check:{ stat:"perception", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You look everywhere. That person has been gone for a long time.",
        fatalCause:"Erased in the Fifth {{trial}}, looking for someone who wasn't there any more." },
      success:{ text:"You find them sitting on a bed, the night before their First {{trial}}, with their shoes on. You sit down next to them. You don't tell them how it goes. You just stay until they stop shaking.\n\nWhen you look up, all the voices have gone quiet.", effects:{ stats:{ perception:6 }, flags:{ add:["fifth_held"] }, goto:"fv_2" } },
      failure:{ text:"You find somebody who's a little like you. You had to make up most of the details. It's enough to get you through.", effects:{ stats:{ perception:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fv_2" } } },
  ]
},
{
  id:"fv_2", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Fifth {{trial}}: Together",
  text:"You're on a road, and it's full of people. There are hundreds of thousands of them, and they're walking away from a world that's burning behind them.\n\nThey lived long before you did. Their own suns burned that world. Some of the people on this road were as strong as you, once. Now they're tired, and many can't walk any further.\n\nAt the end of the road there's a door. It opens for all of you, or it doesn't open. That's the second test.",
  choices:[
    { label:"Walk in front, and make them follow you.", hint:"Willpower",
      check:{ stat:"willpower", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"They follow you for a long time. Then they start to sit down, one after another. In the end, so do you.",
        fatalCause:"Lost on the burning road of the Fifth {{trial}}." },
      success:{ text:"You walk in front for longer than you can count. You learn who sings, who complains, and who shares their water. When you look back, most of them are still there. The door is already opening. You hold it, and you go in last.", effects:{ stats:{ willpower:6, renown:20 }, flags:{ add:["fifth_led"] }, goto:"fv_resolve" } },
      failure:{ text:"Only a third of them make it to the door with you. It opens anyway. You'll be thinking about the rest for the next forty thousand years.", effects:{ stats:{ willpower:2, renown:10, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fv_resolve" } } },
    { label:"Carry the ones who can't walk.", hint:"Vitality. As many as you can.",
      check:{ stat:"vitality", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You pick up one more than you can carry. You don't put anybody down.",
        fatalCause:"Died on the road of the Fifth {{trial}}, carrying too many people." },
      success:{ text:"You carry them on your back, in your arms, and then in every {{fort}} and town you hold inside you. There turns out to be a lot of room.\n\nThe door opens. An old man you carried the whole way asks what your name is.", effects:{ stats:{ vitality:6, renown:18 }, flags:{ add:["fifth_led", "carried_them"] }, goto:"fv_resolve" } },
      failure:{ text:"You can only carry half. You put the others down one at a time, gently, and you remember every face.", effects:{ stats:{ vitality:-6, renown:10, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fv_resolve" } } },
    { label:"Teach them to keep going without you.", hint:"Cunning. Then it isn't only you holding the door open.",
      check:{ stat:"cunning", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"They learn it well. They walk to the door without you, and it opens, and it closes behind them.",
        fatalCause:"Left behind on the road of the Fifth {{trial}}, after getting everyone else through." },
      success:{ text:"It takes years. One day a woman called Ansa, who used to rule half of that world, gets up without being asked and pulls her neighbour to his feet. Then somebody else does it.\n\nBy the time you reach the door you're somewhere in the middle of the crowd, and nobody is looking at you.", effects:{ stats:{ cunning:6, renown:22 }, flags:{ add:["fifth_led"] }, goto:"fv_resolve" } },
      failure:{ text:"Most of them learn. A few can't. You carry those yourself, and it slows everybody down, and nobody minds.", effects:{ stats:{ cunning:2, renown:12, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fv_resolve" } } },
  ]
},
{
  id:"fv_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{A r5}}",
  text:"The door closes behind you. A fifth ring burns itself onto your wrist, and this time the light doesn't fade. It's coming from you.\n\nYou're {{a r5}}, a small sun. The {{homeside}} already has one, so it has no room for you now. You can still look at it from the edge of the {{farside}}, like looking through the window of the house you grew up in.\n\nNobody has ever come back from the Fifth {{trial}}. Now one has.",
  choices:[
    { label:"Open your eyes. You're {{a r5}} now.", effects:{ rank:1, chapter:"sacred", stats:{ essence:20, renown:30, tether:-8 }, flags:{ add:["apotheosis"] }, conquered:true },
      text:"It's dawn, everywhere you look. It takes you a while to understand why." },
  ]
},
  ],

  patch() {
    /* The offer stays where it is, in sv_fifth. Only its first choice is
       rewired from a single roll to the real Ordeal. */
    const offer = Pack.byId("sv_fifth");
    if (offer) offer.choices[0] = {
      label: "Go down into the {{well}}.",
      hint: "Two tests, one alone and one together. Nobody has ever survived.",
      effects: { nightmare: "fifth" },
      text: "{{Archon3}} comes to watch you go. Neither of you says anything. There's nothing anyone could tell you.",
    };
    /* Came out of both trials whole: the rarest thing in the game. */
    Hooks.on("choose", (s, ev) => {
      if (ev.id === "fv_resolve" && !s.flags.includes("fifth_changed") && !s.flags.includes("still_yourself"))
        s.flags.push("still_yourself");
    });
    Hooks.on("text", (str, s) => s?.current === "fv_resolve" && s.flags?.includes("fifth_changed") && str?.startsWith("The door closes")
      ? str + "\n\nYou remember your whole life. You just can't remember why some of it used to make you cry."
      : s?.current === "fv_resolve" && str?.startsWith("The door closes")
        ? str + "\n\nYou try humming the song from your kitchen. It's still there. So are you."
        : str);
  },
});
