/* =============================================================
   CALLS
   A Breach opens and you go. That used to be one scene with four
   openings (`aw_gate`, "The Call"), and its twin for Champions
   ("The Bad Ones"). Each call here is a place, with somebody in it,
   and a decision that is not only which attribute to roll.

   Every one happens once per life. Three of them come back later.
   The two generic scenes stay as a fallback, much rarer.
   Most checks are personal, as in quiet-years.js: need 4 is 70%, 5
   is 60%, 6 is 50%. `risk` and `hard` are fights: an ordinary check
   that a weapon helps with, and that can kill.
   See docs/content/calls.md.
   ============================================================= */
(() => {
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });
  /* A fight: weapons, armour and Thralls count, unlike above. */
  const fight = base => (stat, need, fatal, fatalText, fatalCause) =>
    ({ stat, dc: base + need, dcScale: 2, dcEra: 2, fatal, fatalKind: "gate", fatalText, fatalCause });
  const risk = fight(6), hard = fight(10);
  const call = e => ({ chapter: "awakened", weight: 48, once: true, days: 40, ...e });

  Pack.add({
    id: "calls",

    achievements: {
      cl_husband: { name: "He Does The Dishes", desc: "Left a monster where it was wanted, and went back to see how it was getting on." },
      cl_orchard: { name: "Fourteen Lids", desc: "Learned to close {{a rift}} from somebody with no Gift at all." },
    },

    events: [
/* ============================ WARDEN ============================ */
call({
  id:"cl_bridge", weight:60,
  title:"What You Had On You",
  text:"You're off duty. Your sword is at the grinder's. You're walking home over the canal bridge with a loaf and a new bread knife, and there are three cars stopped in the middle of it, with their doors open.\n\n{{A rift}} is hanging over the railing like a wet sheet. Something has one arm through it, up to the shoulder, and it's feeling around inside the second car.\n\nA man in the third car winds his window down. \"Are you one of them?\" he says. \"Oh, thank God. Shall I hold your coat?\"",
  choices:[
    { label:"Give him the coat. Use the bread knife.", hint:"Vitality. It's serrated, at least.",
      check: risk("vitality", 5, 4, "It turns out that the arm wasn't reaching for the people in the car. It was reaching for something to pull itself through with.", "Killed on the canal bridge, armed with a bread knife."),
      success:{ text:"It takes a long time, because it's a bread knife. The blade snaps on the last bit. The arm falls into the canal, and the rest of it, on the other side, starts to scream, and the {{rift}} closes on the noise.\n\nThe man gives you your coat back. You've still got the loaf.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:1, size:3 }, flags:{ add:["cl_bread_knife"] } } },
      failure:{ text:"It hits you in the mouth with somebody's car door. You spit something into the canal, and you keep sawing.\n\nIt gives up before you do. The knife's in two pieces, and so are two of your teeth. The man from the third car drives you to hospital, with your coat folded on his knees.", effects:{ stats:{ renown:3, vitality:-5 }, kill:{ rank:1, size:2 }, flags:{ add:["cl_bread_knife", "cl_teeth"] } } } },
    { label:"Get the people out of the second car first.", hint:"Perception. The arm can't see. It can feel.",
      check: self("perception", 5),
      success:{ text:"There's a mother and two boys. You show them how to breathe through their mouths. They climb out over the bonnet, one at a time, while the hand opens the glove box and goes through the maps.\n\nBy the time somebody arrives with a real sword it has found the radio, and it's turning the knob backwards and forwards. It seems to like it.", effects:{ stats:{ renown:2, perception:2, tether:1 } } },
      failure:{ text:"There are two boys on the back seat, with their mother. The younger one sneezes.\n\nYou get your arm in between. You all get out. It takes a surgeon four hours to put your arm back the way it was.", effects:{ stats:{ vitality:-5, renown:2, willpower:1 } } } },
    { label:"Push the second car into the canal, arm and all.", hint:"It's empty now. You think it's empty.", effects:{ stats:{ cunning:2, vitality:-2, renown:-1 }, kill:{ rank:1, size:2 } },
      text:"It goes through the railing with the hand still inside it, holding on to the steering wheel. The {{rift}} is pulled down after it like a tablecloth.\n\nIt was empty. You find that out afterwards. For about a minute and a half, you don't know." },
  ],
}),
call({
  id:"cl_ferry",
  title:"The 17:40",
  text:"The {{rift}} is on a ferry, and the ferry is in the middle of the river with three hundred people on it, going round in circles.\n\nThe captain is called Yolanda Prewitt. She has the wheel hard over and she hasn't let go for two hours. \"It's down on the car deck,\" she says. \"When we stop, it comes up the stairs. I stopped once.\"\n\nShe has fuel for twenty more minutes.",
  choices:[
    { label:"Tell her to keep going, and take the stairs.", hint:"Vitality. It'll be dark, and there are ninety cars.",
      check: risk("vitality", 6, 5, "The engine coughs, and stops, and it turns round.", "Killed on the car deck of the 17:40, eleven minutes before the fuel ran out."),
      success:{ text:"You find it asleep, wrapped round the engine room door, because of the warmth and the shaking. You understand it then. It isn't hunting. It wakes up when the rocking stops, like a baby.\n\nYou do it while the engine's still running. It hardly notices.", effects:{ stats:{ renown:4, perception:1 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"It throws a delivery van at you. You throw most of it back. When you come up the stairs again there's a silence, and then you see from their faces how much of you is missing.\n\nIt grows back, mostly. It's dead, anyway.", effects:{ stats:{ renown:3, vitality:-6 }, kill:{ rank:1, size:2 } } } },
    { label:"Get everybody off while she keeps circling.", hint:"Cunning. Twelve small boats, and three hundred people who can't swim in a straight line.",
      check: self("cunning", 5),
      success:{ text:"You make them hold hands and count out loud. A woman with a cello won't leave it, so you give the cello a number too. The last boat pulls away with four minutes to go.\n\nCaptain Prewitt ties the wheel with her scarf and jumps. She's still swearing when you pull her in. The ferry goes round and round without her, very neatly, until it stops.", effects:{ stats:{ renown:5, cunning:1 }, flags:{ add:["cl_ferry"] } } },
      failure:{ text:"You run out of fuel with forty people still on board. You go down the stairs then, because there's nothing else left to do.\n\nThirty-eight of them walk off that boat. You can still tell anybody who asks about the other two.", effects:{ stats:{ vitality:-4, renown:1, willpower:1, tether:-1 }, kill:{ rank:1, size:2 } } } },
    { label:"Take the wheel, and send her down to the boats.", effects:{ stats:{ willpower:3, renown:1 } },
      text:"\"She pulls to the left,\" says the captain. She has to open her own fingers one by one.\n\nYou go round and round in the dark, on your own, for nineteen minutes. When the engine stops you count its steps on the stairs. There are fourteen stairs. {{A r2}} comes over the side at number eleven." },
  ],
}),
call({
  id:"cl_twin", weight:52,
  title:"He Does The Dishes",
  text:"A neighbour rang. She thinks that the man in number 40 isn't the man in number 40.\n\nHis wife opens the door on the chain. Behind her in the kitchen you can see him, with his sleeves rolled up, washing a plate. He washes the same plate again. His shadow has got the wrong number of fingers.\n\n\"I know,\" says the wife, very quietly. Her name is Hester Dunmore. \"I've known for two months. Ronald never washed a plate in his life. Please go away.\"",
  choices:[
    { label:"Go away.", hint:"It's against every rule there is.", effects:{ stats:{ tether:1, cunning:1 }, flags:{ add:["cl_husband_left"] } },
      text:"\"You've got the wrong address,\" says Hester Dunmore, so that the neighbour can hear.\n\n\"I've got the wrong address,\" you say. Over her shoulder it turns round and looks at you with Ronald's face. It lifts up the plate, to show you how clean it is." },
    { label:"Go in and end it, in the kitchen, in front of her.", hint:"Willpower. It won't fight. It'll ask you to wait until she has left the room.",
      check: self("willpower", 5),
      success:{ text:"You wait until she's left the room. It dries its hands first.\n\nAfterwards she comes back and finishes the washing-up. \"The real one's under the shed,\" she says. \"I never asked it. I didn't want to know which of us had...\" She puts the plate on the rack. \"You'll want to look under the shed.\"", effects:{ stats:{ willpower:2, renown:2, tether:-1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"Your hand stops. It looks so polite. It understands before you do, and goes out through the back door and over the fence, in slippers.\n\nThey catch it three streets away, five of them. Hester Dunmore hears it from the garden. She never says a word to you about it, then or afterwards.", effects:{ stats:{ willpower:-2, renown:-1, tether:-1 } } } },
    { label:"Sit down at the table, and ask it what it wants.", hint:"Perception. It has had two months to practise.",
      check: self("perception", 5),
      success:{ text:"\"There was a man under the {{rift}},\" it says. It has to look for each word. \"He was saying: who will look after her. He said it until he stopped. So.\" It looks at its hands.\n\nYou write \"nothing found\" on the form. Hester Dunmore gives you a slice of cake to take with you, wrapped in a napkin.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["cl_husband_left", "cl_husband_knows"] } } },
      failure:{ text:"\"I want,\" it says, and it thinks about it, and its face slides a little. \"I want. I want. I want.\"\n\nHester puts her hand on its arm and it stops. You sit there with your tea getting cold. Then you get up and do what you came for, and she holds its other hand.", effects:{ stats:{ willpower:1, tether:-2, renown:1 }, kill:{ rank:1, size:2 } } } },
  ],
}),
call({
  id:"cl_lids",
  title:"The Allotment",
  text:"Old Mr. Venn has been reported by the rhubarb committee. He has poured concrete on plot nineteen, which isn't allowed.\n\nHe takes you round. Under the concrete there's {{a rift}}. There's another one under the water butt. There are fourteen of them, all small, each with a lid. He's eighty-one, he has no {{gift}}, and he's been doing this since before you were born.\n\n\"You want it to go off a bit first,\" he says, \"like plaster. Only number nine's cracked.\"",
  choices:[
    { label:"Ask him to show you how he does it.", effects:{ stats:{ cunning:2, perception:2 }, flags:{ add:["cl_venn"] } },
      text:"Sand, lime, and a cup of something out of an unmarked bottle. You have to talk to it while you pour, he says. It doesn't matter what about. He tells number nine about his wife's feet.\n\nBy the evening you can do it. You've been hitting them with swords for years. You both have a stalk of rhubarb." },
    { label:"Go down into number nine and finish it properly.", hint:"Vitality. The lid's about as wide as your shoulders.",
      check: risk("vitality", 5, 4, "It's much bigger on the inside than number nine has any right to be, and somebody above you is shouting to hurry up.", "Killed under a vegetable garden, in {{a rift}} the size of a dustbin lid."),
      success:{ text:"It's like fighting in a chimney. When you climb out you're black from head to foot, and Mr. Venn has made tea in a flowerpot.\n\n\"That's cheating, that is,\" he says, looking at the hole where number nine used to be. He's a bit put out. He'd had it since the spring he retired.", effects:{ stats:{ renown:2, vitality:-1 }, kill:{ rank:1, size:3 }, flags:{ add:["cl_venn"] } } },
      failure:{ text:"You get stuck. An eighty-one-year-old man pulls you out by the feet, with a rope and a wheelbarrow, while you're being bitten.\n\nHe puts the lid back on. He's very nice about it.", effects:{ stats:{ vitality:-4, cunning:1 }, flags:{ add:["cl_venn"] } } } },
    { label:"Report it. There are families living next door.", effects:{ stats:{ renown:2, tether:-1 }, flags:{ add:["cl_venn_reported"] } },
      text:"Forty people come in white suits. They do it all by the book, and it takes them six weeks, and three of the fourteen get out.\n\nThey give Mr. Venn a certificate. They take away his bucket." },
  ],
}),
call({
  id:"cl_lift",
  title:"Between Six And Seven",
  text:"The {{rift}} opened in a lift shaft, and the lift stopped between six and seven with five people in it. You climb in through the hatch. A bulb is swinging. Five faces look up at you.\n\nThe firemen on the ground floor are quite sure. They looked at the camera. Four people got in.",
  choices:[
    { label:"Ask each of them which floor they were going to.", hint:"Cunning. One of them has never needed to go to a floor.",
      check: risk("cunning", 5, 4, "You've asked the third one, and you've turned to the fourth, when the third one answers again, right behind your ear.", "Killed in a lift, between the sixth floor and the seventh, by the wrong one of five people."),
      success:{ text:"Three. Nine. Nine, we're together. Four. Then there's a nice young man with an umbrella. \"The same,\" he says, smiling. \"The same as everybody.\"\n\nIt's very quick, in a space that small. Afterwards they all climb out over you, saying sorry. The umbrella stays in the corner. It has teeth marks on the inside.", effects:{ stats:{ cunning:2, renown:3 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You pick the wrong one. You've only got him by the collar, a piano tuner called Mr. Ashby, when the young man with the umbrella sighs, and opens it.\n\nYou win. Mr. Ashby loses an ear, and he forgives you, which is worse.", effects:{ stats:{ vitality:-4, renown:1, tether:-1 }, kill:{ rank:1, size:2 } } } },
    { label:"Breathe on the mirror, and tell them all to do the same.", hint:"Perception",
      check: self("perception", 4),
      success:{ text:"Five faces go up to the mirror. Four patches of mist. In the fifth place the glass stays perfectly clear.\n\nIt looks at the clear patch, and so do you, and so does everybody. \"Oh,\" it says, very embarrassed, with a voice like a drain. It goes up through the hatch on its own, and you have to follow it for nine floors.", effects:{ stats:{ perception:2, renown:2 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"It has thought of that. All five of them mist up. The fifth one's mist has a word in it, written from the other side: DOWN.\n\nThe cable goes. You hold on to the wall with one hand and the lift with the other. It takes the firemen an hour. When you count again, there are four.", effects:{ stats:{ vitality:-4, willpower:2 } } } },
    { label:"Take them out one by one, and don't take your eyes off the rest.", effects:{ stats:{ willpower:2, renown:1 } },
      text:"A lady with shopping. Two nurses. A piano tuner. Every time, you look back down through the hatch, and every time, the others are standing in just the same places, looking up.\n\nWhen there's one left it doesn't lift its arms to you. It waves. You shut the hatch, and you weld it, and you tell the firemen: cut the cable." },
  ],
}),
call({
  id:"cl_zoo",
  title:"The Elephants Have It",
  text:"Something got into the zoo, and the zoo rang you, and then they rang again to say that you should come quietly.\n\nIt's in the elephant house. It's as big as a bus, with a great many legs, and it's in the corner. Three elephants are standing round it in a half circle. They aren't touching it. Every time it moves, they all take one step forward.\n\n\"They've been like that since four,\" says the keeper, whose name is Solomon. \"I don't want to interrupt.\"",
  choices:[
    { label:"Don't interrupt.", effects:{ stats:{ perception:2, willpower:1 } },
      text:"You and Solomon sit on the straw with a flask of tea. At dawn the oldest one, Duchess, goes up to it and puts her forehead against its forehead, and leans.\n\nIt takes about a minute. She has a bath afterwards. You put yourself down as \"assisting\"." },
    { label:"Go and stand in the gap between the second one and the third.", hint:"Willpower. They haven't decided about you.",
      check: self("willpower", 5),
      success:{ text:"The third one feels your face with the end of her trunk. She breathes in all of you. Then she moves over by half a step, to make it even.\n\nYou take a step forward when they do. When it runs, it runs at you, naturally. You're the smallest. It has made a bad mistake.", effects:{ stats:{ willpower:2, renown:3 }, kill:{ rank:1, size:3 }, flags:{ add:["cl_elephants"] } } },
      failure:{ text:"You get a trunk round the waist, and you're lifted up and put down outside, on the path, next to a bin.\n\nThe door closes. You listen to the rest of it with your ear on the wood.", effects:{ stats:{ vitality:-1, tether:1 } } } },
    { label:"Kill it fast, before one of them gets hurt.", hint:"Vitality",
      check: risk("vitality", 5, 4, "You startle the elephants.", "Killed in the elephant house. It wasn't the monster that did it."),
      success:{ text:"You go in under it with your sword up, and you come out on the other side in need of a wash. It's over in a breath.\n\nThe elephants look at you. You've got the feeling that you've been rude. For years afterwards, when you walk past, Duchess throws hay at you.", effects:{ stats:{ renown:3, vitality:-1 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"It catches you on the way in. The smallest elephant, the two-year-old, comes out of nowhere and stands on its leg until you can get up.\n\nShe limps a little after that. So do you.", effects:{ stats:{ vitality:-5, tether:1 }, kill:{ rank:1, size:2 } } } },
  ],
}),
call({
  id:"cl_mine",
  title:"Three On A Rope",
  text:"There's {{a rift}} at the bottom of a mine, and two miners on a ledge above it. They've been there for a day. They're called Pio and Anselm, and they're brothers.\n\nThe rope will hold three. It's you, and them. But something down there follows sounds, and Anselm has broken his leg, and every time you move him he screams. He knows it. He has got his own sleeve in his mouth.",
  choices:[
    { label:"Take them both. Climb, and don't stop.", hint:"Vitality. Ninety metres.",
      check: risk("vitality", 6, 5, "At sixty metres the rope starts to move by itself. It's being climbed.", "Killed ninety metres down, with two men on their back."),
      success:{ text:"At thirty metres he starts to scream, and he can't stop. You can hear it coming up the wall underneath you. So Pio starts to sing, as loud as he can, a filthy song about a bishop, and he throws his boots down the other side of the shaft, one after the other.\n\nIt goes after the boots. You've got the song in your head for months.", effects:{ stats:{ renown:5, vitality:-2, tether:1 } } },
      failure:{ text:"It gets hold of Anselm by the bad leg. There's a bit of pulling. You win, on the whole.\n\n\"It was broken anyway,\" says Anselm, very white, at the top. He's still holding his sleeve. He sends you a card at every New Year, with one shoe drawn on it.", effects:{ stats:{ renown:2, vitality:-4 } } } },
    { label:"Go down past them, and make a lot of noise.", hint:"Perception. You need to hear it before it hears where you've gone.",
      check: risk("perception", 5, 4, "You shout, and there's an echo, and then another echo that isn't yours.", "Killed at the bottom of a mine, shouting, so that two other people didn't have to."),
      success:{ text:"You bang on every pipe there is. It comes for you like a train. You stop, and stand on one leg in the dark, and you feel it go past your face.\n\nIt keeps going, straight on, into the {{rift}} that it came from. You sit down on the rails until your knees work. High above you there's a small light, waving.", effects:{ stats:{ perception:2, renown:3, willpower:1 } } },
      failure:{ text:"It finds you. You fight it by touch, both of you, like two people looking for the same light switch.\n\nThey hear you win, up on the ledge. They hear all of it. Pio carries you out in the end, and Anselm hops.", effects:{ stats:{ vitality:-5, renown:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Take Pio up first, and come back for Anselm.", hint:"It's the safe way. It'll be dark on the ledge.", effects:{ stats:{ cunning:1, willpower:-1, renown:1 } },
      text:"It takes you forty minutes. When you come back down there's only a boot on the ledge, standing very straight, and a sleeve.\n\nPio looks at the rope for a long time. \"He told you to do it like that,\" he says. \"Didn't he? He must have told you.\" You say yes." },
  ],
}),
call({
  id:"cl_stars",
  title:"One Too Many",
  text:"There's a class of seven-year-olds in the planetarium, lying on their backs in the dark, and the lecturer has just rung you from under her desk.\n\nShe was showing them the summer sky, she whispers. She knows that sky. There are nineteen stars in the Heron, and tonight there are twenty, and the twentieth has just blinked.\n\nYou crawl in. Thirty children are looking up at it. \"Miss,\" says one of them, \"that one's getting nearer.\"",
  choices:[
    { label:"Make up a game to get them out.", hint:"Cunning. They'll do anything if there's a rule.",
      check: self("cunning", 4),
      success:{ text:"\"The floor's a pond,\" you say, \"and we're all ducks.\" Thirty children waddle out of the door behind you in a line, in the dark, quacking under their breath.\n\nThen you go back in and shut the door. You're still in a very good mood. It has never been hunted by a duck.", effects:{ stats:{ cunning:1, renown:3, tether:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"Twenty-nine of them come. One boy, Teddy, wants to see what it does.\n\nIt comes down on its thread as you're throwing him through the door. He's very happy about it. He's got a wonderful view.", effects:{ stats:{ vitality:-4, renown:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Tell the lecturer to turn the sun on.", hint:"Perception. You'll only see where it is for a second.",
      check: self("perception", 5),
      success:{ text:"Noon comes up all at once, on the whole ceiling. In the middle of the bright blue there's something like a wet umbrella, holding on to the plaster and squinting.\n\nYou're already in the air. The children clap for so long that you have to bow. They think it's always like this.", effects:{ stats:{ perception:1, renown:4 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"The light goes on, and thirty children see exactly what it is.\n\nYou kill it. Nobody gets hurt. But they send you drawings, afterwards, the whole class. The school thinks it'll help them. In every single one of the drawings it's bigger than you.", effects:{ stats:{ vitality:-2, tether:-1, renown:1 }, kill:{ rank:1, size:2 } } } },
    { label:"Lie down with them, and wait until it's close enough.", hint:"Willpower. It'll have to come very close.",
      check: risk("willpower", 5, 4, "You let it come one second closer than you should have.", "Killed lying on the floor of a planetarium, between two children who were told not to move."),
      success:{ text:"\"What's that one called?\" whispers the girl next to you, pointing at it. You tell her that it hasn't got a name yet. She calls it Kevin.\n\nIt's half a metre above your nose when you put your hand up and close it. You keep Kevin in a jar until the end of the lecture.", effects:{ stats:{ willpower:2, renown:3 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"The girl next to you gets frightened before you do, and grabs your arm.\n\nIt takes a piece out of your shoulder. You get it with the other hand. She says sorry all the way to the ambulance.", effects:{ stats:{ vitality:-5, tether:1 }, kill:{ rank:1, size:2 } } } },
  ],
}),
call({
  id:"cl_block",
  title:"Six O'Clock",
  text:"The whole block has gone bad, all ten floors of it, and there are orders. At six o'clock they burn it. It's twenty past five.\n\nCaptain Falk shows you the list. Everybody's out except one: flat 9C, Leonie Abt, sixteen, who won't come. She's shouted down that her grandfather can't be moved. The grandfather, says the captain, died on Tuesday.\n\n\"I can't send anybody,\" says the captain. She looks at her watch, and then at you, and then the other way.",
  choices:[
    { label:"Go up and get her.", hint:"Vitality. Nine floors, and the stairs are breathing.",
      check: risk("vitality", 6, 5, "You're on the seventh floor when you smell the petrol. The captain has very accurate watches.", "Burned with the block, on the seventh floor, at six o'clock exactly."),
      success:{ text:"She's sitting on the bed, holding his hand. It's holding hers. \"He's cold,\" she says. \"I told them.\" He turns his head on the pillow and looks at you with somebody else's eyes, and he doesn't let go.\n\nYou have to cut it off at the wrist. You carry her down nine floors with the hand still round hers. It's one minute to six.", effects:{ stats:{ renown:4, vitality:-3, tether:1 }, flags:{ add:["cl_leonie"] } } },
      failure:{ text:"You get to the ninth floor at two minutes to. There isn't time for the stairs. You go through the window, with her in your arms, and you make sure you're underneath.\n\nShe's fine. She visits you in hospital every day for a month, and does her homework on your plaster.", effects:{ stats:{ renown:3, vitality:-7 }, flags:{ add:["cl_leonie"] } } } },
    { label:"Take the captain's watch, and put it back by an hour.", hint:"Cunning. In front of sixty soldiers.",
      check: self("cunning", 5),
      success:{ text:"\"What time do you make it?\" says Captain Falk.\n\n\"Ten to five,\" you say. She looks at the clock on the church tower. She looks at it for some time. \"So it is,\" she says, and sixty soldiers look at their boots. Leonie Abt walks out at quarter past six, on her own, with his cardigan on.", effects:{ stats:{ cunning:2, tether:1, renown:1 }, flags:{ add:["cl_leonie"] } } },
      failure:{ text:"\"Give me that back,\" says the captain. She isn't angry. She holds it to her ear to see if you've stopped it.\n\nYou're both looking at the ninth floor when it gets to six. She doesn't give the order until four minutes past. Those are the only four minutes anybody could give her.", effects:{ stats:{ willpower:1, tether:-2 } } } },
    { label:"Shout up to her, and keep her talking until six.", effects:{ stats:{ willpower:1, tether:-1, perception:1 }, flags:{ add:["cl_leonie"] } },
      text:"You ask what he was like. He was a tram driver. He could peel an orange in one go. You can see her at the window now, showing you with her hands.\n\n\"Leonie,\" you say, \"which hand is he holding?\" She looks down. She looks for a long time. She's out of the front door in ninety seconds, and she never remembers the stairs." },
  ],
}),
call({
  id:"cl_room",
  title:"Breakfast For Nine",
  text:"The manager of the Hotel Bristol doesn't want a scandal. The guest in Room 6 has been there for eleven days. She checked in alone. Every morning she orders breakfast for nine, and every morning there are nine clean plates outside the door.\n\nLast night the chambermaid went in to change the sheets. This morning they ordered breakfast for ten.",
  choices:[
    { label:"Put on the uniform, and take the breakfast up.", hint:"Cunning. It's a very small jacket.",
      check: self("cunning", 5),
      success:{ text:"There are nine people sitting round the bed in their pyjamas, and a chambermaid, and an old lady in the middle who's telling a story. They all turn round. They look perfectly well. None of them has a shadow.\n\n\"You're new,\" says the old lady. \"Do sit down.\" You say that you've got the toast to do. On the way out you take the chambermaid by the elbow and walk, and you don't stop when the story does.", effects:{ stats:{ cunning:3, renown:2 }, flags:{ add:["cl_bristol"] } } },
      failure:{ text:"\"This is the wrong marmalade,\" says somebody behind the door.\n\nYou have to go back down for the right one. When you come up again the room is empty, the beds are made, and there are ten clean plates. She has left a tip. It's a lot of money, and it's ninety years old.", effects:{ stats:{ perception:1, tether:-1 } } } },
    { label:"Kick the door in.", hint:"Vitality",
      check: risk("vitality", 5, 4, "\"Eleven,\" says the old lady, and claps her hands.", "Killed in Room 6 of the Hotel Bristol, and then invited to breakfast."),
      success:{ text:"The old lady is as big as the room. What you thought was wallpaper is her. She's furious. She has only just got the pillows how she likes them.\n\nTen people wake up in the corridor in their pyjamas, with a dreadful headache, wanting to know who won some war. The hotel sends you the bill for the door.", effects:{ stats:{ renown:4, vitality:-3 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"The door's stronger than it looks, because it isn't a door. It bites.\n\nYou get your leg back in the end. By the time the others arrive there's no Room 6, only a bit of new plaster between 5 and 7, and it's still warm.", effects:{ stats:{ vitality:-5, willpower:1 } } } },
    { label:"Ring Room 6 from reception, and ask when she's leaving.", effects:{ stats:{ perception:1, cunning:1 }, flags:{ add:["cl_bristol"] } },
      text:"\"Nobody's ever asked me that,\" says a very old voice. There's some whispering in the background. \"Is it a nuisance?\"\n\nYou say that people are missing somebody. She'll go on Sunday, she says, if she may keep the slippers. On Sunday there are ten people asleep in the lobby in dressing gowns, and a set of footprints in the carpet, going out to a taxi. They're a metre long." },
  ],
}),

/* ----- later, because of something above ----- */
{
  id:"cl_twin_again", chapter:"awakened", weight:70, once:true, days:20,
  requires:{ flags:{ all:["cl_husband_left"] } },
  title:"Number 40",
  text:"It's years since you went down that street. You weren't going to stop. But somebody's sitting on the front step of number 40, in slippers, with a tea towel over its shoulder.\n\nHester Dunmore died in the spring. It has got Ronald's face right by now, even the ears. It has let the face get old along with hers.\n\n\"I've washed everything,\" it says. \"I don't know what comes after that.\"",
  choices:[
    { label:"Sit down on the step.", effects:{ stats:{ tether:2, willpower:1 }, flags:{ add:["cl_husband"] } },
      text:"It tells you about her until the street lights come on. It knows what she had for breakfast on every single day.\n\n\"You could do somebody else's dishes,\" you say. There's a home for old people at the end of the road that can't get staff. It's still there. They say he's a treasure. They say he never takes a holiday." },
    { label:"Offer to end it. Gently, and only if it wants.", hint:"Willpower. You should have done it years ago, or never.",
      check: self("willpower", 4),
      success:{ text:"It thinks about that. It goes in, and hangs up the tea towel, and it straightens it.\n\nIt asks if it can keep the face on. You say of course. They're buried next to each other. On the form for the stone you had to write how he was related to her, and you wrote: husband.", effects:{ stats:{ willpower:3, tether:1 } } },
      failure:{ text:"\"Yes,\" it says at once. You can't do it. You try, and you can't.\n\nSo it pats your arm, and it makes you a cup of tea, and you drink it. When you come back the next day the house is empty. The step's been scrubbed.", effects:{ stats:{ willpower:-1, tether:1 } } } },
    { label:"Bring it home with you. Your sink's a disgrace.", hint:"Cunning. You'll have to hide it from the inspectors.",
      check: self("cunning", 5),
      success:{ text:"\"This is my uncle Ronald,\" you tell the inspector. Uncle Ronald offers him a clean cup.\n\nYou never see a dirty plate again as long as you live there. Sometimes, late, you hear it in the kitchen, telling the kettle about Hester.", effects:{ stats:{ cunning:2, tether:2 }, flags:{ add:["cl_husband"] } } },
      failure:{ text:"It lasts for nine days. Then somebody counts the fingers on its shadow.\n\nIt goes with them without any trouble. It has done your washing-up first. \"It was a very nice sink,\" it tells you, from the back of the van.", effects:{ stats:{ renown:-3, tether:1 } } } },
  ],
},
{
  id:"cl_lids_again", chapter:"awakened", weight:62, once:true, days:20,
  requires:{ flags:{ all:["cl_venn"] } },
  title:"Plot Nineteen",
  text:"A solicitor writes to you. Mr. Venn has died in his chair, at ninety-three, with his boots on. He has left you a bucket, a trowel, an unmarked bottle, and plot nineteen.\n\nYou go to look. There are twenty-two lids now. Each has a number, and a date, and a little note in pencil about what it likes to hear.\n\nNumber sixteen likes football results.",
  choices:[
    { label:"Take it on. Go every Sunday.", effects:{ stats:{ tether:2, cunning:1 }, flags:{ add:["cl_orchard"] } },
      text:"You learn all the notes by heart. It takes a morning, if you don't hurry number five. The rhubarb committee makes you a member, after some discussion.\n\nIn all the years that you've got plot nineteen, nothing ever comes out of the ground there except rhubarb." },
    { label:"Teach it to the {{r0s}}, and give away the recipe.", hint:"It'll make {{a r1}}'s work look very easy.", effects:{ stats:{ renown:6, cunning:-1 }, flags:{ add:["cl_orchard"] } },
      text:"Thirty of them come the first time, and three hundred the next. They stand in the mud with their buckets, telling the ground about their mothers.\n\nThe office is not pleased with you. There are four thousand lids by the end of the year, and every one of them says VENN." },
    { label:"Open number one, and see what he was sitting on.", hint:"Perception. It has the longest note.",
      check: risk("perception", 5, 4, "The note goes on over the page. You didn't turn it over.", "Lifted the lid of number one, on plot nineteen."),
      success:{ text:"It's no deeper than a sink. There's something small in it, asleep, in a nest of seed packets. The note says: \"Hatched the day Ada died. Didn't have the heart. Likes the shipping forecast.\"\n\nYou put the lid back very carefully. You read it the shipping forecast.", effects:{ stats:{ perception:2, tether:2 }, flags:{ add:["cl_orchard"] } } },
      failure:{ text:"It has been waiting sixty years for somebody to do that.\n\nYou get the lid back on by lying on it. You have to lie on it for two days, talking, until the new concrete goes off. You tell it everything you've ever done.", effects:{ stats:{ vitality:-4, willpower:2 } } } },
  ],
},
{
  id:"cl_leonie_again", chapter:"awakened", weight:62, once:true, days:20,
  requires:{ flags:{ all:["cl_leonie"], none:["under_40"] } },
  title:"One Go",
  text:"There's a new lieutenant on the cordon tonight. She has sixty soldiers, a list and a very accurate watch. She sees you, and she puts her hand in her pocket, and takes out an orange.\n\nShe peels it in one go. She gives you the peel, all in one piece, like a spring.\n\n\"Abt,\" she says. \"9C. I've got a block here, {{r1}}. They want it burned at six.\" She looks up at it. There's a light on, on the eighth floor.",
  choices:[
    { label:"Ask her what time she makes it.", effects:{ stats:{ tether:2, renown:1 } },
      text:"\"My watch is broken,\" says Lieutenant Abt. She's looking straight at you, and winding it.\n\nThere's an old man up there, and four cats. It takes the two of you a long time to catch the cats. The sixty soldiers have already been told what to say." },
    { label:"Go up with her this time.", hint:"Vitality. You'll be on the stairs together.",
      check: risk("vitality", 5, 4, "\"Go,\" you tell her, on the fifth floor, and you hold the stairs up.", "Held up a staircase for a lieutenant called Abt, until she was out."),
      success:{ text:"She goes first. She's faster than you, and she doesn't look at the walls. On the eighth floor there's a boy with a frying pan who thinks that you've come to rob him.\n\nShe carries him down on her back. You carry the frying pan. \"Is it always this stupid?\" says Leonie Abt at the bottom, with soot on her teeth.", effects:{ stats:{ renown:4, tether:2, vitality:-1 } } },
      failure:{ text:"The stairs go on the fourth floor. She catches you by the belt.\n\nShe's holding on to a pipe with one hand, and to you with the other, and there's a boy round her neck. \"I've got you,\" she says. \"I've got you, I've got you.\" She has.", effects:{ stats:{ vitality:-4, tether:3 } } } },
    { label:"Tell her that orders are orders. Watch what she does.", effects:{ stats:{ perception:2, cunning:1 } },
      text:"She nods. She folds up the list, and gives it to you, and her hat, and the watch. Then she walks into the building.\n\nAt six o'clock nobody gives an order, because you've got the watch. At ten past she comes out with five people. She takes back her hat." },
  ],
},
{
  id:"th_ennis_again", chapter:"awakened", weight:62, once:true, days:20,
  requires:{ flags:{ all:["th_ennis"] } },
  title:"Nothing Brave",
  text:"The ambulance stops with one wheel on the pavement. The driver leans across and opens the door for you, because your legs aren't working.\n\n\"One monster,\" he says. \"Something broken. Nothing brave.\" He's grown a terrible moustache. It takes you a second to see the boy from the swimming baths behind it.\n\nEnnis drives for the {{r1s}} now. He's holding out some toast, in foil.",
  choices:[
    { label:"Eat the toast.", effects:{ stats:{ vitality:2, tether:2 } },
      text:"It's cold, and it's wonderful. He tells you about his {{price}} at eighty miles an hour, without looking at the road.\n\nAfter that he always seems to be the one who comes. You find out much later that he swaps shifts for it." },
    { label:"Ask him about the moustache.", effects:{ stats:{ cunning:1, tether:1, willpower:1 } },
      text:"\"It makes me look older,\" says Ennis. It makes him look like a boy who's holding a caterpillar with his lip. You tell him that it's very good.\n\nHe has it for forty years. By the end, it does." },
    { label:"Tell him to turn round. There's still somebody in there.", hint:"Willpower. Neither of you has a weapon left.",
      check: self("willpower", 5),
      success:{ text:"\"That's brave,\" Ennis says. \"That's exactly what you told me not to do.\" He has already turned round.\n\nHe goes through the cordon with the siren on, and the back doors open, and you pull a woman in by her coat without the wheels stopping. He's shouting with joy. It's a good job that you taught him so badly.", effects:{ stats:{ renown:4, willpower:1, tether:1 } } },
      failure:{ text:"\"No,\" says Ennis. He locks the doors from the front.\n\nHe's crying, and he keeps driving. \"You told me,\" he says. \"You made me say it back.\" You don't talk to each other until the hospital. Then you say thank you.", effects:{ stats:{ willpower:-1, tether:2 } } } },
  ],
},
{
  id:"th_shoes_again", chapter:"awakened", weight:62, once:true, days:14,
  requires:{ flags:{ all:["th_shoes"], none:["past_60"] } },
  title:"Size Six",
  text:"There's a woman at your door with a boy of about nine. She heard that you were in the next bed. She heard that you signed for something.\n\nThe boy has the same ears. He's looking past you, at the shelf, at a pair of shoes with ENNIS written inside them.\n\n\"What did he say?\" the woman asks. \"At the end. They wouldn't tell me if he said anything.\"",
  choices:[
    { label:"Tell her exactly what he said.", effects:{ stats:{ willpower:2, tether:1 } },
      text:"{?ln_turned_over:\"He asked me if it hurts,\" you say, \"and I turned over.\"\n\nShe nods. She nods for a long time. \"Thank you for telling me,\" says Ennis's mother. She takes the shoes. The boy looks back at you from the stairs, all the way down.|\"He asked if it hurts,\" you say. \"He held my hand. He knew that I was lying.\"\n\nShe laughs, with her hand over her mouth. \"He always did,\" she says. \"He always, always did.\"}" },
    { label:"Tell her that he was brave.", hint:"Cunning. She's his mother.", check: self("cunning", 6),
      success:{ text:"You tell her how he sat up straight, and thanked the orderly. You put in a joke. You can see it going into her like warm water.\n\nShe'll tell that story for the rest of her life. You'll have to remember all the details.", effects:{ stats:{ cunning:3, tether:1 } } },
      failure:{ text:"\"Ennis?\" says the boy.\n\nThere's a silence. His mother has started to smile, not very well. \"He was scared of the hoover,\" she says. So you start again, and this time you tell her the truth.", effects:{ stats:{ willpower:1, tether:1 } } } },
    { label:"Ask the boy if he wants to try them on.", effects:{ stats:{ tether:3 } },
      text:"They're three sizes too big. He walks up and down your hall in them, very slowly, looking at his feet, clop, clop, clop.\n\n\"He'd be so cross,\" says his mother. She sits down on your floor. You make something to eat. They stay until it's dark." },
  ],
},
{
  id:"th_nadia_again", chapter:"awakened", weight:62, once:true, days:20,
  requires:{ flags:{ all:["th_nadia"] } },
  title:"Eleven Odd Socks",
  text:"Your doorbell rings at midnight. It's Nadia Kovar, with a bag of washing and blood on her collar. \"Mine's broken,\" she says. \"The machine. I'm fine.\"\n\nShe isn't. She was one of four who went into the {{rift}} on Tanner Street tonight. She's one of one. She sits down on your bathroom floor and starts to put her socks in pairs.",
  choices:[
    { label:"Sit down and help her with the socks.", effects:{ stats:{ tether:3 } },
      text:"There are still eleven. You give the last one a name.\n\nAround four she starts to talk, and you listen, and the machine goes round. She sleeps in your bath with a towel over her. In the morning her brother comes for her, with glue on his fingers. He shakes your hand and gets stuck to it." },
    { label:"Ask what's still in there, and get your boots.", hint:"Vitality. She'll want to come. Don't let her.",
      check: risk("vitality", 5, 4, "It's what three people couldn't kill. You knew that when you put your boots on.", "Killed on Tanner Street, by something that had already killed three that night."),
      success:{ text:"It's tired, and it isn't expecting anybody else. You bring back three names on three little metal plates, and you put them next to the sink.\n\nThe washing's done. She has folded yours, too.", effects:{ stats:{ renown:4, vitality:-2, tether:1 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"You wake up on your own bathroom floor. She came after you, naturally. She's holding a towel against your side, and she's still got a sock on her hand.\n\n\"Told you I'd go first,\" says Nadia. \"I've got to do everything myself.\"", effects:{ stats:{ vitality:-5, tether:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Ask her to work with you from now on.", effects:{ stats:{ renown:2, cunning:1, tether:1 }, flags:{ add:["th_nadia_team"] } },
      text:"\"You cheat at cards,\" she says.\n\n\"So do you.\"\n\nShe thinks about it for a whole spin cycle. The two of you never lose a third person again, because you never let a third person come." },
  ],
},
{
  id:"th_luka_again", chapter:"awakened", weight:62, once:true, days:14,
  requires:{ flags:{ all:["th_luka"], none:["past_60"] } },
  title:"Tanner Street",
  text:"The violin in the shop window has a card on it: NOT FOR SALE. The man who comes out to you has glue on his fingers and his sister's chin.\n\n\"You were in the laundrette,\" says Luka Kovar. \"The woman from the kiosk saw you. I've only got one question.\" He wipes his hands for much too long. \"Was she on her own?\"",
  choices:[
    { label:"Say, \"At the end, yes.\"", effects:{ stats:{ willpower:3, tether:-1, renown:-1 } },
      text:"He nods. He goes back in and turns the sign round. You're still standing there when the light goes off.\n\nYou get a parcel from him at the end of the winter. It's an odd sock, washed and ironed. There's no letter with it." },
    { label:"Say that somebody was with her.", hint:"Cunning. It was true for part of the night.",
      check: self("cunning", 5),
      success:{ text:"\"Good,\" says Luka Kovar. \"Good. She'd have talked their ear off.\" He gets out two glasses.\n\nHe plays you the violin that isn't for sale. He mended it for her, she never learned how to play it, and he isn't very good either.", effects:{ stats:{ cunning:2, tether:1 } } },
      failure:{ text:"\"Who?\" he says.\n\nYou can't think of a name. You can think of every name in the world except one that he'd believe. He waits politely until you've stopped talking.", effects:{ stats:{ tether:-2, willpower:1 } } } },
    { label:"Ask him to teach you to mend something.", effects:{ stats:{ tether:2, perception:1 } },
      text:"He looks at your hands. He gives you the worst one in the shop, a child's one that somebody has sat on.\n\nYou come on Thursdays. It takes a year and a half. You tell him about the laundrette in the ninth month, with a clamp in your mouth, and he says, \"I know. Hold that tighter.\"" },
  ],
},

/* ============================ CHAMPION ============================ */
call({
  id:"cl_voice", chapter:"ascended", weight:44, days:60,
  title:"Don't Come",
  text:"The radio by your bed only rings for the ones that nobody else can close. Tonight it isn't the dispatcher.\n\n\"It's me,\" says the radio. It's your voice, and it's out of breath. \"I'm in the {{rift}} at Harrow Hill. I went in an hour ago. Listen. When they ring you, don't come.\"\n\nThen the other line starts to ring.",
  choices:[
    { label:"Ask it something that only you know.", hint:"Cunning. You'll have to think of something you'd never say.",
      check: self("cunning", 5),
      success:{ text:"You ask what you did with the money. There's a silence. \"I never told anyone about the money,\" says the radio slowly. \"So how does it know to ask?\"\n\nYou both work it out at the same moment. You send four {{r2s}} to Harrow Hill, with their radios switched off. What they find is the size of a church, and it has ears all over it, and it's got your handwriting.", effects:{ stats:{ cunning:3, renown:3 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"\"I'd never say that,\" says the radio.\n\nYou wouldn't, either. So you don't go. In the morning Harrow Hill isn't there, and nor are the six people that they sent instead of you, and the radio on your bedside table has a very good laugh.", effects:{ stats:{ renown:-5, willpower:-2 } } } },
    { label:"Go to Harrow Hill.", hint:"Vitality. It has told you not to.",
      check: hard("vitality", 5, 4, "You find yourself an hour in, hurt, with a radio in your hand. There's only one number you can think of.", "Killed at Harrow Hill. The last thing they did was ring themselves."),
      success:{ text:"You find somebody sitting against a wall with their back to you. They've got your coat on. When they turn round there's no face, only something wet and quick that's learning one.\n\nYou take the coat back. You burn it, and the radio, and for a year you answer the phone by asking who's speaking.", effects:{ stats:{ renown:5, vitality:-3, willpower:1 }, kill:{ rank:3, size:3 } } },
      failure:{ text:"It knows what you'll do before you do it. It would. It has your knees, and your bad shoulder.\n\nYou only win because you do something that you'd never do. You ask it for help. It stops to think about that.", effects:{ stats:{ vitality:-6, cunning:2 }, kill:{ rank:3, size:2 } } } },
    { label:"Tell it, \"All right,\" and take the phone off the hook.", effects:{ stats:{ willpower:2, renown:-2 }, flags:{ add:["cl_listened"] } },
      text:"\"Thank you,\" says your voice. It sounds so tired. \"Look after the plants.\"\n\nThey closed the {{rift}} from the outside, with nine tons of rock. Nobody ever went in, so nobody came out. Some nights the radio clicks on by itself, and there's somebody breathing. You say good night to it." },
  ],
}),
call({
  id:"cl_town", chapter:"ascended", weight:44, days:70,
  title:"The Town That Stayed",
  text:"The {{rift}} over Little Sark is a mile wide, and it's getting lower, like a ceiling. Everybody was supposed to leave in March. Four hundred of them didn't.\n\nThe mayor's a butcher called Merrick Tranter. He's wearing the chain. \"We had a vote,\" he says. \"My gran's in that churchyard. We thought we'd see what it's like in there. It might be all right.\"\n\nBehind him somebody's putting up bunting.",
  choices:[
    { label:"Hold it up for as long as you can, and make them go.", hint:"Willpower. It weighs about as much as the sky.",
      check: hard("willpower", 5, 4, "You hold it for six hours. Nobody could have held it for seven.", "Held up the sky over Little Sark until everybody was out from under it."),
      success:{ text:"You stand in the market square with your arms up. After an hour they stop laughing. After three, Merrick Tranter takes his chain off and starts to load the lorries.\n\nThey take the churchyard with them. All of it, in crates, with labels. It takes nine hours. You can't put your arms down for a week.", effects:{ stats:{ renown:6, vitality:-4, willpower:2 } } },
      failure:{ text:"You hold it for two hours. Three hundred of them get out. Then your knees go.\n\nThe rest of them are standing in front of the butcher's, holding hands, looking up. The band's playing. They look interested.", effects:{ stats:{ vitality:-5, renown:1, tether:-1 } } } },
    { label:"Go up through it first, and tell them what it's like in there.", hint:"Perception. They'll believe you, so you'd better be right.",
      check: self("perception", 5),
      success:{ text:"It isn't bad. That's the awful thing. There's a valley, and water, and a kind of light. You also find what lives in it, and you spend two days persuading it to live somewhere else.\n\nLittle Sark goes up into the {{farside}} on a Tuesday, with its churchyard. They still send you sausages. Nobody knows how.", effects:{ stats:{ perception:2, renown:3, tether:1 }, kill:{ rank:3, size:2 }, flags:{ add:["cl_sark"] } } },
      failure:{ text:"\"It's full of teeth,\" you tell them, when you can talk. Your left sleeve is empty up to the elbow. It takes a long time to grow back.\n\n\"Right,\" says Merrick Tranter, after a while. \"Right. Lorries.\"", effects:{ stats:{ vitality:-6, renown:3 } } } },
    { label:"It was a fair vote. Help them with the bunting.", effects:{ stats:{ tether:2, renown:-3 }, flags:{ add:["cl_sark"] } },
      text:"You do the high bits. There's a pig on a spit. At ten to nine it comes down over the church tower, very softly, and the children wave at it.\n\nThere's a round lake where Little Sark was. On still evenings you can hear a brass band down there, and it's getting better." },
  ],
}),
call({
  id:"cl_dam", chapter:"ascended", weight:44, days:60,
  title:"The Man In The Dam",
  text:"For thirty years a {{r1}} called Aurelio Finch has been standing inside the Marrow Dam with his back against {{a rift}}. It can't open as long as he doesn't move. They bring him his meals. He's done a great many crosswords.\n\nHe asked for {{a r2}}. He's got your picture, cut out of a newspaper.\n\n\"It's my daughter's wedding on Saturday,\" says Aurelio Finch. \"I only need about four hours.\"",
  choices:[
    { label:"Take his place.", hint:"Willpower. It has been pushing for thirty years, and it knows how he pushes back.",
      check: hard("willpower", 5, 4, "It waits for three hours and fifty minutes. It's very patient. It has had thirty years to learn.", "Killed standing in for a man who had gone to his daughter's wedding."),
      success:{ text:"He shows you where to put your feet. There are two hollows in the concrete.\n\nHe's back after six hours, not four, with a goldfish in a bag and somebody's lipstick on both cheeks. \"I danced,\" says Aurelio. He puts his feet back in the hollows. After that you come every year on the same Saturday, and he goes dancing.", effects:{ stats:{ willpower:2, tether:3, renown:1 }, flags:{ add:["cl_finch"] } } },
      failure:{ text:"It nearly has you at midnight. He comes through the door at a run in his good shoes and puts his back against yours, and you both push.\n\nHe'd only been gone for an hour. He'd had a feeling. \"I saw her come down the aisle,\" he says, when he's got his breath back. \"I saw that bit.\"", effects:{ stats:{ vitality:-4, tether:1, willpower:1 } } } },
    { label:"Tell him to step away, and kill what's behind him.", hint:"Vitality. There's a city under the dam.",
      check: hard("vitality", 6, 5, "It has been leaning on that wall for thirty years, and he steps away, and it doesn't stop.", "Killed inside the Marrow Dam. They held the wedding upstairs, a week late."),
      success:{ text:"\"Are you sure?\" he says. Then he takes one step forward, and his knees crack like gunshots.\n\nIt's all shoulder. It has never needed to be anything else. When it's dead he stands there in the middle of the floor, holding on to nothing. \"What do I do on Monday?\" says Aurelio Finch.", effects:{ stats:{ renown:6, vitality:-4 }, kill:{ rank:3, size:3 }, flags:{ add:["cl_finch"] } } },
      failure:{ text:"The dam cracks from top to bottom. You hold one half and he holds the other, and the city underneath doesn't wake up.\n\nIt's shut again by the morning. He's missed the wedding. The bride comes down in her dress and sits with him, and they do the crossword.", effects:{ stats:{ vitality:-6, renown:2 } } } },
    { label:"Bring the wedding to him.", hint:"Cunning. A hundred and ten guests, and a service lift that holds six.",
      check: self("cunning", 4),
      success:{ text:"They put candles on the turbines. The priest has to shout. When the band starts, Aurelio dances with his daughter without moving his feet or his back, just his arms, and she goes round and round.\n\nBehind him, it has stopped pushing. You put your ear to the concrete. You think it's listening.", effects:{ stats:{ cunning:2, tether:2, renown:2 }, flags:{ add:["cl_finch"] } } },
      failure:{ text:"The lift gets stuck with the cake in it. Then the lights go. A hundred and ten people are standing in the dark inside a dam when something behind the wall says, quite clearly, \"Congratulations.\"\n\nYou've never seen a wedding end so fast. He laughs about it until he dies.", effects:{ stats:{ cunning:1, tether:2, renown:-1 } } } },
  ],
}),
    ],

    patch() {
      /* The general scenes only fill what is left once the named ones are used. */
      const thin = { aw_gate: 16, world_worse: 12, ms_gate: 10 };
      for (const e of EVENTS) if (thin[e.id]) e.weight = thin[e.id];
    },
  });
})();
