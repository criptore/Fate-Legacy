/* =============================================================
   THE FIFTH ORDEAL — THE LAST FIRE
   The other Fifth Ordeal. The same two tests as on the Burning Road, and
   neither of them is the same. Alone: you wake up at seventeen, and none of
   it ever happened. Together: the only other people who ever got this far,
   round a fire that is going out.
   See docs/content/fifth-nightmare.md.
   ============================================================= */
Pack.add({
  id: "last-winter",

  nightmares: {
    fifth: [ { id:"fs_winter", name:"The Last Fire", entry:"fs_1" } ],
  },

  achievements: {
    put_it_out: { name:"Lights Out", desc:"You put out the only fire there was, and you were right." },
  },

  events: [
{
  id:"fs_1", scripted:true, once:true, days:9, fixedTime:true,
  title:"The Fifth {{trial}}: Alone",
  text:"You wake up in your own bed, and you're seventeen. There's no mark on your wrist. Somebody's calling up the stairs that you'll miss the bus. It's {homeRole}, {home}, and she's been dead for longer than most countries last.\n\nThat was nine days ago. Nobody here has ever heard of {{a rift}}. The sun comes up, and it goes down. You've got an exam on Monday, and a cough.\n\nYou still know what you are, but there's a bit less of it every morning, like a dream at breakfast. On the kitchen calendar somebody has put a ring round Sunday.",
  choices:[
    { label:"Say the worst thing that ever happened to you out loud, every day.", hint:"Willpower. It's the only thing in this house that's yours.",
      check:{ stat:"willpower", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"On Sunday there's a big lunch. Somebody asks what you've been muttering about all week, and you laugh. You honestly can't think.",
        fatalCause:"Stayed seventeen in the Fifth {{trial}}, and never woke up." },
      success:{ text:"You say it to the bathroom mirror with the tap running, so that nobody will hear. On Sunday the mirror says it first.\n\nThe house comes apart quietly, from the roof down. {home} goes last. She's drying a plate. \"You could have just stayed,\" she says.", effects:{ stats:{ willpower:6 }, flags:{ add:["fifth_held"] }, goto:"fs_2" } },
      failure:{ text:"By Sunday you've still got the name, but you've lost the face that went with it. You walk out of the front door in your socks, saying it, and that's enough. You never get the face back.", effects:{ stats:{ willpower:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fs_2" } } },
    { label:"Look for the join. Something in this house has to be wrong.", hint:"Perception. It was built out of what you remember.",
      check:{ stat:"perception", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You check everything twice. Nothing's wrong. You turn off the landing light and go to bed.",
        fatalCause:"Never found the way out of the Fifth {{trial}}. It was a nice house." },
      success:{ text:"It takes you until Saturday night. It's the stairs. The ninth one always creaked, and you've been stepping over it all week, and it hasn't made a sound.\n\nYou stand on it with your whole weight. There's no cellar under there. There's only dark, and something in it that had been holding its breath for nine days and now has to let go.", effects:{ stats:{ perception:6 }, flags:{ add:["fifth_held"] }, goto:"fs_2" } },
      failure:{ text:"You find four things that are wrong, and you tear up the floor under each of them. It's dark under the last one. By then you've frightened {home} very badly, and whatever she was, she was crying.", effects:{ stats:{ perception:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fs_2" } } },
    { label:"Sit the exam, and write down how the world really ends.", hint:"Cunning. Somebody has to mark whatever you hand in.",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You turn the paper over. The first question's about rivers. You know this one.",
        fatalCause:"Passed an exam in the Fifth {{trial}}, and went home for lunch." },
      success:{ text:"You fill nine pages. You put the dates in. The teacher walks up and down behind the desks, and stops behind yours, and starts to read over your shoulder.\n\n\"None of this was on the syllabus,\" it says, in every voice you've ever had. It gets out its pen. It has to give you full marks. It's all true.", effects:{ stats:{ cunning:6 }, flags:{ add:["fifth_held"] }, goto:"fs_2" } },
      failure:{ text:"It reads two pages and puts a line through all the rest. It lets you go, on the two pages. You try to think, afterwards, what was on the others.", effects:{ stats:{ cunning:2, tether:-4 }, flags:{ add:["fifth_changed"] }, goto:"fs_2" } } },
  ]
},
{
  id:"fs_2", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Fifth {{trial}}: Together",
  text:"You're on a frozen sea in the dark, and there's a small fire. Four people are sitting round it. Each of them came from a different world and got as far as you have, and none of those worlds is there any more. They move up to make room.\n\nThe fire burns what you give it: a year, a name, a summer. If it goes out, nobody gets up again. If it's still going when morning comes, you've passed. A man called Oru tells you so. He's been waiting for morning for two thousand years.\n\nThe woman next to you has stopped putting anything in. Her name's Sennet. She hasn't got anything left.",
  choices:[
    { label:"Put in her share as well as yours.", hint:"Vitality. You don't know how long it is until morning.",
      check:{ stat:"vitality", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You give it the last thing you've got a little before dawn. You'd have liked to see it.",
        fatalCause:"Burned down to nothing in the Fifth {{trial}}, keeping somebody else warm." },
      success:{ text:"You do it for about three hundred years. It gets your knees, and the sight in one eye, and every hot summer you ever had. Sennet watches the summers go in. \"That was a nice one,\" she says.\n\nThen there's a grey line along the edge of the ice, and Oru stands up so fast that he falls over.", effects:{ stats:{ vitality:6, renown:18 }, flags:{ add:["fifth_led"] }, goto:"fs_resolve" } },
      failure:{ text:"You put in too much, too early. When it gets light Sennet isn't there. There's a dent in the ice where she'd been sitting, and the others are all looking at it.", effects:{ stats:{ vitality:-6, renown:10, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fs_resolve" } } },
    { label:"Get them talking. Somebody must have forgotten something.", hint:"Cunning. They've sat here for centuries, and they've hardly spoken.",
      check:{ stat:"cunning", dc:8, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"They tell you everything. By the end you're all crying, and nobody has been watching the fire.",
        fatalCause:"Frozen in the Fifth {{trial}}, in very good company." },
      success:{ text:"It takes years. The big one, who has never said a word, can do all the birds from a wood that isn't there now. And Sennet once hated a man called Dov so much that she walked across a continent to hit him.\n\nShe puts that in. It goes up like a barn. You can all see each other for the first time, and Oru's much younger than he sounded.", effects:{ stats:{ cunning:6, renown:20 }, flags:{ add:["fifth_led"] }, goto:"fs_resolve" } },
      failure:{ text:"Oru gets as far as his brother's name. Then he stands up and walks away across the ice, and he doesn't turn round when you shout. You have to keep it going with four.", effects:{ stats:{ cunning:2, renown:10, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fs_resolve" } } },
    { label:"Put the fire out.", hint:"Willpower. You can't see very far with a fire in front of you.",
      check:{ stat:"willpower", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"It's just dark.",
        fatalCause:"Put out the only fire in the Fifth {{trial}}, and was wrong." },
      success:{ text:"You kick it across the ice and stand on what's left. Everybody's shouting. Oru has got you by the throat.\n\nThen he lets go. There's a grey line, all the way round the edge. It isn't new. Nobody could see it from where they were sitting. Oru sits down again and puts his hands over his face.", effects:{ stats:{ willpower:6, renown:22 }, flags:{ add:["fifth_led", "put_it_out"] }, goto:"fs_resolve" } },
      failure:{ text:"There isn't any line. You find the last coal with your bare fingers and get it lit again, and it costs each of them something that they'd been keeping. Nobody speaks to you until it gets light.", effects:{ stats:{ willpower:2, renown:8, tether:-3 }, flags:{ add:["fifth_changed"] }, goto:"fs_resolve" } } },
  ]
},
{
  id:"fs_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{A r5}}",
  text:"It gets light all at once, and it's coming out of you. There's a fifth ring on your wrist, and this one doesn't fade.\n\nThe others are looking at you with their hands up against the glare. You're the only one who has still got a world to go back to, so it had to be you. Oru shakes your hand. \"Don't stand too near it,\" he says.\n\nYou're {{a r5}}, a small sun. The {{homeside}} already has one, so there's no room for you there now. Nobody has ever come back from the Fifth {{trial}}. Now one has.",
  choices:[
    { label:"Go home, as far as you can.", effects:{ rank:1, chapter:"sacred", stats:{ essence:20, renown:30, tether:-8 }, flags:{ add:["apotheosis"] }, conquered:true },
      text:"You stop at the edge of the {{farside}}. It's early, over there. A man's putting his bins out. He looks up, and shades his eyes, and looks the wrong way." },
  ]
},
  ],
});
