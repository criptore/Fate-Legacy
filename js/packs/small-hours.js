/* =============================================================
   SMALL HOURS
   Twenty scenes that can happen to anybody with a dangerous job:
   funny ones, frightening ones, a few that pay. Once per life each.
   Their job is variety: with quiet-years.js they make sure that two
   lives in a row are not filled with the same evenings.

   Two threads come back at the next rank: the opening in the kitchen
   (sh_tiny, then sh_tiny_again) and the man with your name
   (sh_impostor, then sh_impostor_again).
   See docs/content/quiet-years.md.
   ============================================================= */
(() => {
  /* A personal check: 4 is 70%, 5 is 60%, 6 is 50%, whatever the attribute. */
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });

  Pack.add({
    id: "small-hours",

    memories: {
      slow_watch: { name:"The Watch That Loses A Minute", type:"Utility", rank:"Awakened", desc:"Every hour it gives one minute back. Nobody has worked out to whom.", stats:{ perception:3 } },
      last_ticket:{ name:"A Return Ticket", type:"Charm", rank:"Awakened", desc:"One way has been punched. The other has not.", stats:{ willpower:3 } },
    },
    echoes: {
      boot_thing: { name:"The Thing From The Taxi", rank:"Awakened", bound:3, desc:"It lived for two years in the boot of a taxi, on parking tickets. It is extremely loyal.", stats:{ cunning:2, vitality:1 } },
    },

    achievements: {
      sh_pen_friend: { name:"Pen Friend", desc:"Wrote letters for a lifetime to someone on the other side of a hole the size of a coin." },
    },

    events: [
/* ============================ AWAKENED ============================ */
{
  id:"sh_tiny", chapter:"awakened", weight:46, once:true, days:14,
  title:"A Very Small One",
  text:"There is {{a rift}} in your kitchen. It is behind the toaster, and it is about the size of a coin.\n\nYou kneel on the lino and look into it. Something on the other side is looking back. After a while a tiny roll of paper comes through and drops among the crumbs.\n\nThere are marks on it, in rows. They could be writing. They could be a drawing of rain.",
  choices:[
    { label:"Write \"HELLO\" on a scrap of paper and push it through.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["sh_tiny_friend"] } },
      text:"It comes back four days later. HELLO, it says, in your own handwriting, copied very carefully, with the marks like rain underneath.\n\nYou buy a smaller pen. You move the toaster." },
    { label:"Report it, as you are supposed to.", effects:{ stats:{ renown:2 }, flags:{ add:["sh_tiny_closed"] } },
      text:"Nine people come. They fill the kitchen with lead bricks and take away the toaster. One of them stays behind to sign the form.\n\n\"There was another bit of paper,\" she says. \"Just as we sealed it.\" She has it in a bag. You are not allowed to see it." },
    { label:"Put your little finger in.", hint:"Willpower. It is only a small one.",
      check: self("willpower", 5),
      success:{ text:"It is warm in there. Something takes hold of your fingertip, gently, all the way round, the way a baby does. You stay like that until your knees go numb.\n\nThe ring of tiny dents never fades. When something is about to open, it itches.", effects:{ stats:{ perception:4, vitality:-1 }, flags:{ add:["sh_tiny_friend"] } } },
      failure:{ text:"It bites. It is a very small bite. By the evening your whole arm is the colour of a plum.\n\nThe next roll of paper has a drawing on it which you decide to take as an apology.", effects:{ stats:{ vitality:-4 }, flags:{ add:["sh_tiny_friend"] } } } },
  ]
},
{
  id:"sh_taxi", chapter:"awakened", weight:44, once:true, days:14,
  title:"In The Boot",
  text:"The taxi driver will not start the engine. He has looked at you in the mirror four times.\n\n\"You're one of them,\" he says. \"I'll take you for nothing, anywhere, if you'll look at something for me. It's in the boot. It's been there two years. It eats parking tickets.\"\n\nFrom behind the back seat comes a single, hopeful thump.",
  choices:[
    { label:"Open the boot.", hint:"Cunning. Take a parking ticket off the windscreen first.",
      check: self("cunning", 4),
      success:{ text:"It is a sort of badger, with far too many hands. It takes the ticket from you, reads it, eats it, and climbs into your coat.\n\n\"Oh, thank God,\" says the driver, and then, as you walk off, \"He likes the radio on.\"", effects:{ stats:{ cunning:1 }, echo:"boot_thing" } },
      failure:{ text:"It goes past you like a thrown cushion and up a tree. The three of you spend the night under that tree. In the end the driver sings to it.\n\nHe decides to keep it after all. He has the tickets.", effects:{ stats:{ tether:2 } } } },
    { label:"Drag it out and kill it.", hint:"Vitality. It has a lot of hands.",
      check:{ stat:"vitality", dc:11, dcScale:2, dcEra:2, fatal:8, fatalKind:"gate",
        fatalText:"It was eating the tickets because there was nothing else in the boot.",
        fatalCause:"Killed behind a taxi by something that had been living on parking tickets." },
      success:{ text:"It is over in a moment. The driver stands there with his cap in his hand. In the empty boot there is a nest, made of two years of receipts, with a dent in it.\n\nHe charges you full fare.", effects:{ kill:{ rank:1, size:3 }, stats:{ tether:-1 } } },
      failure:{ text:"You get it, and it gets you, several times, in several places at once. The driver has to take you to hospital. He runs every light on the way, and the tickets, he says bitterly, are now his problem.", effects:{ stats:{ vitality:-4 }, kill:{ rank:1, size:2 } } } },
    { label:"Tell him to buy it a dog bed, and get out.", effects:{ stats:{ tether:1, perception:1 } },
      text:"You see that taxi for years. There is a cushion on the front seat, with a seat belt round it. Once, at a red light, a small hand waves." },
  ]
},
{
  id:"sh_train", chapter:"awakened", weight:46, once:true, days:14,
  title:"The Last Train",
  text:"You wake because the train has stopped rocking. It is still moving. It has only stopped making any noise.\n\nEverybody in the carriage is asleep. The guard is asleep standing up. At the far end the door slides open, and something comes in, stooping under the lights, and begins to walk along the seats. It bends over each sleeper and listens to them breathe.\n\nIt is nine rows away.",
  choices:[
    { label:"Shut your eyes and breathe like the others.", hint:"Willpower. In. Out. It will listen for a long time.",
      check:{ stat:"willpower", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"In. Out. In. You feel it bend. You hear it listening. It has all night, and you have one breath, and you hold it a moment too long.",
        fatalCause:"Killed on the last train, pretending to be asleep." },
      success:{ text:"It bends down until its hair is on your face. It smells of pennies. In, you think. Out.\n\nWhen the noise of the wheels comes back you are alone at the end of the line, everyone else is stretching and yawning, and in your closed fist there is a ticket you did not buy.", effects:{ stats:{ willpower:2 }, memory:"last_ticket" } },
      failure:{ text:"It knows. It sits down beside you, companionably, and puts something cold into your side, and leaves it there.\n\nThe surgeon takes out eleven inches of ice, in July.", effects:{ stats:{ vitality:-5 } } } },
    { label:"Pull the emergency cord.", hint:"Perception. It is above the third window.",
      check: self("perception", 5),
      success:{ text:"The brakes scream, sixty people wake up at once, and the thing in the aisle covers its ears. It hates that. You had hoped it would.\n\nIt is out of the window before the train has stopped. You pay the fine for improper use.", effects:{ stats:{ perception:2, renown:3 } } },
      failure:{ text:"The third window is the wrong third window. It looks up at the sound of your hand on the glass.\n\nYou fight it the length of the carriage, over the knees of sleeping people, trying not to wake them, because of what it does with the ones who wake.", effects:{ stats:{ vitality:-5, renown:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Get up and walk behind it, quietly, all the way down the train.", effects:{ stats:{ perception:2, vitality:-1 }, flags:{ add:["sh_followed"] } },
      text:"It listens to every single passenger, in all eight carriages. At the last it straightens up, sad as a man who has missed someone at a station, and steps off into the dark.\n\nIt was looking for one particular person. You ride home wondering who, and whether they still take that train." },
  ]
},
{
  id:"sh_wall", chapter:"awakened", weight:44, once:true, days:12,
  title:"A Voice In The Wall",
  text:"The flat has been empty for a month. The neighbours called because someone in there is asking to be let out.\n\nYou stand in the bedroom and put your ear to the wallpaper. \"Please,\" says a woman, very tired, about a foot from your head. \"I can hear you. Please. There's a sort of door.\"\n\nThere is no door. There is a nail in the wall, where a picture used to be. You have only to pull it.",
  choices:[
    { label:"Ask her something only a person would know.", hint:"Cunning. Think of a good one.",
      check: self("cunning", 4),
      success:{ text:"\"What's the worst thing about living here?\" you say.\n\nThere is a long silence. \"The stairs?\" says the wall.\n\nThe building has a lift. You leave the nail exactly where it is, and you brick up the room, and while you work it tries your mother's voice, and then yours.", effects:{ stats:{ cunning:3, willpower:1 } } },
      failure:{ text:"\"What's my name?\" you say, which is a stupid question to ask it, because now it knows you would like to be told.\n\nIt says it. It goes on saying it. You pour concrete until four in the morning and you can still hear it, through the concrete, getting the tune of it right.", effects:{ stats:{ willpower:-2, perception:2 } } } },
    { label:"Pull the nail.", hint:"Vitality. You would rather know.",
      check:{ stat:"vitality", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"\"Thank you,\" it says, in your voice.",
        fatalCause:"Killed in an empty flat, by something that asked nicely." },
      success:{ text:"The wall opens like a mouth, and it is a mouth. You had your blade out already. You are not stupid. You had only hoped.\n\nUnder the floor you find eleven sets of keys, and you take each of them home to the right door.", effects:{ stats:{ renown:2, vitality:-2 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"It has you up to the elbow before you can move. You leave it the glove, and some of what was in the glove.\n\nThe building is pulled down in the spring. The men who do it wear ear defenders. You insisted.", effects:{ stats:{ vitality:-5 }, kill:{ rank:2, size:1 } } } },
    { label:"Say you are going to fetch help, and come back with a hammer.", effects:{ stats:{ willpower:1, renown:1 }, kill:{ rank:1, size:2 } },
      text:"\"You'll come back?\" says the woman in the wall. You promise.\n\nYou come back with a hammer and six friends. Whatever it was, it had believed you. You find that you think about that more than about the teeth." },
  ]
},
{
  id:"sh_pool", chapter:"awakened", weight:42, once:true, days:14,
  title:"Lane Four",
  text:"The swimming baths have been shut since the summer, when {{a rift}} opened at the deep end and closed again by itself. The caretaker has asked for you because the lights come on at six every morning.\n\nIt is six. The lights come on. In lane four somebody in a white cap is swimming lengths, slow and steady, turning at each end.\n\nThe pool has no water in it.",
  choices:[
    { label:"Walk along beside them.", effects:{ stats:{ perception:2, tether:1 } },
      text:"You keep pace along the edge, up and back, for forty lengths. They never look at you. On the fortieth they touch the wall, look up at the clock, and grin.\n\n\"That's Mrs. Adeyo's time,\" the caretaker whispers. \"She was trying for that all year.\" The lights go off. They do not come on again." },
    { label:"Climb down and stand in lane four.", hint:"Willpower. They are not slowing down.",
      check: self("willpower", 5),
      success:{ text:"They go through you. For a moment you are wet to the skin and sixty-one years old and your shoulders ache gloriously.\n\nThen you are standing in an empty pool in your work boots. You sign up for lessons. You had never learned.", effects:{ stats:{ willpower:2, vitality:3 } } },
      failure:{ text:"You flinch, and they falter. The cap turns this way and that, suddenly lost, and then there is only an empty pool and a wet mark on the tiles, a long way short of the wall.\n\nThe caretaker does not offer you tea.", effects:{ stats:{ willpower:-1, perception:1 } } } },
    { label:"Have it filled with sand.", effects:{ stats:{ renown:1 } },
      text:"It takes thirty lorries. On the first morning after, the lights come on at six, and the sand in lane four is moving.\n\nIt is dreadful to watch. They manage eleven lengths. They manage twelve the next day." },
  ]
},
{
  id:"sh_cards", chapter:"awakened", weight:42, once:true, days:12,
  title:"What They Play For",
  text:"Six {{r1s}} around a table over a laundry. They do not play for money, because none of them expects to be around to spend it.\n\nThey play for shifts. Christmas Eve is in the pot, and two Sundays, and a bad stretch of the canal in February that someone called Lotte has been carrying since the autumn.\n\nYou have a pair of nines. Lotte is smiling at you with her whole face.",
  choices:[
    { label:"Call her.", hint:"Perception. People smile with their whole face when they are practising.",
      check: self("perception", 5),
      success:{ text:"She has nothing. She has absolutely nothing, a four and some pictures. She laughs until she has to hold the table.\n\nYou do not work a Sunday until the following spring. You had forgotten that they have a smell.", effects:{ stats:{ perception:2, vitality:2, tether:1 } } },
      failure:{ text:"She has three queens. You get Christmas Eve, both Sundays and the canal.\n\nThe canal in February is everything they said. There is a thing in there like a wet staircase. But somebody has left a flask at the lock, every night, with your name on it.", effects:{ stats:{ vitality:-3, tether:1 }, kill:{ rank:1, size:3 } } } },
    { label:"Fold, and offer to take the canal off her anyway.", effects:{ stats:{ renown:2, vitality:-2 }, kill:{ rank:1, size:3 }, flags:{ add:["sh_lotte"] } },
      text:"The table goes quiet. It is not done. Lotte puts her cards down, face up, three queens, and does not look at them.\n\n\"My sister fell in there,\" she says. You do the canal all February. You find the bracelet in the second week." },
    { label:"Cheat.", hint:"Cunning. Six people with very good eyesight.",
      check: self("cunning", 6),
      success:{ text:"You win the lot, four nights running. On the fifth they let you in, sit you down, and nobody deals.\n\n\"We were only wondering,\" says Lotte, \"how long you would let us.\" They make you teach them how it is done.", effects:{ stats:{ cunning:4 } } },
      failure:{ text:"Someone catches your wrist. It is quite gentle, for somebody who can bend a lamp post.\n\nYou have the canal until June.", effects:{ stats:{ renown:-3, vitality:-3 }, kill:{ rank:1, size:3 } } } },
  ]
},
{
  id:"sh_exam", chapter:"awakened", weight:40, once:true, days:10,
  title:"Question Fourteen",
  text:"Your licence is up for renewal. There is a written paper. You are sitting it in a school gym, at a desk made for somebody who is eight.\n\nQuestion fourteen. You are alone at {{a rift}}. A colleague is trapped inside the cordon. The manual says to wait for support. What do you do?\n\nThe examiner has one sleeve pinned up at the shoulder. He is walking slowly between the desks.",
  choices:[
    { label:"Write: wait for support.", effects:{ stats:{ cunning:2, willpower:-1 } },
      text:"Full marks. He gives you the certificate with his left hand, since that is the one he has.\n\n\"They always write that,\" he says. \"I've never once met anybody who waited.\"" },
    { label:"Write what you did, the last time.", hint:"Willpower. It runs to four pages.",
      check: self("willpower", 4),
      success:{ text:"He reads all four pages standing up, while the gym empties. Then he takes a pen from behind his ear and corrects the spelling.\n\nYou have failed. He signs it anyway. \"Mine took six pages,\" says the examiner.", effects:{ stats:{ willpower:3, renown:2 } } },
      failure:{ text:"You get as far as the second page and find you have stopped writing and are looking at the climbing ropes. The bell goes.\n\nYou have to sit it again in March. He has put you at a bigger desk.", effects:{ stats:{ willpower:-1, tether:1 } } } },
    { label:"Leave it blank and hand it in early.", effects:{ stats:{ perception:1, renown:-1 } },
      text:"You are the first one out. In the corridor there is a wall of photographs, class after class of children in rows. Someone has gone along it with a pencil and put a small neat cross by some of the faces.\n\nYou count them, for something to do. Then you wish you had stayed in and answered the question." },
  ]
},
{
  id:"sh_odds", chapter:"awakened", weight:42, once:true, days:12,
  title:"The Board Behind The Boiler",
  text:"You were only looking for the lavatory. There is a blackboard behind the boiler, and it has everybody's name on it, and beside each name there are odds.\n\nIt takes you a moment to see what the bet is. Next to die. You are at eleven to two.\n\nA young man with chalk on his fingers has gone completely white. \"It's not personal,\" he says.",
  choices:[
    { label:"Put a month's pay on yourself, to live.", hint:"Cunning. Make him say the odds aloud.",
      check: self("cunning", 4),
      success:{ text:"Nobody has ever bet that way round. He has to work it out on his sleeve. By the spring the entire station is doing it, everyone backing themselves, and he is ruined, and people have started checking their straps.\n\nNobody on that board dies for fourteen months. It is a record.", effects:{ stats:{ cunning:2, renown:3, willpower:1 } } },
      failure:{ text:"He takes the bet. He shortens you to four to one that same week, because you slipped on the stairs, laughing.\n\nYou collect in December. He pays in coins, and looks truly pleased to do it.", effects:{ stats:{ cunning:1, vitality:1 } } } },
    { label:"Ask who the favourite is.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["sh_favourite"] } },
      text:"He points, without speaking. It is a man called Hobb, who you have never heard say more than good morning. Evens.\n\nYou have lunch with Hobb on Tuesday. It turns out he has not slept since the harbour. It turns out nobody had asked. In June his name is at twenty to one, and he is fat, and unbearable about his tomatoes." },
    { label:"Wipe the board.", effects:{ stats:{ willpower:2, renown:-1 } },
      text:"You use your sleeve. Nobody stops you. The next day it is back, in smaller writing, on the other side of the boiler, and your name is not on it.\n\nYou had not expected to mind that." },
  ]
},
{
  id:"sh_snow", chapter:"awakened", weight:42, once:true, days:16,
  title:"Tracks",
  text:"Snow, and one line of footprints leading away from where the {{rift}} closed. Whatever got out is walking on two legs and taking its time.\n\nYou follow it all afternoon. Through a wood, across a frozen field, round the back of a barn. The prints are fresh. They get fresher.\n\nAt dusk you find a sandwich wrapper you dropped at noon. You look at the footprint next to it, and put your boot in it, and it fits.",
  choices:[
    { label:"Stand still. Let it come round to you.", hint:"Perception. If you have been behind it all day, where is it now?",
      check:{ stat:"perception", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"You work out where it is. It has been working out the same thing, and it is better at sums.",
        fatalCause:"Killed in the snow, at the end of a trail of their own footprints." },
      success:{ text:"You wait with your back to a tree and count. At four hundred you hear it, crunching along behind where you would have been, putting its feet very carefully into your prints.\n\nIt is concentrating so hard that it never sees you.", effects:{ stats:{ perception:3 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"You turn the wrong way. It is a big, white, silent thing, and it is wearing somebody's boots.\n\nYou win. You take the boots off it, afterwards. There is a name inked inside.", effects:{ stats:{ vitality:-5 }, kill:{ rank:2, size:2 } } } },
    { label:"Walk backwards.", hint:"Cunning. It has been reading you all day.",
      check: self("cunning", 5),
      success:{ text:"You walk backwards for an hour and feel ridiculous. Then you hear it stop. You hear it go back. You hear it, unmistakably, scratch its head.\n\nYou leave it going round and round a barn in Northfield, and return at noon, with eight others and a net.", effects:{ stats:{ cunning:3, renown:3 }, kill:{ rank:2, size:1 } } },
      failure:{ text:"You walk backwards into a pond. By the time you are out, your clothes are frozen like boards, and the prints lead off to the south, toward the lights of a farm, and you run.\n\nYou get there first. Only just.", effects:{ stats:{ vitality:-4, renown:1 }, kill:{ rank:2, size:1 } } } },
    { label:"Break into the barn, bar the door and wait for morning.", effects:{ stats:{ willpower:1, vitality:1 } },
      text:"It walks round the barn all night. There is a horse in there with you, and you and the horse listen to it together.\n\nIn the morning there is a trench in the snow, knee deep, in a perfect ring, and the sun is on it. The horse is called Duchess. You go back to see her, sometimes, with an apple." },
  ]
},
{
  id:"sh_property", chapter:"awakened", weight:42, once:true, days:12,
  title:"Lost Property",
  text:"What people drop when they run is kept in a warehouse by the ring road, on shelves, by date. You have to sign for things. Today you are signing for eleven left shoes.\n\n\"Take something,\" says the man at the counter. \"We're full. Nobody comes for the old ones.\" He waves at a shelf from before you were born.\n\nA violin case. A wedding cake, in a tin. A wristwatch, still going.",
  choices:[
    { label:"The watch.", effects:{ memory:"slow_watch" },
      text:"He looks up the ticket. It came out of a pocket, not off a wrist. It loses a minute every hour, and has done for forty years, and it is always right.\n\nYou check it against the station clock and then against the sun. You stop asking it questions after that, and just look at it when you need to know if there is time." },
    { label:"The violin, and find out whose it was.", hint:"Perception. There is a tram ticket in the lining.",
      check: self("perception", 5),
      success:{ text:"It belongs to a woman of eighty called Agnes Voll, on the sixth floor of a building with no lift. She was nineteen. She had put it down to pick up a child.\n\nShe tunes it for a very long time. Then she plays you something at half speed, apologising throughout, and the child, who is sixty-three and lives downstairs, comes up to see what the noise is.", effects:{ stats:{ tether:3, renown:2 } } },
      failure:{ text:"The tram line closed years ago. You leave a card up in four music shops. Nobody calls.\n\nYou keep it on the wardrobe. Some nights, when a heavy lorry goes past, one string hums.", effects:{ stats:{ tether:1, perception:1 } } } },
    { label:"The cake.", effects:{ stats:{ vitality:2, renown:1 } },
      text:"\"You're not going to,\" says the man at the counter. You are. You get him a fork.\n\nIt is mostly brandy. It is magnificent. Under the icing, in blue, it says GOOD LUCK, and you and he sit on the counter among the shoes and finish the entire bottom tier." },
  ]
},
{
  id:"sh_class", chapter:"awakened", weight:44, once:true, days:12,
  title:"Any Questions",
  text:"Thirty children, cross-legged. You have shown them the badge and how to lie flat under a table. The teacher asks if there are any questions, and there are thirty.\n\nDo you go to the toilet. Can you beat a train. Have you got a friend.\n\nIn the second row a girl of seven puts her hand up, and her cuff slides down. There is a mark on the inside of her wrist, like a big grey fingerprint. She has not told anyone. You can see that she has drawn a flower round it, to hide it.",
  choices:[
    { label:"Say you'll answer hers last, and stay behind with her.", effects:{ stats:{ willpower:-2, tether:2 }, flags:{ add:["sh_flower"] } },
      text:"\"Is it because I'm bad?\" says the girl. Her name is Juniper. You tell her no. You tell her that you have one as well, and you show her.\n\nShe looks at it for a while. Then she gets out her pens and draws a flower round yours. It is still there at the weekend. You are washing up with one hand." },
    { label:"Teach the whole class what to do if they ever fall asleep and it isn't a dream.", hint:"Cunning. Make it sound like a game.",
      check: self("cunning", 4),
      success:{ text:"You make them learn it as a clapping song. Look for the way out. Don't eat the food. Somebody in there is telling lies. By the third time through they are shrieking with laughter, all of them, the girl in the second row loudest.\n\nTen days later you get a drawing in the post. It shows a very small person walking out of a very big door. On the wrist there is a flower.", effects:{ stats:{ cunning:2, tether:3, willpower:2 } } },
      failure:{ text:"You are no good at games. You hear your own voice getting slower. The teacher has begun to look at you, and then along the row, and then at the girl's sleeve.\n\nYou see her understand. She claps her hands. \"Right,\" she says brightly, \"who would like to go outside?\" She holds the girl's hand all the way down the corridor.", effects:{ stats:{ willpower:-2, tether:1 } } } },
    { label:"Finish the talk, and tell the headmaster on the way out.", effects:{ stats:{ renown:1, tether:-1 } },
      text:"It is the correct procedure. He nods, and writes the name down, and takes his glasses off. There is a van at the gate before the bell.\n\nShe waves at you from the window of it. She thinks you arranged it. She has got the badge you gave them all pinned on upside down." },
  ]
},
{
  id:"sh_impostor", chapter:"awakened", weight:42, once:true, days:14,
  title:"You Were Here Last Week",
  text:"The woman in the village shop is delighted to see you, and rather puzzled. \"You've shaved,\" she says.\n\nIt seems you came through last week, dealt with a noise in the well, sat up with her father, and charged them forty. It seems you have been doing it all up the valley since the spring. You are, by every account, extremely good with old people.\n\nHe is staying at the inn. He has your name on a card.",
  choices:[
    { label:"Sit down at his table and introduce yourself.", hint:"Cunning. Use his real name, if you can guess it.",
      check: self("cunning", 5),
      success:{ text:"He is called Ansel Fitch, he used to sell carpets, and there was never anything in any of the wells. \"But they'd stopped sleeping,\" he says. \"I go down with a lamp and I bang about a bit. Then they sleep.\"\n\nYou look at your name on the card. He has better printing than you do. You tell him to charge thirty.", effects:{ stats:{ cunning:2, renown:3 }, flags:{ add:["sh_fitch"] } } },
      failure:{ text:"He looks you up and down with great sympathy. \"I get a lot of this,\" he tells the room.\n\nYou are thrown out of the inn by four farmers, for impersonating yourself.", effects:{ stats:{ renown:-2, tether:1 }, flags:{ add:["sh_fitch"] } } } },
    { label:"Wait until something real turns up, and see what he does.", effects:{ stats:{ perception:2 }, kill:{ rank:1, size:2 }, flags:{ add:["sh_fitch", "sh_fitch_brave"] } },
      text:"It takes eight days. Then something does come up out of a well, long and pale and in a hurry, and he is standing right there with his lamp.\n\nHe hits it. He is crying with fright, and he hits it with the lamp, and stays between it and the shop until you get there. He hands you the card. You give it back." },
    { label:"Have him arrested.", effects:{ stats:{ renown:1, tether:-1 }, flags:{ add:["sh_fitch_jailed"] } },
      text:"They come for him at breakfast. The old man from the shop follows the van down the road for a surprisingly long way, in his slippers.\n\nThe next month there is a real one in that valley. They are slow to call you. They are not sure they would get the nice one." },
  ]
},
{
  id:"sh_lighthouse", chapter:"awakened", weight:42, once:true, days:20,
  title:"They Like The Light",
  text:"\"They come up the rocks when it's lit,\" says the keeper. \"Every night since Sunday. When I put it out they go away.\"\n\nHe is a small, precise man called Ferris. He has a rifle he plainly does not know how to use. Below you the sea is full of slow, pale backs.\n\n\"The trouble is there's a ship due,\" says Ferris. \"A passenger ship. About two. So I thought I'd leave it on.\"",
  choices:[
    { label:"Leave it on, and stand on the stairs.", hint:"Vitality. A hundred and ninety-nine steps. They will come up in single file.",
      check:{ stat:"vitality", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"You hold them to the hundred and sixtieth step. Above you, right to the end, you can hear Ferris counting the flashes out loud. He does not miss one.",
        fatalCause:"Killed on the stairs of a lighthouse, a few minutes before a ship went safely by." },
      success:{ text:"You give up a stair every few minutes. At two o'clock, from the very top one, you see her go by outside, lit up like a street, with a band playing. A man on deck waves at the pretty lighthouse.\n\nFerris waves back. Then he sits down rather suddenly on the floor.", effects:{ stats:{ vitality:-3, renown:4, willpower:2 }, kill:{ rank:1, size:4 } } },
      failure:{ text:"They get past you at the top. Ferris uses the rifle as a club. The ship goes by while the pair of you are rolling about among the broken glass, and he keeps reaching up, with one hand, to turn the lamp.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Take a lantern out in the rowing boat and give them something else to look at.", hint:"Willpower. It is a small boat.",
      check:{ stat:"willpower", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"It works perfectly. Every one of them turns from the rocks and comes to you.",
        fatalCause:"Drowned a mile off a lighthouse, holding up a lantern." },
      success:{ text:"They follow you out like ducklings. Three miles, with the lantern on a boathook and your back on fire. When the ship has gone by you put your coat over the light, and one by one they lose interest, and you lie flat in the bottom of the boat and hear them breathing all round you until dawn.", effects:{ stats:{ willpower:4, renown:3 } } },
      failure:{ text:"One of them wants the lantern more than you do. You swim home. You had no idea that you could swim three miles, and neither, from his face, did Ferris.", effects:{ stats:{ vitality:-5, willpower:1 } } } },
    { label:"Put the light out. Radio the ship to stand off till morning.", effects:{ stats:{ cunning:2, renown:-1 } },
      text:"She does not answer until ten to two. For eleven minutes you and Ferris stand in the dark with your hands on the switch, not looking at each other.\n\nShe stands off. Nobody aboard ever knows. Ferris hands in his notice the next day. He says that he could not do those eleven minutes again." },
  ]
},
{
  id:"sh_tooth", chapter:"awakened", weight:38, once:true, days:10,
  title:"Open Wide",
  text:"The dentist has stopped humming. He has been looking into your mouth for some time with a little mirror.\n\n\"How many of these did you have pulled?\" he says. You had two out, years ago. {?cl_teeth:That was the canal bridge, and somebody's car door.|You can't even remember what hit you.}\n\n\"They're back,\" says the dentist. \"They're very good.\" He taps one. It rings. \"There's another row behind them.\"",
  choices:[
    { label:"Ask him to take them out.", hint:"Vitality. He will need to stand on the chair.",
      check: self("vitality", 5),
      success:{ text:"He breaks two pairs of pliers. He asks if he can keep one. For years it sits in a jar on his counter, and every child who comes in is told what happens if you do not brush.\n\nThey do not grow back this time. You check with your tongue, last thing every night, like someone trying a door.", effects:{ stats:{ willpower:2, tether:2, vitality:-1 } } },
      failure:{ text:"The first one comes out and brings a surprising amount of you with it. He has to lie down. You find him a glass of water.\n\nBy the Friday it has grown back. It is a little longer.", effects:{ stats:{ vitality:2, tether:-1 } } } },
    { label:"Leave them. They might be useful.", effects:{ stats:{ vitality:4, tether:-2 } },
      text:"They are. You bite through a chain in October, and a thing's neck in November.\n\nYou learn to laugh with your mouth shut. People think you have become very dignified." },
    { label:"Ask what other people's look like.", effects:{ stats:{ perception:2, tether:1 } },
      text:"He has eleven of you on his books. He gets out the cards. One has scales, just at the back of the knee. One sheds. One has not needed to breathe since March and is too embarrassed to tell his wife.\n\nHe introduces you, in the waiting room, over the old magazines. You meet on the first Tuesday of the month. It is mostly biscuits." },
  ]
},
{
  id:"sh_auction", chapter:"awakened", weight:38, once:true, days:12,
  requires:{ flags:{ all:["cl_bread_knife"] } },
  title:"Lot Thirty-One",
  text:"The catalogue says it is the blade you broke on the canal bridge, with a letter of authenticity. It is a bread knife. You broke a bread knife on the canal bridge, because it was what you had. It does not say that.\n\nThe bidding has reached four thousand. The seller is in the back row. He was in the third car. You remember him because he held your coat.",
  choices:[
    { label:"Bid.", effects:{ stats:{ renown:2, tether:1 } },
      text:"You go up against a man in a fur collar and lose at nine thousand. The seller buys you a drink with his hands shaking. It is for his daughter's leg.\n\nThe man in the collar comes over to ask, shyly, if you would mind signing the handle. He keeps it over his fireplace. He never does find out about the bread." },
    { label:"Stand up and say what it is.", hint:"Willpower. The room is having such a nice time.",
      check: self("willpower", 5),
      success:{ text:"\"It's for bread,\" you say. There is an awful pause. Then an old lady at the front says, \"Four thousand five hundred.\"\n\nIt goes for twelve. It is a far better story, they tell you, with the bread.", effects:{ stats:{ willpower:1, renown:5 } } },
      failure:{ text:"\"It's for bread,\" you say, and the bidding stops dead. The seller gets up and goes out. He leaves his hat.\n\nYou run after him with the hat. It takes you two streets to catch him, and one more to hear about his daughter. You give him everything you have on you, and the hat.", effects:{ stats:{ renown:-1, tether:2 } } } },
    { label:"Sell them the coat as well.", hint:"Cunning. You are wearing it.",
      check: self("cunning", 4),
      success:{ text:"Six thousand, with the tear, and another five hundred for the button in the pocket. You split it with the man in the back row, and walk home through the rain in your shirt, both of you, laughing like boys.", effects:{ stats:{ cunning:3, renown:1 } } },
      failure:{ text:"Forty. For the hanger.", effects:{ stats:{ cunning:1, willpower:1 } } } },
  ]
},
{
  id:"sh_bed_six", chapter:"awakened", weight:42, once:true, days:14,
  title:"Bed Six",
  text:"The man in bed six was the best there was, thirty years ago. Everybody your age learned his name at school. He weighs about as much as a coat.\n\n\"I need a thing done,\" says Gideon Marsh. \"There's one I left. In the reservoir. I told them I'd got it. They gave me the medal.\"\n\nHe has hold of your sleeve. \"It'll be big by now,\" he says.",
  choices:[
    { label:"Go and do it, and tell nobody.", hint:"Vitality. Thirty years is a long time to grow.",
      check:{ stat:"vitality", dc:14, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"It is big by now.",
        fatalCause:"Killed in a reservoir, finishing another man's work." },
      success:{ text:"It nearly fills the reservoir. It has a harpoon in it with his initials on. You bring him that.\n\nHe holds it on top of the blanket with both hands. \"There,\" says Gideon Marsh, to nobody, to a newspaper from thirty years ago. He is dead by the morning, and it takes two nurses to get the harpoon away from him.", effects:{ stats:{ willpower:3, vitality:-3 }, kill:{ rank:2, size:5 } } },
      failure:{ text:"You kill it from the inside, which you do not recommend. You tell him it was easy.\n\n\"Liar,\" he says, very happily, looking at the state of you.", effects:{ stats:{ vitality:-7, willpower:1 }, kill:{ rank:2, size:4 } } } },
    { label:"Tell him you'll do it, and report it to the board.", effects:{ stats:{ renown:4, willpower:-1 }, flags:{ add:["sh_marsh_told"] } },
      text:"They send forty people and a boat, and it is done properly, and nobody is hurt. It is in all the papers. So is he.\n\nA nurse turns bed six to face the wall, so that he does not have to see people not looking at him. You ought to have taken the harpoon yourself." },
    { label:"Ask him why he left it.", hint:"Perception. He has been waiting for somebody to.",
      check: self("perception", 4),
      success:{ text:"\"It had stopped,\" he says. \"I had it, and it just stopped, and looked at me. It was only small. I was so tired of it.\"\n\nYou sit on in the dark for a while. When you go out to the reservoir you find it lying on the bottom, enormous, old, half blind. It lifts its head. You do not go in. You sit on the bank until it gets light, and then you have the place fenced.", effects:{ stats:{ perception:3, tether:2 } } },
      failure:{ text:"\"Because I was frightened, you idiot,\" says the best there ever was. Then he pats your hand. \"You'll see,\" he says.", effects:{ stats:{ willpower:2 } } } },
  ]
},
/* ============================= MASTER ============================= */
{
  id:"sh_tiny_again", chapter:"ascended", weight:54, once:true, days:24,
  requires:{ flags:{ all:["sh_tiny_friend"] } },
  title:"Behind The Toaster",
  text:"You have moved house three times and it has always come with you. It is never bigger than a coin. You have two shoeboxes full of little rolls of paper, and by now you can read rather a lot of it.\n\nThe letter this morning is short. THEY ARE COMING THROUGH THE BIG ONE ON THE HILL. MANY. TUESDAY. Then a drawing of a toaster, with a line through it.\n\nIt is telling you to get out of the kitchen.",
  choices:[
    { label:"Be on the hill on Tuesday.", effects:{ stats:{ renown:6, vitality:-2 }, kill:{ rank:2, size:4 }, flags:{ add:["sh_pen_friend"] } },
      text:"You bring two hundred people. Nobody can understand how you knew. It opens at four in the afternoon and what comes out of it finds the entire hillside already looking at it.\n\nThere is a letter waiting when you get in. It says ARE YOU, and that is all. You write back I AM. You find you have to sit down." },
    { label:"Write back: come here instead. There is room.", hint:"Willpower. It would have to be a great deal bigger than a coin.",
      check: self("willpower", 6),
      success:{ text:"You hold it open yourself, with both hands, all night, until there is blood in your eyes, and somebody small climbs out over the breadboard, blinking.\n\nIt has never seen a window. It stands on a chair and looks out at the street for an hour. Then it looks round your kitchen, finds the toaster, and pats it.", effects:{ stats:{ willpower:4, tether:4, essence:-2 }, flags:{ add:["sh_pen_friend"] } } },
      failure:{ text:"You cannot get it wider than a plate. A hand comes through, a small one, with inky fingers, and holds yours. You stay like that until the edges start to burn.\n\nTHANK YOU FOR TRYING, says the next letter. ALSO YOU ARE VERY LARGE.", effects:{ stats:{ vitality:-4, tether:3 }, flags:{ add:["sh_pen_friend"] } } } },
    { label:"Seal it. If it can hear them, they can hear it.", effects:{ stats:{ cunning:2, tether:-3 }, kill:{ rank:2, size:2 } },
      text:"You use lead, and then plaster. You do it quickly. You are on the hill on Tuesday with a few friends, and it is bad, but not as bad as it might have been.\n\nFor weeks there is a sound in the kitchen wall. It is very small and regular. It is somebody pushing a piece of paper against the other side." },
  ]
},
{
  id:"sh_impostor_again", chapter:"ascended", weight:50, once:true, days:24,
  requires:{ flags:{ all:["sh_fitch"] } },
  title:"Two Of You",
  text:"There is a grave in the valley with your name on it. The flowers are fresh.\n\nThe shop is still there, with somebody's granddaughter in it. She tells you all about it. You came through every spring for forty years. You went down every well. You died in your bed at the inn, at a great age, and three villages walked behind you.\n\n\"You were lovely,\" she says. \"Are you a relation?\"",
  choices:[
    { label:"Say yes.", effects:{ stats:{ tether:3, renown:2 } },
      text:"She will not let you pay for anything. At the inn they have kept his lamp. It has a dent in it{?sh_fitch_brave:, which you remember him putting there|, and nobody will say how it got there}.\n\nThey show you the card. Under your name, very small, in pencil, he has written: with permission." },
    { label:"Go down all the wells. Somebody ought to check, once.", hint:"Perception. There are thirty-one.",
      check: self("perception", 4),
      success:{ text:"In the thirtieth there is something. It is old and pale and curled up small, and it flinches from the light. Somebody has been down here every spring for forty years, with a lamp, banging about. It is absolutely terrified of him.\n\nYou bang about a bit. It seems the least you can do.", effects:{ stats:{ perception:3, willpower:2, renown:2 } } },
      failure:{ text:"Nothing, thirty-one times. You come up out of the last one covered in moss, and there is a row of children on the wall. They have brought you a towel. It appears to be part of it.", effects:{ stats:{ tether:2, vitality:1 } } } },
    { label:"Correct the stone.", effects:{ stats:{ willpower:1, tether:-1, renown:-1 } },
      text:"You have it recut: ANSEL FITCH, SOLD CARPETS. It is only the truth. He ought to have his own name.\n\nThe flowers stop for a year or so while everybody works out how they feel about it. Then they start again. There are rather more." },
  ]
},
{
  id:"sh_portrait", chapter:"ascended", weight:42, once:true, days:20,
  title:"Please Keep Still",
  text:"They paint every {{r2}} once, for the long gallery. The painter is called Isaura Benn and she has done forty of you. She works fast and does not chat.\n\nOn the third day she puts down her brush. \"I don't usually ask,\" she says. \"But do you want me to put in what's standing behind you?\"\n\nThere is a mirror on the opposite wall. There is nobody in it but you.",
  choices:[
    { label:"Yes. Put it in.", effects:{ stats:{ perception:4, willpower:-1 } },
      text:"She paints for nine more days, and she will not let you look, and on the last of them she is crying and has not noticed.\n\nIt is a crowd. They go back and back. You know them all. They are the ones you got to in time, and they are standing exactly as people stand on a cold platform when they have come to meet somebody." },
    { label:"Ask what the other forty had.", hint:"Cunning. She is not supposed to say.",
      check: self("cunning", 5),
      success:{ text:"She walks you down the gallery at night with a lamp. One has a door behind him. One has herself, aged six. One has nothing at all, and Isaura goes by that one quickly.\n\n\"He was the kindest of the lot,\" she says. \"I've never understood it.\" You look up his name, later. He is the one who closed the Vigil Street school.", effects:{ stats:{ cunning:2, perception:3 } } },
      failure:{ text:"\"Forty things,\" says Isaura Benn, \"and chin up, please.\"", effects:{ stats:{ willpower:1 } } } },
    { label:"No. And keep still.", effects:{ stats:{ willpower:3 } },
      text:"She nods and goes on. It is a very good likeness. It hangs between a duke and a fire bucket.\n\nVisitors like it. They always leave a bit of space on the bench in front of it, on the left, without knowing they are doing it, as if somebody were already sitting there." },
  ]
},
{
  id:"sh_chairs", chapter:"ascended", weight:42, once:true, days:20,
  title:"The Annual Dinner",
  text:"All the {{r2s}} in the country have dinner together once a year. There are twenty-three of you, and twenty-four chairs.\n\nNobody has told you about it. You sit down in the only empty place that is left, next to the other empty place, and the table goes quiet.\n\n\"It moves,\" the old woman opposite you says kindly. \"The spare one. Each year it's beside somebody. Pass the potatoes, dear.\"\n\nHer hand is not quite steady on the dish.",
  choices:[
    { label:"Ask what happened to the person it was next to last year.", hint:"Perception. Watch their faces, not their mouths.",
      check: self("perception", 4),
      success:{ text:"\"Oh, he's fine,\" says the old woman, and twenty-two people look at their plates, and one man at the far end, who is fine, goes slowly red.\n\n\"Eleven years I've had it, on and off,\" he says. \"It just means you sit up all night. It means they all come and sit up with you.\" They do. Twenty-two of the most dangerous people alive are on your floor until dawn, playing snap.", effects:{ stats:{ perception:2, tether:4 } } },
      failure:{ text:"\"We don't really go into it,\" says someone. The potatoes come round again.\n\nYou do not sleep for a month. Nothing happens at all, and at the end of it you are so sharp that you can hear the milk going off.", effects:{ stats:{ perception:3, vitality:-2 } } } },
    { label:"Pour the empty chair a drink.", effects:{ stats:{ willpower:3, renown:2 } },
      text:"There is a sort of gasp. Then the man on your other side leans across you and puts a potato on its plate. Someone passes it the salt. By the pudding they are telling it jokes.\n\nWhen they clear the table the glass is empty. Nobody mentions that. But the next year there are two spare chairs, and one of them has flowers on it, with a card. THANK YOU. IT GETS DULL." },
    { label:"Fold it up and put it in the cupboard.", effects:{ stats:{ vitality:2, cunning:1, renown:3 } },
      text:"In two hundred years nobody had thought of that. They discuss it, in lowered voices, all through the cheese.\n\nSomething knocks on the inside of the cupboard at about eleven, politely, twice. You turn the radio up. You are asked to be treasurer." },
  ]
},
{
  id:"sh_bridge", chapter:"ascended", weight:42, once:true, days:24,
  title:"The Toll",
  text:"It lives under the bridge at Carrow. It is about four hundred years old, it can talk, and it has an arrangement: it lets everyone by, and once a year someone gives it something they will miss.\n\nThe town takes turns. There is a list. This year it is a boy called Wim, who is five, and has brought his bear.\n\n\"Good evening,\" says the thing under the bridge. \"You are not on the list.\"",
  choices:[
    { label:"Offer it something of yours, instead of the bear.", hint:"Willpower. It will know if you won't miss it.",
      check: self("willpower", 5),
      success:{ text:"You give it the sound of your own front door as a child. You know exactly which one: the key, the stick in the hinge, somebody calling out to ask if it was you.\n\nIt holds it up to the light for a long time. \"Oh, that's very good,\" it says. \"I shall not need anything for a century.\" You can still remember that there was a door.", effects:{ stats:{ tether:-3, willpower:5, renown:3 } } },
      failure:{ text:"You offer it your sword. \"You have six of those,\" says the thing under the bridge, rather hurt.\n\nWim gives it the bear. He pats its huge wet knuckles first. \"He doesn't like the dark,\" he explains, and the thing says gravely that nor does it.", effects:{ stats:{ perception:2, willpower:-1 } } } },
    { label:"Kill it.", hint:"Vitality. Four hundred years old, and under its own bridge.",
      check:{ stat:"vitality", dc:20, dcScale:3, fatal:8, fatalKind:"gate",
        fatalText:"\"I did ask everyone very nicely,\" it says, \"for four hundred years.\"",
        fatalCause:"Killed under the bridge at Carrow, for not being on the list." },
      success:{ text:"Behind it, in the dry, on shelves, are four hundred things. They have all been dusted. A clay pipe. A plait of hair. A wooden leg. A letter that was never opened.\n\nYou carry them up to the square, and people come and stand and look. Nobody takes anything away. In the autumn, the river, which it had been holding back with its shoulder, comes up through the town.", effects:{ stats:{ renown:3, vitality:-4, tether:-1 }, kill:{ rank:3, size:3 } } },
      failure:{ text:"It holds you under with one finger, not very hard, until you stop. Then it sets you on the bank and turns you on your side.\n\n\"Next year,\" it says, \"you may be on the list.\" The boy has put his bear beside you, for company.", effects:{ stats:{ vitality:-7, willpower:1 } } } },
    { label:"Ask what it would miss.", effects:{ stats:{ cunning:2, tether:2 } },
      text:"Nobody has ever asked. It thinks about it with its chin on the parapet, until the moon has gone right across.\n\n\"This, probably,\" it says. \"People coming down in the evening to tell me about something.\"\n\nThe town talks it over. There is a new list now. You take a chair, and something to eat, and you stay about an hour. Wim's bear sits on a ledge, facing the water, in a little oilskin coat." },
  ]
},
    ],
  });
})();
