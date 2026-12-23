/* =============================================================
   FOURTH ORDEAL — THE EMPTY THRONE
   An Archon is somebody who can hold a whole land together. This is a
   test of exactly that: a land that will become yours, or tear you apart.
   See docs/content/crown-nobody-wears.md.
   ============================================================= */
Pack.add({
  id: "crown-nobody-wears",

  nightmares: {
    fourth: [ { id:"qn_crown", name:"The Empty Throne", entry:"qn2_1" } ],
  },

  memories: {
    regent_seal: { name:"The Eighth Seal", type:"Charm", rank:"Supreme",
      desc:"There were only ever seven Regents. This one was made for you.",
      stats:{ willpower:4, cunning:3, renown:4 } },
  },

  achievements: {
    crowned_by_consent: { name:"Asked Nicely", desc:"You gave a throne to the people, and they asked you to stay." },
  },

  events: [
{
  id:"qn2_1", scripted:true, once:true, days:20, fixedTime:true,
  title:"The Empty Throne",
  text:"You're alone this time. Nobody else came down the {{well}}.\n\nYou're in a kingdom as big as a continent, and every house in it faces the same way: towards a mountain in the middle, with a throne on top. The throne has been empty for nine thousand years. Seven Regents look after the land until a king comes. They're from the {{dark6}}, and they're very good at their job.\n\nThe {{caller}} doesn't have to explain. {{A r4}} is somebody who can hold a whole land together. It's asking if you can hold this one.",
  choices:[
    { label:"Climb the mountain and sit on the throne right away.", hint:"Willpower",
      check:{ stat:"willpower", dc:6, dcSelf:true },
      success:{ text:"You sit down. It's cold. In every city, everybody turns to look at the mountain.\n\nBy nightfall the seven Regents are kneeling in front of you. They're not looking at your face. They're looking at your hands, to see if they shake.", effects:{ stats:{ willpower:4, renown:4 }, flags:{ add:["crown_sat"] } } },
      failure:{ text:"You sit down and nothing happens. It's just a chair. The Regents arrive that evening and are extremely polite about it.", effects:{ stats:{ willpower:-2, vitality:-3 } } },
      effects:{ goto:"qn2_2" } },
    { label:"Walk across the land and get to know the people.", hint:"Perception. This will take years.",
      check:{ stat:"perception", dc:5, dcSelf:true },
      success:{ text:"You walk for twenty years. A woman called Sefa lets you sleep in her barn, and tells you about the kings in the old songs. None of them ever won a battle. They came, they stayed, and they're buried here.", effects:{ stats:{ perception:4, willpower:2 }, flags:{ add:["crown_walked"] } } },
      failure:{ text:"You walk for twenty years. People are nice to you everywhere, the way you're nice to someone who's leaving in the morning.", effects:{ stats:{ perception:1 } } },
      effects:{ goto:"qn2_2" } },
    { label:"Challenge one of the Regents for its part of the land.", hint:"Vitality. It's from the {{dark6}}.",
      check:{ stat:"vitality", dc:6, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You don't have to fight the Regent. You have to fight every road, river and person in its land.",
        fatalCause:"Killed by a Regent of the Empty Throne, in its own land." },
      success:{ text:"It takes a whole season to kill it. At the end it laughs and says that you're the second person to try this. Then it comes apart, and what's inside is a piece of a human soul, stretched as thin as paper.", effects:{ stats:{ vitality:-6, renown:6 }, kill:{ rank:5, size:1 }, flags:{ add:["crown_regent"] } } },
      failure:{ text:"You wound it. It goes back into the ground, and the roads close behind it. It lets you walk away. You'd have preferred it if it hadn't.", effects:{ stats:{ vitality:-8, willpower:1 } } },
      effects:{ goto:"qn2_2" } },
  ]
},
{
  id:"qn2_2", scripted:true, once:true, days:40, fixedTime:true,
  title:"The Empty Throne",
  text:"A hundred years pass before you know the whole story.\n\nThe seven Regents used to be one person. Nine thousand years ago they came down this {{well}}, as you did, and tried to hold the entire land by force of will. It was too big, and they tore into seven pieces. Each piece has looked after its part ever since, waiting for someone who won't tear.\n\nYou need to become big enough to hold this land, and still be you at the end. The Regents are getting impatient. If you're going to fail, they'd like you to do it soon.",
  choices:[
    { label:"Take the land piece by piece, and hold it by force of will.", hint:"Willpower. The first one tried this, and tore.",
      check:{ stat:"willpower", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You take the fourth piece and feel yourself start to stretch, and you can't stop it. There are eight Regents now.",
        fatalCause:"Torn apart by the land of the Empty Throne, and became its eighth Regent." },
      success:{ text:"It takes three hundred years, and you don't tear. When the last Regent kneels, it asks if it can stop now. You say yes. All seven of them fold into you, nine thousand years of work, and they're not heavy at all.\n\nYou sit down. The throne is warm.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ willpower:10, essence:14, renown:20 }, memory:"regent_seal", flags:{ add:["fourth"] }, conquered:true } },
      failure:{ text:"You hold it, only just. One piece of you will always be standing on that mountain, taking care of a land that isn't there any more.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ willpower:4, essence:8, renown:16, vitality:-10 }, flags:{ add:["fourth"] }, conquered:true } } },
    { label:"Carry the seven Regents up the mountain, one by one, and put them back together.", hint:"Vitality. They used to be one person, and each of them is very heavy.",
      check:{ stat:"vitality", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"The fifth one is heavier than the first four together. People find you on the path years later, still leaning into it.",
        fatalCause:"Crushed on the mountain of the Empty Throne, carrying the fifth Regent." },
      success:{ text:"You carry one on your back every ten years, and they complain about the road the whole way. When you put the seventh one down next to the others, there's only one very old man sitting on the step, looking at his hands.\n\n\"Is it finished?\" he asks. You say it is. He gives you his seal, and goes down the mountain to see the sea.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ vitality:8, essence:14, renown:20 }, memory:"regent_seal", flags:{ add:["fourth"] }, conquered:true } },
      failure:{ text:"You get six of them to the top. The seventh won't let you carry it, and the other six won't wait. What they turn into is almost a person. It hugs you to say thank you, and breaks your back.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ vitality:-10, willpower:4, essence:8, renown:14 }, flags:{ add:["fourth"] }, conquered:true } } },
    { label:"Help the people, one city at a time, until they choose you.", requires:{ flags:{ any:["crown_walked", "crown_sat"] } }, hint:"Cunning. Slow, but nothing has to tear.",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"One city chooses you, and then a second one. The Regents won't wait for a third.",
        fatalCause:"Killed by all seven Regents of the Empty Throne at once." },
      success:{ text:"It takes four hundred years. City by city, people stop praying for a king and start bringing you their problems. Most of the problems are about water.\n\nOne morning the seven Regents climb the mountain. They don't kneel. They sit down next to the throne, and they rest.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ cunning:8, essence:14, renown:22 }, memory:"regent_seal", flags:{ add:["fourth"] }, conquered:true } },
      failure:{ text:"Half of the land chooses you, and the other half chooses the Regents. The war lasts sixty years. You win it. You don't like to talk about how.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ cunning:3, essence:8, renown:12, vitality:-8 }, flags:{ add:["fourth"] }, conquered:true } } },
    { label:"Refuse to be king, and give the throne to the people.", requires:{ flags:{ all:["crown_walked"] } }, hint:"Willpower. You'd be giving away everything you came for.",
      check:{ stat:"willpower", dc:10, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You give them the throne. They've been waiting for a king for nine thousand years, and they start killing each other over who it should be.",
        fatalCause:"Killed in the war over the Empty Throne, after giving it away." },
      success:{ text:"You carry the throne down the mountain on your back, and put it in the market square of the smallest town you know. Then you ask Sefa's great-grandchildren if they have a room.\n\nNobody sits on it. Children climb on it. Two hundred years later some people come to your door, in their good clothes, and ask if you'd mind looking after the place.\n\nYou say yes. There have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ willpower:10, essence:16, renown:26 }, memory:"regent_seal", flags:{ add:["fourth", "crowned_by_consent"] }, conquered:true } },
      failure:{ text:"Most people like the throne in the square. The Regents don't. You spend a hundred years keeping the peace between them, and you're in the middle of an argument when the {{trial}} ends. You were winning.\n\nThere have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ willpower:4, essence:8, renown:14, vitality:-6 }, flags:{ add:["fourth"] }, conquered:true } } },
  ]
},
  ],
});
