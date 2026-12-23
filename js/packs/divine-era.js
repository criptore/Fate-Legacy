/* =============================================================
   A SUN'S LIFE
   What a true sun does with forever. The Sixth Ordeal pack makes the last
   rank reachable; this pack gives it variety and a second way to end. Kept
   deliberately small and human. See docs/content/divine-era.md.
   ============================================================= */
Pack.add({
  id: "divine-era",

  achievements: {
    watched_over: { name:"Someone Was Watching", desc:"You stayed beside a seventeen-year-old through their whole First {{trial}}. They never knew." },
    went_beyond: { name:"Over the Edge", desc:"You stepped off the edge of the {{farside}}, to see what was there." },
  },

  events: [
{
  id:"dv_aspirant", chapter:"divine", weight:22, cooldown:30, days:200,
  title:"Somebody's First Night",
  text:"Her name is Nell, and she's seventeen. This week a mark appeared on her wrist. Tonight she'll fall asleep, and wake up alone in her First {{trial}}.\n\nYou remember yours. You were sure you were going to die.\n\nYou aren't allowed to help her. If you did, it wouldn't count. But you could be there.",
  variants:[
    "There's a boy in a city on the coast who was marked this week. His name is Ravi. All week he's been telling everybody that he isn't scared.\n\nHe's lying on his bed with his shoes on. It's nearly time.",
    "A girl called Tam is about to face her First {{trial}}. She's from the {{slums}}. Hardly anyone from there survives it.\n\nShe doesn't know anybody who has.",
  ],
  choices:[
    { label:"Stay next to them the whole time, without being seen.", effects:{ stats:{ willpower:6, tether:2 }, flags:{ add:["watched_over"] } },
      text:"They make every choice alone, and some of them are bad ones. When it's over they're shaking, and laughing, and alive. You're the only one who knows how brave they were." },
    { label:"Leave them to it. You did it alone too.", effects:{ stats:{ willpower:4, essence:6 } },
      text:"You look away. In the morning you check. You always check." },
  ]
},
{
  id:"dv_mortal", chapter:"divine", weight:14, cooldown:60, days:400,
  title:"A Small Life",
  text:"You could do this: make yourself small, forget most of what you are, and live one normal life in a town in the {{farside}}. You'd have eighty years, a job, a house, and neighbours who think you're a bit odd.\n\nThe suns will keep setting without you. You've checked.",
  choices:[
    { label:"Do it. Live one small life to the end.", effects:{ stats:{ tether:6, willpower:8, renown:-10 } },
      text:"You make barrels in a town by a river, for eighty-one years. You marry someone called Pell. You're bad at it at first, and then you're good at it. Afterwards you go back to being a sun, and you know how to make a barrel." },
    { label:"Don't. You'd only miss it afterwards.", effects:{ stats:{ essence:8 } },
      text:"You watch the town for a while instead. The barrel-maker needs an apprentice." },
  ]
},
{
  id:"dv_lesser", chapter:"divine", weight:14, cooldown:50, days:600,
  title:"A Visitor",
  text:"{{A r5}} comes to see you. Her name is Imre. She came back from the Fifth {{trial}} a little after you did, the second person ever to manage it.\n\nShe's found the way into the Sixth. She wants to know what's in there, and if she should go.",
  choices:[
    { label:"Tell her everything: what it was like, and what it cost.", effects:{ stats:{ renown:10, willpower:4 } },
      text:"It takes all night. She thanks you and goes home. You never ask what she decided, and she never says." },
    { label:"Tell her that she has to find out for herself.", effects:{ stats:{ cunning:4, essence:6 } },
      text:"She laughs. \"They told me you'd say that.\" She stays for dinner anyway." },
    { label:"Ask her not to go.", effects:{ stats:{ tether:2, renown:4 } },
      text:"She doesn't. She lives a long time, and she's good at it, and everyone's fond of her. Sometimes you wonder if you asked for her or for yourself." },
  ]
},
{
  id:"dv_edge", chapter:"divine", weight:10, cooldown:80, days:800,
  title:"The Edge",
  text:"The {{farside}} has an edge, and you've found it.\n\nThere's something on the other side. It isn't dark and it isn't light. You've seen everything else there is, and you have no idea what you're looking at.\n\nYou'd forgotten how that feels. It's wonderful.",
  choices:[
    { label:"Not yet. Go back to work.", effects:{ stats:{ willpower:6, essence:6 } },
      text:"You leave a small pile of stones, so that you can find the place again." },
    { label:"Step over it.", hint:"This ends your life.",
      effects:{ flags:{ add:["went_beyond"] }, death:{ kind:"beyond", text:"Stepped over the edge of the {{farside}}, to see what was there. The suns still set on time." } } },
  ]
},
  ],

  patch() {
    Hooks.on("endTitle", (title, S) => S.causeKind === "beyond" ? "Over the Edge" : title);
  },
});
