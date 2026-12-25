/* =============================================================
   FAR YEARS
   Paragons, Archons and Luminaries. Their centuries used to turn on
   five or six general cards that came back every few decisions. Each
   scene here is one event in one place, once per life, and most of
   them ask what you will give up, not what you will roll.

   Runa Abiodun and the valley of Low Sarn come back a rank later.
   Some choices belong to a Gift, some to a Price.
   See docs/content/far-years.md.
   ============================================================= */
(() => {
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });
  /* A fight at each rank: weapons, armour and Thralls count, and a bad
     miss kills. Same figures as st_gate, sv_gate and sc_gate. */
  const fight = (dc, dcScale) => (stat, fatalText, fatalCause) =>
    ({ stat, dc, dcScale, fatal: 4, fatalKind: "gate", fatalText, fatalCause });
  const paragon = fight(18, 3), archon = fight(22, 4), luminary = fight(26, 4);
  const at = (chapter, days) => e => ({ chapter, weight: 46, once: true, days, ...e });
  const st = at("transcendent", 70), sv = at("supreme", 150), sc = at("sacred", 400);

  /* She has a Paragon's nine hundred years, and no more. */
  Hooks.on("draw", s => {
    if (!s.flags.includes("fy_runa")) return;
    s.runaFrom ??= s.ageDays;
    if (s.ageDays - s.runaFrom > 800 * 365 && !s.flags.includes("fy_runa_late")) s.flags.push("fy_runa_late");
  });

  Pack.add({
    id: "far-years",

    achievements: {
      fy_litter: { name: "Four Hundred Hours", desc: "Did the whole sentence, with a stick and a bag." },
      fy_sarn: { name: "Nine Hundred And Twelve", desc: "Kept Low Sarn above the water, sheep included." },
    },

    events: [
/* ============================ PARAGON ============================ */
st({
  id:"fy_walker", weight:52,
  title:"Mind The Greenhouse",
  text:"It's forty metres tall, and it's walking to the city of Carrow at the speed of a man with bad knees. It has been walking for six days. Three {{r2s}} have tried to stop it, and they're in hospital.\n\nYou catch up with it outside a village. It's stepping over a greenhouse. It takes a long time to choose where to put its foot down.\n\n\"It did that at my cousin's,\" says a farmer next to you. \"It went round the beans.\"",
  choices:[
    { label:"Stand in the road and stop it here.", hint:"Willpower. Carrow has two million people in it, and beans aren't an argument.",
      check: paragon("willpower", "It tries to step over you as well. You don't let it.", "Killed outside a village, by something that had been careful about the beans."),
      success:{ text:"It asks you to move. You didn't know that it could speak. It asks you twice, and then you're fighting, and by dusk it's lying along the valley with its head in the river.\n\nIn its hand there's a bell, about the size of a house. It has a Carrow foundry mark on it.", effects:{ stats:{ renown:6, vitality:-4, tether:-1 }, kill:{ rank:4, size:3 }, flags:{ add:["fy_walker_dead"] } } },
      failure:{ text:"You bring it down. It falls on the village, because that's where you were standing.\n\nEverybody had already gone up the hill to watch. The farmer walks round what used to be his greenhouse. He doesn't look at you.", effects:{ stats:{ renown:1, vitality:-7 }, kill:{ rank:4, size:2 }, flags:{ add:["fy_walker_dead"] } } } },
    { label:"Walk beside it, and find out what it's carrying.", hint:"Perception. One of its hands has been closed for six days.",
      check: self("perception", 5),
      success:{ text:"It's carrying a bell. It fell through {{a rift}} from the cathedral in Carrow, a hundred and ten years ago, and it has rung over there every time the wind blew.\n\n\"It is very loud,\" says the thing, politely. \"We would like you to have it back.\" You clear the streets for it. It hangs the bell itself, with two fingers, and goes home.", effects:{ stats:{ perception:4, renown:8, tether:2 }, flags:{ add:["fy_bell"] } } },
      failure:{ text:"You climb up its sleeve to look, and it does what anybody does with something small on their sleeve.\n\nYou land in a pond two miles away with your collarbone in three pieces. By the time you're back it has reached the walls, and somebody has fired on it, and that's the end of anyone being careful. It takes you until morning.", effects:{ stats:{ vitality:-7, renown:2 }, kill:{ rank:4, size:2 }, flags:{ add:["fy_walker_dead"] } } } },
    { label:"Empty Carrow. Let it come and do whatever it's coming to do.", effects:{ stats:{ cunning:3, renown:-3, tether:1 }, flags:{ add:["fy_bell"] } },
      text:"Two million people go and stand in fields for a day and a half. They're furious with you. They can see their own roofs from there.\n\nThe thing walks down the main avenue, puts a bell back in the cathedral tower, dusts its hands, and leaves. Somebody's awning is torn. You pay for the awning." },
    { label:"Step out of its shadow and ask it.", hint:"It has a shadow the size of a football ground. You could live in there.", requires:{ aspect:["shadow"] }, effects:{ stats:{ perception:3, essence:3, renown:6 }, flags:{ add:["fy_bell"] } },
      text:"Nothing has ever spoken to it from its own shadow before. It sits down on a hill, very carefully, to talk to you.\n\nIt has something that belongs to Carrow. It's shy about it. It thinks that people might have been worried. You walk in front of it the rest of the way, waving people back, and nobody gets so much as a scratch." },
  ],
}),
st({
  id:"fy_radio",
  title:"Fenwick Lott's Last Shift",
  text:"For thirty-one years the same calm voice has woken you up when somebody needed you. You've never met. His name's Fenwick Lott, and it's his last night.\n\n\"I've got two,\" he says. \"One's at the Tarn Street hospital. One's at a camp for the families from Dunmore. They're both going to come through at ten past four. You can't do both. I've had it on the map all night.\"\n\nYou hear him put his pencil down. \"I'm sorry. I'd have liked to finish on a dull one.\"",
  choices:[
    { label:"The hospital.", hint:"Three hundred and forty beds.", effects:{ stats:{ renown:4, willpower:2, vitality:-3 }, kill:{ rank:4, size:1 }, flags:{ add:["fy_lott_hospital"] } },
      text:"It comes up through the laundry. You hold the stairs until six, and on the ward above you nobody even stops the breakfast trolley.\n\nWhen you ask about the camp, Fenwick reads you the number. He reads it as he has always read them, clearly, once. Then he says, \"That's me, then,\" and takes off his headset, and you hear it go down on the desk." },
    { label:"The camp.", hint:"Ninety tents, and nobody there can lock a door.", effects:{ stats:{ renown:-2, willpower:2, tether:3, vitality:-3 }, kill:{ rank:4, size:1 }, flags:{ add:["fy_lott_camp"] } },
      text:"It's over by five. You're sitting in the mud with somebody's grandmother, who is putting a blanket on you, when the radio clicks.\n\n\"They carried most of them down the back stairs,\" says Fenwick. \"The porters did. Most of them.\" After a while he says, \"My wife's on Ward Six. She's one of the most. I didn't want to tell you before.\"" },
    { label:"Ask him what's in between them.", hint:"Cunning. He's had it on the map all night. There's something he isn't telling you.",
      check: self("cunning", 6),
      success:{ text:"There's a silence. \"There's the old tram tunnel,\" says Fenwick. \"It runs under both. If somebody opened it up in the middle, they might both come out there.\" You can hear him breathing. \"There are people who sleep in it. In the winter. About forty.\"\n\nYou get nineteen of them up the steps before four. Then it's the worst fifty minutes you've had in a century. When you climb out there's a small man in a cardigan at the top, in the snow, with a list. He's been asking the nineteen what the others were called.", effects:{ stats:{ cunning:3, renown:6, vitality:-7, tether:-2 }, kill:{ rank:4, size:3 }, flags:{ add:["fy_lott_friend"] } } },
      failure:{ text:"You open the tram tunnel, and only one of them takes it. The other goes where it was always going.\n\nIt's the camp. You run. You're nineteen minutes late. Fenwick stays on the line all the way there, and doesn't say anything, so that you'll know somebody's there.", effects:{ stats:{ vitality:-5, willpower:-2, renown:1 }, kill:{ rank:4, size:1 }, flags:{ add:["fy_lott_hospital"] } } } },
  ],
}),
st({
  id:"fy_court", requires:{ flags:{ all:["past_100"] } },
  title:"The Valley Against You",
  text:"You're being sued.\n\nEighty years ago you stopped something in the Marl valley. You've had to look it up. It was a Tuesday, it was one of four that week, and you wrote down *no trouble*. Nothing has grown there since. The people who came from there have got together and found a lawyer. The judge is twenty-six. Her name is Petronel Sykes and her hands are shaking.\n\n\"You could just leave,\" she says to you, in front of everybody. \"I know that. I'd like it written down that I know that. How do you plead?\"",
  choices:[
    { label:"Guilty.", effects:{ stats:{ willpower:3, tether:3, renown:-2 }, flags:{ add:["fy_litter"] }, days:200 },
      text:"She looks at her papers. The law doesn't have anything for {{a r3}}. It has something for damage to public land.\n\nFour hundred hours. You do them all, with a stick and a bag and an orange waistcoat, along the ring road. By the second month people have stopped taking photographs. A lorry driver throws an apple core at your feet, sees who you are, and backs up to get it." },
    { label:"Explain what would have happened if you hadn't.", hint:"Cunning. It's true, too.",
      check: self("cunning", 5),
      success:{ text:"You tell them how big it was, and which way it was going. You use the water jug and three pencils. When you've finished, nobody says anything.\n\nThen an old man at the back gets up. \"We know that,\" he says. \"We're not stupid. We only wanted you to come and see it.\" So the whole court goes, in four buses.", effects:{ stats:{ cunning:2, renown:3, tether:1 } } },
      failure:{ text:"You win. It takes twenty minutes. There's a paragraph about necessity.\n\nOn the steps outside, a woman gives you a jam jar with some grey dust in it. \"That's my grandfather's orchard,\" she says. She isn't angry. She'd just like you to have it.", effects:{ stats:{ renown:1, willpower:-2, tether:-2 } } } },
    { label:"Go to the valley, and put back what you burned.", hint:"It took about a third of your {{core}} to kill it. It'll take the same to undo it.", effects:{ stats:{ essence:-6, tether:5, renown:4 }, years:3 },
      text:"You kneel in the dust and give it back a handful at a time. It takes three years, and you're never as strong again.\n\nThe first thing to come up is a thistle. They send Judge Sykes a photograph of the thistle. She has it framed, and hangs it in the courtroom, behind the chair." },
    { label:"Ask them to read out what they've lost. All of it.", requires:{ flaw:["ledgered", "debt"] }, effects:{ stats:{ willpower:4, tether:3, perception:1 } },
      text:"You need the number. You've always needed the number. It takes them until evening: two hundred and six houses, one school, nine thousand and forty apple trees, a dog called Major.\n\nYou say it back to them without a mistake. Then you start paying. You're still paying when the judge retires." },
  ],
}),
st({
  id:"fy_bargain",
  title:"One Hundred Years, In Exchange",
  text:"There's a door in the {{farside}} that you've had to close nine times. This time somebody's sitting in front of it, on a kitchen chair. It has a face like a plate.\n\n\"This is silly,\" it says. \"You come, I open, you close. You're tired. I will keep it shut for a hundred years. I want one thing out of your head. It's only small.\"\n\nBehind it, in the dark, a great many things are standing very still, waiting to hear what you say.",
  choices:[
    { label:"\"Take my mother's voice.\"", hint:"You'll know what she said. You won't know how she said it.", effects:{ stats:{ tether:-4, essence:5, renown:4 }, flags:{ add:["fy_bargain", "fy_sold_voice"] } },
      text:"It takes it out like a splinter. It listens to it, with its head on one side. \"Oh,\" it says. \"Oh, that's nice.\"\n\nThe door stays shut for a hundred years to the day. You remember that she used to call you in for dinner from the back step. In the memory her mouth moves." },
    { label:"\"Take the worst day of my life.\"", hint:"Cunning. It isn't stupid. You've got to look as if you'd miss it.",
      check: self("cunning", 6),
      success:{ text:"You haggle. You let it see you flinch. It thinks that it has robbed you, and it goes off very quickly, before you can change your mind.\n\nYou walk home. You feel light. There's a scar on your left hand, and you spend the whole evening trying to work out where on earth you got it.", effects:{ stats:{ cunning:4, willpower:3, renown:4 }, flags:{ add:["fy_bargain"] } } },
      failure:{ text:"\"That one's no good,\" it says, turning it over. \"You've worn it through.\" It takes the day after instead, when somebody was kind to you.\n\nYou don't know what it has taken. You only know that you used to be able to get past that day, and now you can't.", effects:{ stats:{ willpower:-4, tether:-2, renown:3 }, flags:{ add:["fy_bargain"] } } } },
    { label:"Kick the chair out from under it.", hint:"Vitality. It has brought friends.",
      check: paragon("vitality", "The door was never locked. It was only being polite.", "Killed at a door in the {{farside}} that they'd already closed nine times."),
      success:{ text:"It goes over backwards with its feet in the air, and then all the others come. You fight in the doorway because it's narrow, and you're still there a week later, and there's nobody left to open it.\n\nYou take the kitchen chair home. It's a good chair.", effects:{ stats:{ renown:7, vitality:-6 }, kill:{ rank:4, size:3 }, flags:{ add:["fy_chair"] } } },
      failure:{ text:"You close it for the tenth time, with your back against it and one arm hanging down. From the other side somebody knocks, softly.\n\n\"The price has gone up,\" it says.", effects:{ stats:{ vitality:-8, renown:2 }, kill:{ rank:4, size:1 } } } },
    { label:"Weigh the bargain first.", requires:{ aspect:["ledger", "verdict"] }, effects:{ stats:{ cunning:3, essence:3, renown:4 }, flags:{ add:["fy_bargain"] } },
      text:"You hold the offer in your {{gift}} and it's a long way out of balance. You tell it so. It's been cheating people at this door for twelve thousand years and nobody has ever checked.\n\nIt's so embarrassed that it gives you two hundred years, for the name of a dog you once met." },
  ],
}),
st({
  id:"fy_apprentice", weight:56,
  title:"The Girl On The Gatepost",
  text:"There's a girl sitting on your gatepost. She was there yesterday, too. She's seventeen, her name's Runa Abiodun, and she has a sword that's much too long for her.\n\n\"I'm not going to ask,\" she says. \"I asked the others, and they all said no. I'm just going to sit here, and you can say it when you're ready.\"\n\nIt's raining. She has brought sandwiches for a week.",
  choices:[
    { label:"\"Your feet are wrong. Get down, and I'll show you.\"", effects:{ stats:{ tether:4, willpower:1 }, flags:{ add:["fy_runa"] }, years:4 },
      text:"It takes four years. She breaks fifteen of your windows. She never once does what you tell her the first time, and she's always right about one time in five, and you can never tell which.\n\nThe day she leaves, she sits on the gatepost again for a bit. \"I was going to give it one more day,\" she says. \"When you came out. I'd run out of sandwiches.\"" },
    { label:"Send her into {{a rift}}, and watch what she does.", hint:"Perception. If you've misjudged it, she's seventeen.",
      check: self("perception", 5),
      success:{ text:"She doesn't attack it. She sits on a wall and watches it for two hours, eating a sandwich. Then she gets up and moves a dustbin about a foot to the left.\n\nIt trips over the dustbin. You've lived for centuries and you've never seen anybody do that. You start teaching her on the way home.", effects:{ stats:{ perception:3, tether:3 }, flags:{ add:["fy_runa"] }, years:3 } },
      failure:{ text:"You're a second late. You get her out, and she lives, and she loses the hand that held the sword.\n\n\"It was too long anyway,\" she says in the hospital, very white. She learns to do it with the other one. She lets you teach her. You wish that she'd shout at you.", effects:{ stats:{ tether:2, willpower:-3 }, flags:{ add:["fy_runa", "fy_runa_hand"] }, years:3 } } },
    { label:"\"No. Go home. Be a baker. Live to be ninety.\"", effects:{ stats:{ willpower:1, tether:-1 }, flags:{ add:["fy_runa_no"] } },
      text:"\"I can't bake,\" says Runa Abiodun.\n\nIn the morning she has gone. There's a sandwich on the gatepost, wrapped in paper, with your name on it. It's very good. You think about that for longer than you'd like." },
    { label:"Try to tell her that you'd be glad of the company.", requires:{ flaw:["unasked", "silence"] }, effects:{ stats:{ tether:5 }, flags:{ add:["fy_runa"] }, years:4 },
      text:"You open your mouth and nothing comes. You stand there in the rain. She watches you try, and try again, and her face changes.\n\n\"All right,\" she says. She climbs down. \"All right, I'll put the kettle on, then.\" She has it worked out within a week. In four years she never once makes you ask." },
  ],
}),
st({
  id:"fy_vote", weight:52,
  title:"Three Votes To Three",
  text:"All the {{r3s}} in the world fit round one table. There are seven of you, and there's a map on it, with a valley in the middle.\n\n{{A rift}} is growing under a village called Low Sarn. You can close it by flooding the valley. It's certain, it's cheap, and nine hundred and twelve people live there. They could be moved. They've said no.\n\nThree hands went up for the water, and three against. Now everybody's looking at you. Old Sabine Orrell pushes the biscuits towards you, which isn't like her.",
  choices:[
    { label:"Vote for the water.", effects:{ stats:{ renown:3, willpower:2, tether:-4 }, flags:{ add:["fy_sarn_drowned"] } },
      text:"They're carried out, most of them, with their arms folded. The oldest is a man called Ephraim Dace. He has locked his front door, and he gives you the key to look after.\n\nThe water takes nine days to reach the top of the church. The {{rift}} goes out like a match. You were right. You've still got the key." },
    { label:"Vote against, and go down and close it yourself.", hint:"Willpower. The six of them wouldn't be sitting here if it was easy.",
      check: paragon("willpower", "You hold it for as long as you said you would. It isn't quite long enough.", "Killed under Low Sarn, after the vote went four to three."),
      success:{ text:"You go down through the floor of somebody's dairy. Four days later you come up through the same hole, with your hair gone white, and there are nine hundred and twelve people sitting round it in the dark, with lanterns.\n\nEphraim Dace gives you a hand up. He's ninety. \"We'd have been all right,\" he says. You find out later that he hadn't let go of the rope since Tuesday.", effects:{ stats:{ renown:8, vitality:-6, tether:3 }, kill:{ rank:4, size:3 }, flags:{ add:["fy_sarn_saved", "fy_sarn"] } } },
      failure:{ text:"You only get it half shut. You come up and tell them so, standing in the dairy, with your ears bleeding. It'll hold for a while. It won't hold for ever.\n\n\"How long's a while?\" says Ephraim Dace. You say about two hundred years. They look at each other, and somebody starts to laugh.", effects:{ stats:{ renown:3, vitality:-9 }, kill:{ rank:4, size:1 }, flags:{ add:["fy_sarn_half"] } } } },
    { label:"Don't vote. Ask for a year, and go and live there.", hint:"Cunning. They've asked nine hundred and twelve people to leave, and nobody has asked them why not.",
      check: self("cunning", 5),
      success:{ text:"It's the bells. Every night at nine they ring the changes, forty minutes, and they've done it for six hundred years. The {{rift}} has never once grown between nine and twenty to ten.\n\nSo now they ring them all day. They've had to make a rota. Sabine Orrell takes Thursdays. She's terrible at it.", effects:{ stats:{ cunning:3, tether:4, renown:4 }, flags:{ add:["fy_sarn_saved", "fy_sarn_bells", "fy_sarn"] }, years:1 } },
      failure:{ text:"You learn how to shear a sheep, and who isn't speaking to whom. You don't learn anything about the {{rift}}. In the eleventh month it takes the school roof.\n\nThey come to you themselves then, all together, in their good coats. \"We've had the vote,\" says Ephraim Dace. You help them carry the beds.", effects:{ stats:{ tether:2, willpower:-2, renown:1 }, flags:{ add:["fy_sarn_drowned"] }, years:1 } } },
  ],
}),
st({
  id:"fy_ship",
  title:"Two Hundred And Twelve, Asleep",
  text:"In the {{farside}}, where there used to be a sea, a ship is standing upright in the ice. You scrape a porthole with your sleeve. There are people in there. They're lying in rows, under blankets, and they're breathing.\n\nThe label on the wall is ninety years old. Something has kept them alive all this time, and you find it in the hold. It's a man called Joss Hallam, {{a r1}}, sitting against the boiler with both hands flat on the metal. He can't take them off.\n\n\"Are you the relief?\" he says.",
  choices:[
    { label:"\"Yes. I'm the relief.\"", hint:"It'll take years to get them all home, and somebody has to hold the boiler.", effects:{ stats:{ essence:-5, willpower:4, tether:4 }, years:6, flags:{ add:["fy_relief"] } },
      text:"You put your hands down next to his. It goes into you like cold water. He takes his own away, and looks at them, and then he lies down on the floor right there and sleeps for a month.\n\nThen he gets up and carries them home, two at a time. It takes him six years. Every trip he brings you a newspaper. The last person he carries out is you." },
    { label:"Wake them all now, and walk them out across the ice.", hint:"Vitality. Eleven days on foot, with two hundred and twelve people in ninety-year-old slippers.",
      check: paragon("vitality", "The ice has been listening to all those feet.", "Killed on the sea ice, at the back of a line of two hundred and twelve people."),
      success:{ text:"You put Joss Hallam at the front because he knows all their names. You walk at the back, where the things are.\n\nTwo hundred and twelve people come out of the Crossing into somebody's car park. They stand there in their slippers, looking at the cars. A little boy asks you if the war's over. You have to ask him which one.", effects:{ stats:{ renown:8, vitality:-6, tether:2 }, kill:{ rank:4, size:2 } } },
      failure:{ text:"A hundred and forty of them come out. You carried some of the others for days before you could put them down.\n\nJoss Hallam reads the list out loud, on his feet, in a car park, in the rain. He'd kept every one of them alive for ninety years. He doesn't blame you, and you'd like him to.", effects:{ stats:{ renown:1, vitality:-8, willpower:-2 }, kill:{ rank:4, size:1 } } } },
    { label:"Light the boiler yourself.", hint:"It only ever needed a fire that doesn't go out.", requires:{ aspect:["ember", "lantern", "hearth"] }, effects:{ stats:{ essence:-2, renown:7, tether:3 }, flags:{ add:["fy_relief"] } },
      text:"You leave a piece of your {{gift}} in there, about as big as an egg. It takes a minute. The pipes start to knock, all the way up the ship.\n\nJoss Hallam lifts up one hand, and then the other one. He has been thinking about it for ninety years, he says, and now he can't decide what to scratch first." },
  ],
}),

/* ============================ ARCHON ============================ */
sv({
  id:"fy_runa_again", weight:64,
  requires:{ flags:{ all:["fy_runa"], none:["fy_runa_late"] } },
  title:"She's Sitting On The Gatepost",
  text:"There's a woman on your gatepost. She has grey hair now, and she's {{a r3}}, and there's an army behind her, all the way down the hill.\n\n\"The {{houses}} want your head,\" says Runa Abiodun. \"There are four of you {{r4s}}, and they think that's four too many. They've given me eleven thousand people to go and get it.\" She unwraps a sandwich. \"I said I'd ask you first.\"",
  choices:[
    { label:"\"Your feet are still wrong.\"", hint:"Willpower. She means it, and so do you. Only one of you has got to win.",
      check: archon("willpower", "You taught her not to stop halfway. She cries the whole time. She does it properly.", "Killed at their own gate by Runa Abiodun, who had been taught well."),
      success:{ text:"It lasts for an hour, and eleven thousand people sit down in the grass to watch. She does something with a bucket that you've never seen before. You very nearly lose.\n\nThen her sword's in your hedge, and she's lying on her back, laughing. \"Right,\" she calls down the hill. \"I tried. You all saw me. Who wants to go home?\"", effects:{ stats:{ renown:10, tether:3, vitality:-3 }, flags:{ add:["fy_runa_yours"] } } },
      failure:{ text:"You're better than she is. You're not careful enough about it.\n\nShe lives. She doesn't get up from the chair again. The army goes home, because there's nobody left who wants to give the order. She lets you push her down to the gate in the evenings.", effects:{ stats:{ tether:-3, willpower:-3, renown:4, vitality:-5 } } } },
    { label:"Go with her. Let them see what they're so afraid of.", hint:"Cunning. You'd be walking into a room full of people who've already voted.",
      check: self("cunning", 5),
      success:{ text:"You walk in at her side, in your gardening boots. Nobody has told them how old you'd look. You ask if you could have a chair.\n\nBy the evening they're arguing about whose idea it was. Runa stands behind you the whole time, eating an apple, with her hand on her sword. She doesn't look at you once. She's trying not to laugh.", effects:{ stats:{ cunning:5, renown:6, tether:2 }, flags:{ add:["fy_runa_yours"] } } },
      failure:{ text:"It's a trap. She didn't know. You see her find out: it takes less than a second, and then she's in front of you.\n\nShe was always right about one time in five. You carry her home. You bury her next to the gatepost, on the side that gets the sun.", effects:{ stats:{ tether:-5, vitality:-6, willpower:2, renown:-2 }, kill:{ rank:4, size:3 }, flags:{ add:["fy_runa_dead"] } } } },
    { label:"\"Tell them you won.\"", effects:{ stats:{ renown:-12, tether:4, cunning:3, willpower:2 }, flags:{ add:["fy_runa_yours"] } },
      text:"She looks at you for a long time. Then she cuts off some of your hair, and takes your second-best coat, and leads eleven thousand people away again.\n\nYou're dead for a hundred and sixty years. It's very quiet. You get a lot done. Every spring somebody leaves a sandwich on the gatepost." },
  ],
}),
sv({
  id:"fy_sarn_lake", weight:58,
  requires:{ flags:{ all:["fy_sarn_drowned"] } },
  title:"Number Four",
  text:"There has been no rain for three years, and the lake at Low Sarn has gone down. The top of the church came up first. Then the roofs.\n\nYou've come with a key in your pocket. There's somebody there already, up to her knees in the mud of the main street. She's about thirty. \"I'm a Dace,\" she says. \"My family used to live in number four. I just wanted to see it. Do you know which one's number four?\"",
  choices:[
    { label:"Give her the key.", effects:{ stats:{ tether:4, willpower:2 } },
      text:"It turns. After all that time under the water, it turns. There's a table inside, and a cup on the table, and the cup's full of mud.\n\nShe doesn't ask you who you are. She looks at the key, and she looks at you, and she works it out. \"He told everybody that you'd bring it back,\" she says. \"We thought it was just one of his stories.\"" },
    { label:"Tell her what you did, and why.", hint:"Willpower. She has never heard your side. Nobody has asked for it.",
      check: self("willpower", 5),
      success:{ text:"She listens to all of it. Then she picks up a stone, a good one, and looks at it, and puts it in your hand.\n\n\"That's from the bridge,\" she says. \"If you're so sorry, you can start there.\" By the time the rain comes back, there's a wall across the head of the valley, and Low Sarn stays dry.", effects:{ stats:{ willpower:4, tether:4, renown:4 }, flags:{ add:["fy_sarn"] } } },
      failure:{ text:"You tell her that it was certain, and cheap. You hear yourself say it.\n\nShe wipes her hands on her trousers. \"Nine hundred and twelve,\" she says. \"I know all of their names. How many do you know?\" You know one.", effects:{ stats:{ willpower:-3, tether:-3 } } } },
    { label:"Say that you don't know, and help her look.", effects:{ stats:{ tether:1, cunning:1 } },
      text:"You try ten doors with her. You keep your hand closed round the key in your pocket, and you walk past number four twice.\n\nIn the end she finds it by herself, from the shape of the step. She sits down on it. \"He'd have liked this,\" she says. In the autumn it rains." },
  ],
}),
sv({
  id:"fy_sarn_tram", weight:58,
  requires:{ flags:{ any:["fy_sarn_bells", "fy_sarn_half"] } },
  title:"Low Sarn Has A Tram",
  text:"The post brings you a letter from Low Sarn. There are six thousand of them now. They've got a tram.\n\nThey'd like to make the valley bigger. There's {{a rift}} under it, they write, but it's been there for ever and nobody minds it. They only want to move one hill. It's signed by the mayor, whose name is Dace.\n\nYou know what's under that hill. You're the last person alive who does.",
  choices:[
    { label:"Go and tell them what's under the hill.", hint:"Perception. You'll have to show them. They won't take your word for it.",
      check: self("perception", 5),
      success:{ text:"You take the mayor down by the old dairy steps, with a lantern, and you let her look.\n\nShe's sick in a bucket. Then she writes a law on the back of her hand. The hill stays where it is, and every child in Low Sarn gets taken down there once, when they're twelve, and holds your hand.", effects:{ stats:{ perception:3, tether:4, renown:3 } } },
      failure:{ text:"They're very polite. They've made you a cake in the shape of the hill. There's a scale model of the new tram station.\n\nYou move into the dairy. Somebody has to sit on it. You're there for a hundred and forty years, and they never do find out why the old person in the dairy won't move.", effects:{ stats:{ willpower:3, essence:-4 }, years:140 } } },
    { label:"Finish it. Close it, for good this time.", hint:"Vitality. {?fy_sarn_half:You only got it half shut the last time.|The bells have only ever kept it quiet.}",
      check: archon("vitality", "It has had centuries to grow, too.", "Killed under Low Sarn, finishing something they'd started centuries before."),
      success:{ text:"It takes a night. In the morning you come up through the dairy floor and there's a queue of people waiting for milk.\n\n\"You can have your hill,\" you tell them. They name the tram stop after you. They spell it wrong.", effects:{ stats:{ renown:8, vitality:-5, essence:3 }, kill:{ rank:5, size:2 } } },
      failure:{ text:"You close it, and the hill falls into the hole, and so does the end of the tram line. The six o'clock tram was on it.\n\nThey put up a stone with fourteen names. They leave a space at the bottom, and it takes you some time to understand that it's for you, and that they mean it kindly.", effects:{ stats:{ renown:2, vitality:-9, willpower:-2 }, kill:{ rank:5, size:1 } } } },
    { label:"Write back: \"Not that hill.\" Give no reason.", effects:{ stats:{ renown:-1, willpower:1 } },
      text:"They do as they're told. They leave the hill alone, and they put up a small fence round it, and a bench.\n\nIn four hundred years there are seven stories about why. In the best one, you buried a horse there, and you loved it very much." },
  ],
}),
sv({
  id:"fy_baker",
  title:"The First Murder",
  text:"You've got a city now. It has streets, and a school, and forty thousand people in it who'd have died without you. This morning it has a murder. It's the first one.\n\nThe dead man was a grain clerk called Lucan Bray. The baker, Hedda Voss, did it with a rolling pin, and says so. He'd been selling half of the flour. In the winter, eleven people starved, and two of them were hers.\n\nThere isn't a law about it. You haven't written one yet. They're all outside, waiting to find out what sort of place this is.",
  choices:[
    { label:"Send her out through the gate.", hint:"It's the {{farside}}. You both know what that means.", effects:{ stats:{ renown:4, willpower:3, tether:-4 }, flags:{ add:["fy_hedda_out"] } },
      text:"She takes off her apron and folds it. Nobody says a word. The gate closes behind her, and it's a very big gate.\n\nThere's never another murder in your city, not in nine hundred years. On the morning after, there isn't any bread either." },
    { label:"Let her go back to work.", effects:{ stats:{ renown:-4, tether:3 }, flags:{ add:["fy_hedda_kept"] } },
      text:"She's at the oven by five. Everybody buys bread from her, and nobody meets her eye.\n\nLucan Bray had a son. He's nine. Every day he stands across the road from the shop and looks at the window. In eleven years he'll be twenty. You've done the sum, and so has she." },
    { label:"Ask the eleven families, and do whatever they say.", hint:"Willpower. Some of them have brought a rope. You'd have to do it, whatever it is.",
      check: self("willpower", 7),
      success:{ text:"They talk for two days with the doors shut. Then a widow comes out and reads from a piece of paper.\n\nHedda Voss is going to bake for Lucan Bray's boy every day until he's grown, and take it to him herself, and wait while he eats it. It's the hardest sentence that you've ever heard. You have it cut in stone over the courthouse door. The boy turns out to be a baker.", effects:{ stats:{ willpower:4, renown:5, tether:3 } } },
      failure:{ text:"They want her hanged. Ten of the eleven do. You gave your word in front of forty thousand people.\n\nYou do it yourself, because you won't ask anybody else to. The eleventh family is hers. Her husband stands there with his hat in his hands and thanks you for doing it quickly.", effects:{ stats:{ willpower:-3, tether:-4, renown:2 }, flags:{ add:["fy_hedda_out"] } } } },
    { label:"Judge her.", hint:"It's what your {{gift}} is for. You've never used it on somebody you like.", requires:{ aspect:["verdict"] }, effects:{ stats:{ essence:4, renown:6, tether:-1 } },
      text:"You put your hand on her head, and the scales come up behind your eyes, and there they both are. The clerk weighs more. He weighs a great deal more.\n\n\"But you weigh something,\" you tell her. She nods. She goes on nodding. It's what she'd wanted somebody to say." },
  ],
}),
sv({
  id:"fy_tide",
  title:"The Sea Has Gone Out",
  text:"There's a sea in the {{farside}}, and a fishing town on it, and this morning the sea has gone out. All of it. There's grey mud as far as you can see, with boats lying about on it like dropped shoes.\n\n\"It does that,\" says the harbour mistress, Ottilie Marsh. \"It's never gone further than the buoy before.\"\n\nOut where the deep part used to be, something the size of an island is lying on its side. While you're looking, it opens an eye.",
  choices:[
    { label:"Walk out there and kill it before it gets up.", hint:"Willpower. It's nine miles of mud, and it can see you coming.",
      check: archon("willpower", "The sea comes back while you're still out there. It comes back all at once.", "Killed nine miles out on the sea bed, on foot."),
      success:{ text:"It takes you a day to walk there and a day to do it. The eye follows you all the way. Just at the end it looks relieved.\n\nThe water comes back that night, quite gently. For the next sixty years they pull up the biggest fish anybody has ever seen, and nobody in the town will eat them.", effects:{ stats:{ renown:10, vitality:-6, essence:4 }, kill:{ rank:5, size:3 } } },
      failure:{ text:"You kill it. It takes the harbour with it, and the hill behind the harbour. Ottilie Marsh had got everybody up to the church by then, except for the ones who'd gone back for the cat.\n\nThey build the new town further up. There's a bronze cat on the quay.", effects:{ stats:{ renown:4, vitality:-11 }, kill:{ rank:5, size:2 } } } },
    { label:"Look at the eye. Look at where it's looking.", hint:"Perception. People who look into something that old aren't always the same afterwards.",
      check: self("perception", 6),
      success:{ text:"It's looking at the hill behind the town. You turn round. You look at the hill for a while. The hill's about the right size. It's breathing.\n\nYou move four thousand people off its back, very quietly, in their socks. Then the calf slides down into the mud, and wriggles, and its mother lifts a fin, and the sea comes in behind the two of them like a curtain.", effects:{ stats:{ perception:5, renown:8, willpower:-5 }, flags:{ add:["fy_calf"] } } },
      failure:{ text:"You look for too long. Nobody ought to look into something that old. When Ottilie Marsh pulls you away, it's Thursday, and you've been standing in the mud since Monday.\n\nThe town's gone. She got them out by herself. \"You kept it busy,\" she says, generously.", effects:{ stats:{ perception:2, willpower:-4, renown:-2 } } } },
    { label:"Get the town up into the hills, and leave it alone.", effects:{ stats:{ renown:2, tether:1, vitality:-2 } },
      text:"They go up with their nets and their grandmothers. That night there's a noise like a building sighing, and the whole hill that they're sitting on gets up and walks down to the sea.\n\nNobody's hurt. Most of them are asleep. They wake up half a mile from where they lay down, and it takes some explaining." },
    { label:"Call the water back yourself.", requires:{ aspect:["tide", "salt"] }, effects:{ stats:{ essence:-3, renown:9, perception:2 }, flags:{ add:["fy_calf"] } },
      text:"You kneel at the edge of the quay and ask it, and it comes. It only wanted asking. It lifts the big thing off its side as gently as a nurse.\n\nIt looks at you as it goes under. Ten minutes later the hill behind the town gets up, shakes itself, and hurries after her." },
  ],
}),
sv({
  id:"fy_letters",
  title:"The Letter With Today's Date",
  text:"There's a room in your {{fort}} with nothing in it but letters. People have been writing to you since before the {{fort}} had a post office. You used to answer them all.\n\nYour clerk, Mr. Aldous Finch, puts one on the table by itself. \"I don't generally trouble you,\" he says. \"But this one's got today's date on it. And the paper's three hundred years old.\"\n\nIt's from a boy called Tam. He's in a cellar in Greyholt. Something's walking about upstairs, and his sister has stopped crying, which is worse. He's writing down the time. It's ten to six.\n\nIt's twenty to.",
  choices:[
    { label:"Go to Greyholt.", hint:"Perception. There's been nothing at Greyholt for three hundred years. You'd be looking for a cellar.",
      check: self("perception", 5),
      success:{ text:"There's a field, and some sheep. You find the edge of the cellar with your fingers. At ten to six you put your hand flat on the ground and you push, not down, but back.\n\nSomebody takes hold of it. You pull up a boy of about nine, and he pulls up a girl. They stand in the field, blinking at the sheep. In his other hand he's still got the pencil.", effects:{ stats:{ perception:4, tether:5, essence:-3, renown:4 }, flags:{ add:["fy_tam"] } } },
      failure:{ text:"There's a field, and some sheep. You hear it, though. At ten to six you can hear somebody writing, under the grass, quite close.\n\nYou dig until it's dark. You find a pencil about as long as your thumb. Mr. Finch puts it in a drawer by itself, and writes a label for it.", effects:{ stats:{ perception:1, tether:-2, willpower:-2 } } } },
    { label:"Write back.", hint:"Cunning. If his letter got here, perhaps there's a way for one to go the other way.",
      check: self("cunning", 5),
      success:{ text:"You write very small. THERE'S A COAL HOLE BEHIND THE BARREL. TAKE HER HAND. GO LEFT. I'M COMING. You put it in the envelope that his came in, and you burn it, at twelve minutes to six.\n\nMr. Finch coughs. The letter on the table has got longer. There's another page. It starts: \"Dear sir or madam, it was just where you said.\"", effects:{ stats:{ cunning:5, tether:4, essence:-2 }, flags:{ add:["fy_tam"] } } },
      failure:{ text:"You burn it at ten to six exactly. Nothing changes. You both stand and look at the letter for a long time.\n\nIn the morning Mr. Finch finds something, going through the oldest boxes. It's your own letter. It's three hundred years old. It was opened, and folded very small, and carried in a pocket until the folds wore through.", effects:{ stats:{ willpower:1, tether:1 } } } },
    { label:"Put it back in the box.", hint:"It happened three hundred years ago.", effects:{ stats:{ willpower:3, tether:-4 } },
      text:"\"Quite so,\" says Mr. Finch. He takes it away. At ten to six you happen to be looking at the clock.\n\nHe hands in his notice that Friday, after forty years. He doesn't say why. He has left everything in beautiful order." },
  ],
}),
sv({
  id:"fy_heir",
  title:"Somebody Would Like Your Chair",
  text:"The young man in your hall is called Corvin Ashgrove. He's {{a r3}}, he's three hundred years old, and he has brought a speech.\n\n\"You've done enough,\" he says. \"We're grateful. You close your {{rifts}} and hold your walls, and nothing has changed here since before I was born. Nobody can become {{a r4}} while you're sitting there. There's only so much room at the top.\" He swallows. \"I'd like you to get up.\"\n\nHalf of your hall is nodding. You notice which half.",
  choices:[
    { label:"Get up. Let him sit in it for a year.", effects:{ stats:{ willpower:3, renown:-4, tether:3 }, years:1, flags:{ add:["fy_corvin"] } },
      text:"You move into the gatehouse and grow beans. He comes to see you in the first month to ask about the drains. In the third month he comes every day. In the sixth he just sits on the step and doesn't say anything, and you give him a bowl of beans to shell.\n\nOn the last day of the year he puts the crown down next to the beans. \"How do you sleep?\" he says. You tell him. He writes it down." },
    { label:"\"Come and take it.\"", hint:"Vitality. He's very good. He has been practising against pictures of you.",
      check: archon("vitality", "He has studied you for two hundred years. You had never heard of him until this morning.", "Killed in their own hall by Corvin Ashgrove, who wanted the chair."),
      success:{ text:"He's good. He knows everything you've ever done. So you do something that you've never done, and throw the chair at him.\n\nHe lives. He helps you to look for the arm of it afterwards. \"Nobody wrote that one down,\" he says. You keep him on. You have a new chair made, with a spare.", effects:{ stats:{ renown:9, vitality:-3 }, flags:{ add:["fy_corvin"] } } },
      failure:{ text:"You win. You see his face as he understands that he isn't going to, and you're already too far into the stroke to stop.\n\nHalf of your hall walks out. They don't slam the door. You sit down in the chair, and it's exactly as comfortable as it was before.", effects:{ stats:{ renown:-5, vitality:-6, tether:-2 } } } },
    { label:"Ask the half that was nodding what they'd do differently.", hint:"Cunning. Some of them only want to be on the winning side.",
      check: self("cunning", 5),
      success:{ text:"The cook wants a second well. The captain of the wall wants to retire. A girl who does the lamps wants to know why the school stops at twelve. She has a list. Corvin Ashgrove hasn't got a list. You see him notice that.\n\nYou give the girl his place at the table. In twenty years she's running the city. You just hold up the sky.", effects:{ stats:{ cunning:4, renown:6, tether:3 } } },
      failure:{ text:"They tell you. It takes three days. It's mostly about each other.\n\nWhen it's over, Corvin Ashgrove has gone, and so have eight hundred people, to build a city of their own in the next valley. It hasn't got any walls. You send yours over to stand there at night, and you don't tell them.", effects:{ stats:{ renown:-3, tether:1, willpower:1 } } } },
  ],
}),

/* ============================ LUMINARY ============================ */
sc({
  id:"fy_lampshade", weight:50,
  title:"Could You Turn It Down",
  text:"Three towns have grown up in your light. It never gets dark there. The corn's as high as a house.\n\nThey've sent somebody to talk to you. She's eight. The adults were all afraid to come, so they drew straws, and then her mother cheated so as to lose, and then she got tired of hearing about it and came by herself. Her name's Pim.\n\n\"It's very nice,\" says Pim, with her hand over her eyes. \"But nobody's slept since my gran was little.\"",
  choices:[
    { label:"Go out, every night, from nine until six.", hint:"You've never tried. You don't know if you'd come on again.", effects:{ stats:{ essence:-6, tether:6, willpower:4 }, flags:{ add:["fy_pim"] } },
      text:"It's like holding your breath until you forget that you've got lungs. At nine o'clock, for the first time in seventy years, three towns see the stars. You can hear them all go \"Oh.\"\n\nYou come back on at six. You're late, some mornings. Pim writes to you about it. She has got you a clock." },
    { label:"Move further away.", effects:{ stats:{ tether:-3, willpower:2, renown:4 } },
      text:"You go up until the towns are three small marks, and the night comes in under you like water. The corn goes back to being as high as corn.\n\nThey can still see you, just. Children are shown where to look. You can't hear what they say any more." },
    { label:"Ask Pim what she'd do.", hint:"Perception. She has obviously thought about it.",
      check: self("perception", 5),
      success:{ text:"\"A lampshade,\" says Pim.\n\nEverybody laughs, and then nobody does. It takes three towns thirteen years. It's made of sails, and it's nine miles across, and it goes round. When it passes over you it tickles. It's the first present that anybody has given you since you were a person.", effects:{ stats:{ perception:3, tether:6, renown:4 }, years:13, flags:{ add:["fy_pim", "fy_lampshade"] } } },
      failure:{ text:"\"I'd stop,\" says Pim. She doesn't say it to be rude.\n\nShe goes home, and she tells them that you were nice. They learn to sew very thick curtains. You think about it for a hundred years.", effects:{ stats:{ willpower:-3, tether:1 } } } },
  ],
}),
sc({
  id:"fy_other_sun",
  title:"The Other One Is Crying",
  text:"There's another sun. It went up on a Tuesday, over the coast at Merrin, and it hasn't moved since, and the sea under it has started to boil.\n\nYou go and look. She's very new. Her name was Isaura Quill, and somewhere in the middle of all that fire she still thinks it is. Her husband was on the beach when she came home from her Fifth. She'd run to him. She hadn't known what she was.\n\nThere are ninety thousand people behind the dunes, and the dunes are turning to glass.",
  choices:[
    { label:"Put her out.", hint:"Willpower. She won't fight you. She's asking you to.",
      check: luminary("willpower", "She changes her mind at the last moment. Anybody would.", "Killed over the coast at Merrin, by a sun that was four days old."),
      success:{ text:"You hold her until it's dark. It takes eleven days. She talks all the way through it, about where they'd met, and a boat that leaked. You don't interrupt.\n\nThe coast cools. People come out and pick up pieces of the green glass from the beach. It's still warm in the winter. Nobody knows why, except you.", effects:{ stats:{ renown:10, tether:-4, willpower:4, essence:5 } } },
      failure:{ text:"You put her out. You weren't quick, and you weren't gentle, and Merrin was too close to the two of you.\n\nThere's a bay there now, perfectly round. Ships go a long way out of their course so as not to cross it.", effects:{ stats:{ renown:-6, vitality:-10, tether:-4 } } } },
    { label:"Sit down next to her. Tell her what you did to the people who came to meet you.", hint:"Willpower. You've never told anyone.",
      check: self("willpower", 6),
      success:{ text:"There was a woman with washing on a line, the first morning that you went up. You went too close, because you wanted to see what colour it was. You've never said it aloud before. She stops, and looks at you, and the sea stops boiling.\n\n\"What did you do?\" says Isaura Quill. \"I went a bit further off,\" you say, \"and I stayed on.\" You show her how. There are two of you now. In some places, there are nights with no night in them at all, and people stay up, and dance.", effects:{ stats:{ willpower:6, tether:8, renown:8 }, flags:{ add:["fy_isaura"] } } },
      failure:{ text:"You open your mouth and you find that you can't see her face any more, the woman with the washing. You didn't notice when it went.\n\nShe sees that. It's the worst thing that you could have shown her. She goes up, straight up, very fast, until she's only a star, and then she isn't.", effects:{ stats:{ tether:-6, willpower:-3 } } } },
    { label:"Get between her and the town, and stay there.", hint:"Until she has finished.", effects:{ stats:{ vitality:-10, essence:-4, tether:4, renown:6 }, years:30, flags:{ add:["fy_isaura"] } },
      text:"It takes thirty years. You stand there with your back to her and your arms out, and it hurts just as much on the last day as it did on the first.\n\nOne morning it stops. When you turn round there's a small, tired light, sitting on the glass, with her chin on her knees. \"Have you been there all this time?\" she says." },
  ],
}),
sc({
  id:"fy_postman",
  title:"Sign Here, Please",
  text:"A man has walked to you. Nobody walks to you. He has got smoked glasses on, three pairs, one on top of the other, and his boots have melted.\n\n\"Parcel,\" he says. His name's Osric Tull. His mother carried it before him, and her father before her. It has been in the post for nine hundred years, because you kept moving.\n\nIt's about as big as a shoebox. It's addressed to you in your own handwriting. It says: NOT BEFORE YOU'VE FORGOTTEN WHY.",
  choices:[
    { label:"Sign for it, and open it.", hint:"Willpower. You must have had a reason.",
      check: self("willpower", 5),
      success:{ text:"There's a sock in it. It's a child's one, with a hole in the heel. There's a bus ticket. There's a note, in that same handwriting: YOU WERE COLD, AND SOMEBODY GAVE YOU THESE. THAT'S ALL. THAT'S THE WHOLE REASON.\n\nYou read it a great many times. Osric Tull has turned round to look at the view. He has got a mother who told him to do that, if it ever happened.", effects:{ stats:{ tether:9, willpower:4 }, flags:{ add:["fy_parcel"] } } },
      failure:{ text:"There's a sock, and a bus ticket. You look at them. You turn the sock inside out. You know that they matter.\n\nYou can't think why. You put them back just as they were, and you write the address on it again, and you give it to Osric Tull. \"Try me again later,\" you say.", effects:{ stats:{ tether:-3, perception:2 } } } },
    { label:"Ask him about the road first.", effects:{ stats:{ tether:5, renown:3 }, flags:{ add:["fy_parcel"] } },
      text:"It takes him all day to tell you, and it's mostly about feet. His mother was chased by a lake. His grandfather once delivered a letter to the wrong Archon and had to stay for dinner.\n\nThen you open it together. There's a child's sock in it, and a bus ticket. \"All that way,\" says Osric Tull. He isn't disappointed. He folds the brown paper, and asks if he can keep it." },
    { label:"\"Return to sender.\"", effects:{ stats:{ willpower:2, tether:-5 } },
      text:"He looks at the label. He looks at you. \"You are the sender,\" he says.\n\nYou don't say anything. He puts it under his arm again, and touches his cap, and goes back down the way he came. He's got a daughter. She's four. He supposes she'll have to learn the route." },
  ],
}),

/* ============================ COMPANY ============================
   One card per situation, with its own endings. The openings of
   "People Want To Join" and "Send Your People" used to share theirs. */
{
  id:"org_recruit_van", weight:18, once:true, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"Nine Names On A Van",
  text:"Four {{r1s}} come to see you together. There were nine of them. They've still got the van, with nine names painted on the door, and they've parked it so that you can't read it.\n\n\"All of us, or none,\" says the oldest, a man called Isidor Kemp. He's holding his cap in front of him. \"We don't split up. We've done that.\"",
  choices:[
    { label:"\"All of you, then. And bring the van.\"", effects:{ stats:{ renown:1, tether:2 }, org:{ grow:2 } },
      text:"They sleep in it for the first month, all four, with the doors locked from the inside. Then one night it's three. Then you come down one morning and Isidor Kemp's asleep in front of the kitchen stove, by himself, with his boots off.\n\nNobody paints over the names. You use it for the shopping." },
    { label:"Ask him what happened to the other five.", hint:"Perception. You need to know if it was bad luck.",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:1 },
      success:{ text:"He tells you with his eyes on the wall. He'd said left. It was right. You see the other three look at him, and none of them says that it was his fault, and that's how you know that they've talked about it.\n\nYou take all four. You never let him choose the way, and he never asks. He's the best man you've got at getting people out.", effects:{ stats:{ perception:2, tether:1, renown:2 }, org:{ grow:2 } } },
      failure:{ text:"\"They died,\" says Isidor Kemp. He puts his cap back on. \"Sorry to have taken up your morning.\"\n\nYou run after them as far as the gate. They sign up with somebody who didn't ask.", effects:{ stats:{ tether:-1 } } } },
    { label:"Say no. They need a rest, not a captain.", effects:{ stats:{ willpower:1 } },
      text:"\"That's what the doctor said,\" says Isidor Kemp.\n\nYou see the van again the next summer. They've painted it yellow. It's parked by the sea, and they're selling ice cream out of it, quite badly, under nine names." },
  ]
},
{
  id:"org_recruit_mugs", weight:18, once:true, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"He's Got His Own Mug",
  text:"There's a new face at breakfast. There's another one doing the dishes. Your quartermaster, Bruna Oke, finds something very interesting to look at in her tea.\n\n\"They only needed somewhere for the night,\" she says. You count. There are fourteen of them. One has already got his own mug.",
  choices:[
    { label:"Go and buy fourteen mugs.", effects:{ stats:{ tether:2, renown:1, cunning:-1 }, org:{ grow:2 } },
      text:"You put them on the shelf without saying anything. Bruna Oke has to go and look for something in the pantry. She's in there for quite a while.\n\nBy the winter there are nineteen mugs. You've stopped asking." },
    { label:"Ask Bruna how long it's been going on.", hint:"Cunning. She's a terrible liar, but she's very quick.",
      check:{ stat:"cunning", dc:14, dcScale:2, dcEra:1 },
      success:{ text:"Four years. They've been coming through your attic for four years, over two hundred of them, and half of the companies in the district have got somebody in them who once slept behind your water tank.\n\nThat explains why everybody's always so nice to you. You give her a key to the good blankets.", effects:{ stats:{ cunning:2, renown:4 }, org:{ grow:1 } } },
      failure:{ text:"\"Since Tuesday,\" says Bruna Oke. She says it to the teapot.\n\nIn the night they all move out, so as not to make trouble for her. The mug's been washed up and put back on the shelf. She doesn't speak to you until the spring.", effects:{ stats:{ tether:-2 } } } },
    { label:"\"One night means one night.\"", effects:{ stats:{ willpower:1, tether:-1 } },
      text:"They're gone by ten. They've made all the beds. The one with the mug tries to give it back to you, and you tell him that he can keep it.\n\nThat evening Bruna Oke lays the table for the right number of people. She does it rather loudly." },
  ]
},
{
  id:"org_gate_school", weight:18, once:true, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"Fourteen Steps",
  text:"The school on Harbour Street is yours to protect, and it has been quiet for six years. This morning the whole of the cellar went dark, and it's coming up the stairs one step every hour. There are fourteen steps. It's on nine.\n\nYour people are standing in the playground with their swords, among the hopscotch, waiting for you to say something.",
  choices:[
    { label:"Send them down in pairs, holding hands.", hint:"Cunning. In the dark, what matters is knowing which hand is whose.",
      check:{ stat:"cunning", dc:13, dcScale:2, dcEra:2 },
      success:{ text:"You make them take their gloves off. Six pairs go down. On step six somebody shouts, \"I've got three hands here!\" and that's the end of it.\n\nThe headmistress gives them all a gold star. They wear them on their armour. You've seen big men get into fights about it.", effects:{ stats:{ renown:3, cunning:1 }, kill:{ rank:2, size:2 }, org:{ grow:1 } } },
      failure:{ text:"Six pairs go down. Five pairs come up, and a girl called Nell Garrity, by herself, with her arm still held out to the side.\n\nThe cellar's just a cellar again. They've got gym mats down there now. Nell won't let anybody take her left hand.", effects:{ stats:{ renown:-1, willpower:-1 }, org:{ grow:-1 } } } },
    { label:"Take the cellar door off, and go down on your own.", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"It lets you get to the bottom. Then it goes on up the stairs, over your head, and you turn round and hold on to it.",
        fatalCause:"Killed in a school cellar on Harbour Street. It never got past step nine." },
      success:{ text:"There's an old boiler, and a box of lost property, and something folded up behind it with its hands over its ears. It has been listening to the recorder lesson for six years.\n\nYou do it quickly. You bring up the lost property. There are thirty-one single gloves.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"You lose a step for every minute that you're down there. When you finally drag yourself out it's on thirteen, and it's holding your ankle.\n\nAll of your people take hold of you at once and pull. It lets go. It doesn't come back, but you walk with a stick until Easter.", effects:{ stats:{ vitality:-5, tether:1 } } } },
    { label:"Get the children out, and brick it up.", effects:{ stats:{ renown:-1, cunning:1 } },
      text:"They go across the playground two by two, singing. Your people brick up the cellar in an hour, and none of them's a bricklayer.\n\nYou put your ear to the wall that evening. On the other side it has got to step fourteen. It waits a bit. Then you hear it go down again, one at a time, and start from the bottom." },
  ]
},
{
  id:"org_gate_party", weight:18, once:true, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"Half Of Them Have Had A Drink",
  text:"It's the night of your company's own party. There's an accordion. Then the lights dip, and dip again, and Marguerite comes in from the yard and says something in your ear.\n\nThe {{rift}} is two streets away. The others have stopped dancing. Half of them have had a drink, and all of them have reached for their coats.",
  choices:[
    { label:"Take the sober half.", hint:"Perception. They'll all tell you that they're in it.",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:2 },
      success:{ text:"You make them stand on one leg and say the alphabet. Eight pass. The accordion player isn't one of yours at all, but he comes too, and it turns out that the thing in the {{rift}} can't stand it. It backs all the way in with its hands up.\n\nYou're home by midnight. There's still some cake.", effects:{ stats:{ perception:2, renown:3 }, kill:{ rank:2, size:2 }, org:{ grow:1 } } },
      failure:{ text:"Somebody lied to you, and you didn't see it. He's a big, cheerful man called Dov. He goes in singing. He's half a second slow.\n\nThey carry him home on the table with the food still on it. Nobody can listen to that song now, and it was a good one.", effects:{ stats:{ willpower:-2, renown:1 }, org:{ grow:-1 } } } },
    { label:"\"Keep dancing. I'll be ten minutes.\"", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"They're still playing when it's over. You can hear it from where you are, two streets away, quite clearly.",
        fatalCause:"Killed two streets from their own party. They'd said they'd be ten minutes." },
      success:{ text:"It's forty. You come back in with your best shirt in ribbons. They've all been standing at the window with their coats on, and as soon as they see you the accordion starts again, very loud, and they all pretend to be dancing.", effects:{ stats:{ renown:4, vitality:-3, tether:1 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"Ten minutes go by, and then an hour. They come and get you, drunk ones and all, in party hats. You're under a tram.\n\nYou wake up on the kitchen table with somebody's hat on. Marguerite has been sitting with you all night. \"You said ten minutes,\" she says.", effects:{ stats:{ vitality:-6, tether:2 } } } },
    { label:"Ring another company, and turn the music up.", effects:{ stats:{ renown:-3, tether:1 } },
      text:"The Lantern Company goes. You owe them for that. They come round at two in the morning to tell you how much, still covered in it, and somebody gives them cake.\n\nThey stay till breakfast. Their captain can really dance." },
  ]
},
    ],

    patch() {
      /* The general cards stay as a fallback for the rare life that has
         used up everything else. */
      const rare = { st_centuries: 7, st_gate: 7, sv_millennia: 8, sv_gate: 8, sv_citadel: 12, sc_after: 10, sc_gate: 10 };
      for (const e of EVENTS) {
        if (rare[e.id]) e.weight = rare[e.id];
        /* Their other openings are cards of their own now (above). */
        if (e.id === "org_recruit" || e.id === "org_gate") { e.once = true; delete e.cooldown; }
      }
    },
  });
})();
