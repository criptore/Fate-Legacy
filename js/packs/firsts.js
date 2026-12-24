/* =============================================================
   FIRSTS AND LASTS
   - pr_*   the first time your Price bites: one short scene for each of
            the 14, early in the Warden years, that names it in the story
   - lt_*   the last time you see somebody from your first years, before
            the centuries start to jump
   - st_war with somebody on each side of it
   - homecomings: the rank-up cards of Champion, Paragon and Luminary
            have several openings, a new one each life
   See docs/content/firsts.md.
   ============================================================= */
(() => {
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });
  const price = (flaw, e) => ({ id: "pr_" + flaw, chapter: "awakened", weight: 900, once: true, days: 10, requires: { flaw: [flaw] }, ...e });
  const last = e => ({ chapter: "ascended", weight: 120, once: true, days: 30, ...e });

  const HOMECOMING = {
    sn_resolve: [
      "You come up out of the {{well}} into somebody's allotment. It's early. An old man with a watering can looks at your wrist, where a second ring is closing round the first, still smoking.\n\n\"{{A r2}},\" he says. \"My sister was one.\" He gives you a tomato. You eat it sitting on an upturned bucket, and you can taste the rain that it was made of.\n\nThree hundred and twenty years, if nothing kills you. And you don't need to be asleep any more to cross to the {{farside}}. You could just get up from this bucket, and walk there.",
      "They've left a coat for you at the edge of the {{well}}. They leave one for everybody who goes down. There's a rail of them, a long one, and the rest are never collected.\n\nA second ring has burned itself round the first. You're {{a r2}}. You'll live for three hundred and twenty years, and you can walk into the {{farside}} wide awake now, the way that other people walk into a shop.\n\nThe woman who looks after the coats crosses out a number. She's crying, and she's cross about it. \"It's just that you never get to do it,\" she says.",
    ],
    tn_resolve: [
      "You wake up in a field, and there are cows standing round you in a ring, all facing outwards, as they do when there's a storm. The storm is you.\n\nA third ring has closed round your wrist. There are seven {{r3s}} in the whole world, and nine hundred years in front of you, and another body folded up inside this one, much bigger, that you haven't dared to open.\n\nYou don't need {{crossings}} any more. One step, and you could be in your own kitchen. So could a cow, if you were holding on to it.",
      "Somebody has kept a light on. You see it from the other side of the world, and you take one step, and you're there. You don't need {{crossings}} any more.\n\nIt's the night porter at the control room, with a crossword. He looks at your wrist. He counts the rings, twice, moving his lips. \"That's the seventh,\" he says. \"In the world.\" He gets up, and he isn't sure what one does, so he gives you his chair.\n\nNine hundred years. There's something enormous asleep inside you. In a tower a long way from here, three {{r4s}} have just stopped talking.",
    ],
    fv_resolve: [
      "It's a Tuesday. A woman in the last town before the dark hangs her washing out, by lamplight, as she always has. Then she can see what colour it is.\n\nShe looks up. Everybody in the town has come out, and is looking up. Nobody there has ever had a shadow before. The children are trying to jump off theirs.\n\nIt's you. You're {{a r5}}, a small sun. A fifth ring is burning on what used to be your wrist. The {{homeside}} has got one already, so there's no going back there now. But look at that washing.",
    ],
  };

  Pack.add({
    id: "firsts",
    events: [
/* ================= THE PEOPLE YOU MET ON BLACK NOON ================= */
{
  id:"lt_percy", chapter:"awakened", weight:260, once:true, days:30, fixedTime:true,
  requires:{ flags:{ all:["rb_percy"] } },
  title:"Percy Attwater Can't Sleep",
  text:"He's rung you from a phone box. He's got the number written on his hand.\n\n\"They've been ever so kind,\" says Percy Attwater. \"They've given me a room. It's got a tap.\" You can hear traffic. \"Only it's the church. It goes every quarter of an hour. I'm under the bed at the moment. Well, I was. I'm in a phone box.\"\n\nHis mother isn't in Canal Street. There's a shop there now that sells beds.",
  choices:[
    { label:"Go round there with a ladder and a blanket.", effects:{ stats:{ tether:3, renown:-1 } },
      text:"It's two in the morning, and you're on the roof of a church with a man of fifty-eight, tying a blanket round a bell. He shows you the knot. It's a good knot.\n\nThe vicar comes out in his pyjamas. He looks up at you both for a while. \"I've wanted to do that for years,\" he says." },
    { label:"Take him to a place where there are no bells at all.", effects:{ stats:{ perception:1, tether:2 } },
      text:"There's a lighthouse. The keeper needs somebody for the nights. Percy walks round it twice, looking up.\n\n\"Does it make a noise?\" he says. It doesn't. It only goes round.\n\nHe writes to you every {{noon}}. He tells you how many ships went by, and what he has named them." },
    { label:"\"It gets easier, Percy.\"", hint:"You've got a call in four hours. You're so tired.", effects:{ stats:{ willpower:1, tether:-3 } },
      text:"\"Does it?\" he says. \"Oh, good.\" He thanks you for your time. He says it twice.\n\nWhen the next {{noon}} comes he's sitting on the steps of the town hall with a rucksack, asking the soldiers if they take volunteers. They don't. He's there again the year after." },
  ],
},
{
  id:"lt_dilys", chapter:"awakened", weight:260, once:true, days:30, fixedTime:true,
  requires:{ flags:{ all:["hv_ines"] } },
  title:"Fifty-Two Kilos",
  text:"Somebody's sitting on your front step with a school bag. It's Dilys Rook. She's got very good at sitting still.\n\n\"I've got the exam on Friday,\" she says. \"For the licence. If I pass, I'll have to go out when they ring, like you. If I don't, I can go and do hairdressing. My mum wants me to do hairdressing.\" She shows you her hands. They aren't shaking. \"I'm really good,\" she says. \"That's what's wrong.\"\n\nThe label's still on her coat. She has never managed to get the knot undone.",
  choices:[
    { label:"Teach her everything you know before Friday.", effects:{ stats:{ renown:2, willpower:1, tether:-1 } },
      text:"She passes. She's the best they've had in nine years. Her mother comes to the ceremony, and claps, and doesn't look at you.\n\nDilys Rook gets a phone, and a flat, and a number. Now there are two people you listen out for on the radio." },
    { label:"Tell her to fail it.", effects:{ stats:{ tether:3, renown:-2 } },
      text:"\"They'll know,\" she says. \"Yes,\" you say.\n\nShe gets four out of a hundred. She has to try quite hard. She cuts your hair for the rest of your life, for nothing, and she's terrible at it. Every time there's a siren in the street the scissors stop, and then they start again." },
    { label:"Have a go at the knot.", hint:"Perception. Nobody else has got it undone.",
      check:self("perception", 5),
      success:{ text:"It takes you until it's dark. She does her homework on the step. Then the string just falls off, as if it had only wanted somebody to be patient.\n\nThere's something written on the back of the label. It says NOT YET. She reads it, and puts it in her bag, next to the ruler, and goes to pass her exam.", effects:{ stats:{ perception:2, tether:2 } } },
      failure:{ text:"You break two fingernails and a fork. \"It's all right,\" says Dilys Rook. \"I sort of like it, now.\"\n\nShe passes. On her first call out she wears that coat. The other {{r1s}} read the label, and laugh, until she gets to work.", effects:{ stats:{ tether:1, renown:1 } } } },
  ],
},
/* ================= THE FIRST TIME YOUR PRICE BITES ================= */
price("sleepless", {
  title:"Ten Past Four",
  text:"It's ten past four in the morning. It was ten past three an hour ago. You've been lying here since eleven, listening to the fridge.\n\nYou've closed your eyes every night for a month and nothing happens. It just gets dark in there, and you're in it. The cut on your arm from three weeks ago hasn't closed either. The doctor lifts the plaster and frowns. \"You heal in your sleep, you know,\" she says.\n\nSo that's it. That's your {{price}}. Across the street there's one other window with a light on.",
  choices:[
    { label:"Wave at the other window.", effects:{ stats:{ tether:2 } },
      text:"After a moment a hand comes up. It's a baker. She holds up a tray, and points at the street door.\n\nYou're there every night after that, on a flour sack, in the warm. You still don't sleep. But the bread's good, and you're the first person in the city to know what kind of day it is." },
    { label:"Use the nights. Learn something.", effects:{ stats:{ perception:2, vitality:-1 } },
      text:"You learn the whole map of the drains. You learn eleven card tricks. You learn that there's a fox, and what time it goes to work.\n\nBy the end of the month your hands shake a bit when you hold a cup. You drink out of a bigger cup." },
    { label:"Lie there and fight it.", hint:"Willpower. It's only sleep. Babies can do it.",
      check:self("willpower", 5),
      success:{ text:"You get forty minutes, around dawn, on the ninth night. You dream about a door. You wake up so happy that you ring somebody up to tell them.\n\nThey'd been asleep. They're very nice about it.", effects:{ stats:{ willpower:3 } } },
      failure:{ text:"By the fifth night the wallpaper has started to have opinions.\n\nYou get up. You sit in the kitchen with the light on. You'll be sitting here for a good many years.", effects:{ stats:{ willpower:-1, perception:1 } } } },
  ],
}),
price("tether", {
  title:"It's Only Me",
  text:"You're in the middle of a job, up to your knees in somebody's cellar, when your chest goes tight. It feels as if somebody has pulled a string.\n\nYou finish badly. You run home. {home} is sitting on the stairs with a twisted ankle. \"It's only me,\" she says. \"I missed the last step. How did you know?\"\n\nYou've got the same ankle. It's swollen up like a loaf. So that's what your {{price}} is: when it hurts her, it hurts you. And as long as there's somebody at the other end of that string, you'll always know which way home is.",
  choices:[
    { label:"Tell her.", effects:{ stats:{ tether:3, willpower:-1 } },
      text:"She thinks about it for a long time. Then she pinches the back of her own hand, hard, and watches you jump.\n\n\"Right,\" says {home}. She buys shoes with a proper sole. She stops riding her bicycle. She never once says that it's because of you." },
    { label:"Don't tell her. She'd only start being careful.", effects:{ stats:{ cunning:2, willpower:1 } },
      text:"\"Lucky guess,\" you say. You put both of her feet up on a cushion, and sit down opposite, and wait until she's looking the other way to rub your own.\n\nShe burns her thumb on the oven on Sundays. You get used to Sundays." },
    { label:"Try to cut the string.", hint:"Willpower. You could go away, and not write.",
      check:self("willpower", 6),
      success:{ text:"You manage it for a month, two hundred miles away. It gets thin. You can hardly feel it. You could, you think. You really could.\n\nYou come home on the thirty-first day with a stupid present. She's got a cold. So have you.", effects:{ stats:{ willpower:3, tether:1 } } },
      failure:{ text:"You get as far as the station. She's at home, peeling potatoes, and thinking about you, and it's like having a hand on the back of your coat.\n\nYou help her with the potatoes.", effects:{ stats:{ tether:3 } } } },
  ],
}),
price("hunger", {
  title:"Third Breakfast",
  text:"You've had two breakfasts. You eat a third, standing up at the fridge. You eat the butter. It isn't that kind of hungry.\n\nIt's lower down, where the {{core}} is. It growls. The cat from next door hears it, and leaves by the window. It's been three days since you killed anything, and it has started, very gently, to chew on you.\n\nThat's what your {{price}} is, then. It wants feeding. The radio on the table clicks, and says that there's something small in the canal, nothing urgent, whenever anybody's free. You've got your coat on already.",
  choices:[
    { label:"Go now. Run.", effects:{ stats:{ essence:2, vitality:-1, renown:1 }, kill:{ rank:1, size:1 } },
      text:"It's the size of a dog. It never had a chance. When it's over, everything goes warm and quiet inside you, and you sit on the towpath, and the light on the water's so beautiful that you could cry.\n\nA man with a fishing rod is staring at you. You've got a bit on your chin." },
    { label:"Make it wait until you've had a wash.", hint:"Willpower. You're in charge here.",
      check:self("willpower", 5),
      success:{ text:"You wash your hair. You clean the bath. It howls. You iron a shirt.\n\nThen you go, walking, with your hands in your pockets. It sulks for the whole way there. You've got a feeling that you'll be having this argument for the rest of your life, and that you've just won the first one.", effects:{ stats:{ willpower:3 }, kill:{ rank:1, size:1 } } },
      failure:{ text:"You get as far as the towel. Then you're in the street, with wet hair, running, and you've got no memory of the stairs.\n\nYou kill it so thoroughly that they have to ask you what it was.", effects:{ stats:{ essence:2, willpower:-2 }, kill:{ rank:1, size:1 } } } },
    { label:"Ring somebody, and ask them to sit on you.", effects:{ stats:{ tether:2, essence:-1 } },
      text:"{home} sits on you. She brings a magazine. It lasts for two hours, and you say some things that you don't mean, and she turns the pages.\n\n\"Better?\" she says at last. It isn't, but it's shut up. She's left you a sandwich. You eat it, and the plate." },
  ],
}),
price("debt", {
  title:"A Collection",
  text:"There's a man at your door in a brown coat, with a book. He shows you the page. It's your name. It's your {{trial}}, with the date. Next to it there's a list of what you took out of there: one life, one {{gift}}. There's a column for what you paid. It's empty.\n\n\"No hurry,\" he says. \"We just come round.\" He looks over your shoulder at your flat, as though he was measuring it for curtains.\n\nThat's what your {{price}} is. Something's going to be collected, every so often, until it's settled. He licks his pencil. \"Shall we make a start?\"",
  choices:[
    { label:"Let him take it out of your good name.", effects:{ stats:{ renown:-3, willpower:1, tether:1 } },
      text:"He writes something down. The next day the newsagent can't quite place you. Somebody else gets the credit for the mill.\n\nIt's oddly restful. You find out who still says hello." },
    { label:"Let him take it in blood.", effects:{ stats:{ vitality:-3, renown:2 } },
      text:"He's got a little glass for it. He's very neat. He gives you a biscuit afterwards.\n\n\"You'd be surprised how many people argue,\" he says. You lie down on the floor for a bit. He lets himself out." },
    { label:"Ask to see the small print.", hint:"Cunning. There's always small print.",
      check:self("cunning", 5),
      success:{ text:"You read it to him out loud, all nine pages. There's a mistake on page six. He goes quite pink. He's been doing this for four hundred years.\n\nHe'll be back. But he takes a hat off to you, one that he hasn't got on, and this time he leaves without anything.", effects:{ stats:{ cunning:3, willpower:1 } } },
      failure:{ text:"The small print's about you. It's all about you. It's got the time you stole a pear.\n\nYou give the book back to him. He takes the pear into account.", effects:{ stats:{ renown:-3, cunning:1 } } } },
  ],
}),
price("silence", {
  title:"No Reply",
  text:"You used your {{gift}} this morning, on something small, and it was perfect. It's the afternoon now. There's something large on the stairs. You reach for your {{gift}} again.\n\nNothing's there. It's like putting your foot down for a step that isn't. You stand with your hand out. The thing on the stairs waits politely to see what's going to happen. So do you.\n\nThat's your {{price}}, then. When it has spoken, it needs a while before it'll speak again. You're holding a mop.",
  choices:[
    { label:"Well, you're holding a mop.", hint:"Vitality.",
      check:self("vitality", 5),
      success:{ text:"It turns out that you can do a lot with a mop. You do it for thirteen flights.\n\nYour {{gift}} comes back at about teatime, bright and fresh, wanting to know what it has missed. You tell it, at some length.", effects:{ stats:{ vitality:2, renown:2 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"The mop doesn't last. A lady on the third floor opens her door, drags you in by the collar, and shuts it again. You sit behind her sofa with her and a budgie.\n\nAt teatime your {{gift}} wakes up, and you go out and finish it. She's given you a cardigan.", effects:{ stats:{ vitality:-3, tether:1 }, kill:{ rank:1, size:1 } } } },
    { label:"Keep your hand out, and look bored.", effects:{ stats:{ cunning:2, willpower:1 } },
      text:"You yawn. You look at your nails. The thing on the stairs begins to have doubts. It goes down one step, to think.\n\nIt thinks all the way to the street. It's a lesson for you, really. Nobody ever knows when the gun's empty, if you don't look at it." },
    { label:"Shout at your {{gift}}, out loud, on the stairs.", effects:{ stats:{ willpower:-1, essence:2, vitality:-1 } },
      text:"You call it several things. A door opens, and shuts again. Somewhere behind your ribs something stirs, and grumbles, and gives you about a quarter of what you'd asked for.\n\nIt's enough, just. It doesn't speak to you for the rest of the week." },
  ],
}),
price("mark", {
  title:"What Do You Smell Of",
  text:"There's one behind the bins when you take the rubbish out. There's one on the bus. There's one in the changing room at the swimming baths, in a cubicle, with its feet together.\n\nYou move to the other side of the city, and they're there the next day. They're there before your furniture is.\n\nAn old {{r1}} called Dilys leans over and sniffs you, like a wine. \"Oh, you poor lamb,\" she says. \"You smell of dinner.\" So that's your {{price}}. They'll always be able to find you. You suppose that it does save on petrol.",
  choices:[
    { label:"Ask Dilys what she'd do.", effects:{ stats:{ cunning:2, tether:1 } },
      text:"\"Live next to a fish market,\" says Dilys. \"And never be downwind of somebody you like.\"\n\nYou take a flat over the fish. On your first night there something comes up the stairs, stops, sniffs, and goes away again, confused. It smells like home, after a while. That's the worst of it." },
    { label:"Sit on a chair in the middle of a car park, and wait.", hint:"Vitality. You might as well choose the place.",
      check:self("vitality", 5),
      success:{ text:"You take a flask and a book. They come one after the other, all night long, like people at a post office. By morning you're on chapter nine.\n\nNobody in the district has a bad dream for a month. The council gives you your own parking space.", effects:{ stats:{ vitality:1, renown:3 }, kill:{ rank:1, size:3 } } },
      failure:{ text:"You'd thought four, or five. You lose count. You finish on top of a ticket machine with half a chair.\n\nYou don't take a book the next time.", effects:{ stats:{ vitality:-4, renown:2 }, kill:{ rank:1, size:2 } } } },
    { label:"Stay away from people.", effects:{ stats:{ willpower:2, perception:1, tether:-2 } },
      text:"You take the last seat on the last bus. You learn to eat at three in the afternoon, when restaurants are empty. You stand at the edges of parties, near the window, facing out.\n\nYou see a lot, from there. Somebody waves at you once, and you nearly wave back." },
  ],
}),
price("witness", {
  title:"The Crossing By The School",
  text:"It isn't even a {{rift}}. It's a lorry. You see it, and you see the man on the crossing with his headphones on, and everybody else turns their head away at the last moment, as people do.\n\nYou can't. You try. Your eyes won't close, and your neck won't turn, and everything goes very slow and very clear. You can see the pattern on his scarf.\n\nThat's what your {{price}} is. When somebody's about to die you'll have to see it, every time, all the way to the end. Unless you get there first. You've got about a second and a half.",
  choices:[
    { label:"Run.", hint:"Vitality.",
      check:self("vitality", 5),
      success:{ text:"You hit him in the ribs with your shoulder, and the two of you go through a hedge. His headphones are still playing. It's something with a flute.\n\n\"What the hell,\" he says. Behind him the lorry's still going. You can shut your eyes. It's lovely. You lie there in the hedge and do it four or five times.", effects:{ stats:{ willpower:2, tether:1, vitality:-1 } } },
      failure:{ text:"You don't get there. You're near enough to see that the scarf was home-made.\n\nYou tell his mother, later, when she asks. She's the only one who ever wants to know. You can tell her every single thing.", effects:{ stats:{ willpower:-2, perception:2 } } } },
    { label:"Shout.", effects:{ stats:{ perception:1, tether:1 } },
      text:"You've got no idea what you shout. It comes out as a sort of bark. He turns round to see who's barking, and he takes one step back to get a better look, and the lorry takes his bag.\n\nHe's furious. There was a cake in it. You go and buy him another one, and your hands don't stop shaking until the candles." },
    { label:"Watch. He ought to have somebody.", effects:{ stats:{ willpower:3, tether:-2 } },
      text:"You look straight at him the whole time. At the very end he looks up, and he looks straight at you.\n\nYou think that it helped. You decide that it helped. You go to the funeral, and stand at the back, and somebody asks how you knew him." },
  ],
}),
price("echoing", {
  title:"The Same Corner",
  text:"You wake up standing in the street in your pyjamas. It's the corner of Tanner Street, where that thing got you in the leg last week. There's still a mark on the kerb.\n\nThe next night it's the canal. The night after that it's the baths. Your feet know the way. It's as if every place where you've bled had kept a bit of the thread, and was winding it in.\n\nThat's what your {{price}} is. There's a milkman looking at you. He's seen you here on Tuesday. \"Same again?\" he says.",
  choices:[
    { label:"Take a pint. Sit on the kerb and find out what it wants.", hint:"Perception.",
      check:self("perception", 5),
      success:{ text:"It doesn't want anything. It's only showing you. You see it again, the whole fight, slowly: you'd dropped your left shoulder. You'd dropped it at the canal, too.\n\nYou say thank you to a kerb. You keep your shoulder up after that. The milkman says that he can recommend the yogurt.", effects:{ stats:{ perception:3 } } },
      failure:{ text:"You see it all again. That's all. It hurts just as much.\n\nThe milkman walks you home. He's called Ivo. He's got a round to finish, but he says the milk isn't going anywhere.", effects:{ stats:{ vitality:-1, tether:2 } } } },
    { label:"Tie yourself to the bed.", effects:{ stats:{ willpower:2, vitality:-1 } },
      text:"You wake up on Tanner Street with a bed.\n\nYou've dragged it down four floors. You've got no idea how you did the corners. You're rather impressed. The milkman helps you back up with it, and he doesn't ask." },
    { label:"Try never to bleed in the same place twice.", effects:{ stats:{ cunning:2, vitality:1, renown:-1 } },
      text:"You draw it on a map, in red. There's a good deal of red already. You start to go in by back doors and over roofs, by any way that you haven't gone before.\n\nIt makes you quick, and it makes you strange. People say that you can't be followed. You could be, easily. They'd only have to wait at the corner of Tanner Street." },
  ],
}),
price("unasked", {
  title:"Do You Need A Hand",
  text:"You're carrying a wardrobe up the stairs on your own, and you've got stuck at the turn. {home} looks out of the door on the second floor. \"Do you need a hand?\" she says.\n\nYou do. You open your mouth to say so. Nothing comes. It isn't pride. The words are there, and there's a wall in front of them. You try \"please\". You try just nodding. Your neck won't do it.\n\nThat's your {{price}}, then. You can't ask. The wardrobe slips down by one step. She's still looking at you.",
  choices:[
    { label:"Point at the wardrobe with your eyebrows.", effects:{ stats:{ cunning:1, tether:3 } },
      text:"She watches your face for quite a long time. Then she comes out and takes the other end without a word.\n\nYou get very good with eyebrows, the two of you. In the end there's one for the wardrobe, and one for tea, and one, that you've only ever had to use twice, for stay." },
    { label:"Do it alone, then.", hint:"Vitality.",
      check:self("vitality", 5),
      success:{ text:"You find a way of holding it. You wouldn't have found it if there'd been anybody at the other end.\n\nYou'll find a lot of ways, over the years. At the top you sit down in the wardrobe for a while, with the door closed, and get your breath back.", effects:{ stats:{ vitality:3, tether:-1 } } },
      failure:{ text:"It goes all the way down. It takes the banister with it, and a pram, which was empty, and your left foot.\n\n\"You only had to SAY,\" says everybody, from every floor.", effects:{ stats:{ vitality:-3, willpower:1 } } } },
    { label:"Write it down.", effects:{ stats:{ perception:1, willpower:1 } },
      text:"You put the wardrobe on your knee, and find a pencil. Your hand writes: NICE WEATHER. You try again. It writes: HOW'S YOUR SISTER.\n\nShe hasn't got a sister. She keeps the piece of paper, though. She looks at it for a while, and then she looks at you, and she rolls up her sleeves." },
  ],
}),
price("ledgered", {
  title:"Two Pounds Forty",
  text:"Somebody buys you a coffee. It's {clerk}, from the night desk. It's two pounds forty.\n\nBy the evening you can't think about anything else. Two pounds forty. It's written on the inside of your head, in red, and beneath it there's everything: who held a door for you, and who didn't, and a boy called Marcus who took your ruler when you were seven. There are two columns. They've got to come out even.\n\nThat's your {{price}}. It doesn't ever stop adding up. It even counts how you win: do a thing the same way twice, and it frowns.",
  choices:[
    { label:"Go back now, in the rain, and buy him a coffee.", effects:{ stats:{ tether:2, willpower:1 } },
      text:"It's one in the morning. You give it to him at the desk, soaking wet. \"It's two pounds fifty here,\" says {clerk}.\n\nYou both look at it. So he owes you ten pence. You can feel it, like a stone in your shoe. He takes one look at your face and finds a coin." },
    { label:"Use it. Find out who in this city owes what to whom.", hint:"Cunning.",
      check:self("cunning", 5),
      success:{ text:"It's all there, if you look at it the right way. The baker owes the glazier. The glazier owes the judge. The judge owes a woman in the harbour more than he can ever pay.\n\nYou move three small debts round one afternoon, and by the evening an old quarrel's over. Nobody knows how. You put it in the column on the left.", effects:{ stats:{ cunning:3, renown:1 } } },
      failure:{ text:"You ask one question too many, about eleven pounds. It turns out there's a reason why nobody had mentioned the eleven pounds.\n\nYou have to leave by the kitchen. You leave a tip. You had to.", effects:{ stats:{ cunning:1, vitality:-2 } } } },
    { label:"Cross out the whole page.", hint:"Even Marcus.", effects:{ stats:{ willpower:3, essence:-1 } },
      text:"You sit at the table with your eyes shut and draw a line through each of them. It takes until morning. The ruler's the hardest.\n\nFor an hour there's nothing in there but clean paper. Then the postman wishes you good morning, first, before you can." },
  ],
}),
price("forewarned", {
  title:"You've Been Here Before",
  text:"You're brushing your teeth when you see it. There's a stone floor, and a red door. There's your own hand, with a ring that you don't own. You're lying down. You're not very old.\n\nThen it's just the mirror, and you, with foam on your chin.\n\nIt comes back on Thursday, on the bus. It comes back every time that something might really kill you, like a finger tapping a glass. So that's your {{price}}: you know how close it is. You always know exactly how close. The flat you're looking at this afternoon has got a red door.",
  choices:[
    { label:"Take the flat. Paint the door green.", effects:{ stats:{ willpower:3 } },
      text:"It takes four coats. You can still see a little red, at the edge, if you know where to look.\n\nYou live there for years. You don't wear rings. Every time you come home you touch the door and say \"Not today.\" The neighbours think that it's religious." },
    { label:"Go looking for the right red door, and see it first.", hint:"Perception. There can't be that many.",
      check:self("perception", 5),
      success:{ text:"You find it in the ninth month. It's at the end of a passage under the old mint. The floor's right. You stand there in your coat, alive, and look at the place where you'll be lying.\n\nIt's a good clean floor. You sit down on it and eat your lunch. It's never quite so loud, after that.", effects:{ stats:{ perception:3, willpower:1 } } },
      failure:{ text:"There are four hundred and six red doors in the city. You see the insides of most of them. You're offered a great deal of tea.\n\nNone of them's the one. You ought to be glad.", effects:{ stats:{ tether:2, willpower:-1 } } } },
    { label:"Tell someone what you saw.", effects:{ stats:{ tether:2, perception:1 } },
      text:"{home} listens to all of it with her chin on her hand. \"What were you wearing?\" she says.\n\nYou think. A blue coat. \"Well, then,\" says {home}, and she goes and gets every blue thing that you own, and she puts it in a bag, and takes it to the charity shop." },
  ],
}),
price("unhoused", {
  title:"The Wallpaper",
  text:"The first night's fine. On the second the pillow's too warm. On the third you wake up and the wallpaper's coming off in long strips, by itself, very slowly, all of them leaning towards the bed.\n\nThe landlady is reasonable about it. \"It's always the third night with your sort,\" she says. \"I had a gentleman in the war who took the chimney off.\" She gives you your deposit back.\n\nThat's your {{price}}. You can't stop anywhere. If you keep moving you'll be all right. She has packed you some sandwiches already.",
  choices:[
    { label:"Buy a van.", effects:{ stats:{ vitality:2, cunning:1 } },
      text:"It's got a bed in it, and a ring to cook on, and somebody's old curtains. You park in a different street every night. You learn where all the good breakfasts are.\n\nThe paint comes off it, a bit, on the third day, if you forget. You give it a pat and drive round the block." },
    { label:"Go round your friends, one night each.", effects:{ stats:{ tether:3, renown:1, willpower:-1 } },
      text:"You've got a toothbrush in nine houses. You know who snores. There's a rota on somebody's fridge, with your name going down it like a stair.\n\nThey complain about it a good deal. One week you go to a hotel, to give them all a rest, and four of them ring up to ask what they've done." },
    { label:"Stay for a fourth night. See what happens.", hint:"Willpower.",
      check:self("willpower", 6),
      success:{ text:"The bed walks. The taps run. The window opens and shuts like a mouth. You lie in the middle of it with your arms folded, and say, \"No.\"\n\nAt dawn it all sits down again. You've had one night more than you were allowed. The landlady charges you for the ceiling.", effects:{ stats:{ willpower:3, vitality:-1 } } },
      failure:{ text:"You wake up in the garden. So does the bed. The house has got its back to you.\n\nYou've bruises all the way down one side. \"I did say,\" says the landlady from an upstairs window. It's on the wrong side of the building now.", effects:{ stats:{ vitality:-3, perception:1 } } } },
  ],
}),
price("first", {
  title:"Sorry About Your Window",
  text:"There's a bang, and you're through a shop window with a bus driver under your arm, and you've got a bread roll in your mouth.\n\nIt was a car backfiring. You'd been in the queue. You don't remember deciding anything. Your legs had done it, and then your shoulder, and the rest of you had turned up afterwards to see what was going on.\n\n\"I was only getting a sandwich,\" says the bus driver. That's your {{price}}, then. You'll always have moved already. The first thing that you do will be quick. Anything you stop to think about will be too late.",
  choices:[
    { label:"Pay for the window, and buy him the sandwich.", effects:{ stats:{ tether:2, renown:1 } },
      text:"He's called Clement. He drives the number nine. He tells everybody about it. For weeks they shout \"BANG!\" at you, out of the window of the bus, to see what you'll do.\n\nThe third time, there really is something behind you. You take its head off with a road sign. Clement stops shouting it after that. He just toots." },
    { label:"Practise being slow.", hint:"Willpower. Someone throws a ball. Don't catch it.",
      check:self("willpower", 6),
      success:{ text:"It takes the whole winter, and a very patient child. Then one day the ball comes, and you watch it, and you see the stitching, and it bounces off your forehead.\n\nThe two of you jump up and down in the snow, screaming.", effects:{ stats:{ willpower:3, perception:1 } } },
      failure:{ text:"You catch the ball. You catch every ball. You catch a pigeon.\n\n\"You're not even TRYING,\" says the child.", effects:{ stats:{ vitality:2, willpower:-1 } } } },
    { label:"Sharpen it. If your body's going first, it had better know the way.", effects:{ stats:{ vitality:3, tether:-1 } },
      text:"You drill one cut, ten thousand times, until it's what your arm does instead of flinching.\n\nIt works. It works in the fog, and in your sleep. It nearly works on the milkman. You move somewhere without a milkman." },
  ],
}),
price("unspent", {
  title:"It's Holding Something Back",
  text:"You lift a car off a dog. It ought to be easy. It's a small car. You can feel your {{gift}} down there, warm and enormous, and it gives you some, and then it stops, like somebody counting out coins from a very fat purse.\n\nYou ask it for more. It doesn't say no. It just looks at you.\n\nThat's your {{price}}. There's always a part that it's keeping back, and it won't tell you what for. The dog's out. You're standing there with a car, and it's beginning to slip.",
  choices:[
    { label:"Drop the car on your own foot.", hint:"You've got a theory.", effects:{ stats:{ vitality:-3, essence:2, perception:1 } },
      text:"It hurts exactly as much as you'd think. And then the purse opens, all of it, all at once, and the car goes over the roof of the chemist's.\n\nSo that's what it's for. It's for when there's nothing else left. You limp home. You're not sure whether to be frightened of it, or rather touched." },
    { label:"Ask it nicely.", hint:"Willpower. It isn't a tap.",
      check:self("willpower", 5),
      success:{ text:"You explain about the car. You explain about your back. You feel it think it over, and it comes up underneath your hands, just enough, not one bit more, and the car goes down as softly as a cat.\n\n\"Thank you,\" you say. There's an odd small silence. You don't think that anybody had ever said that to it.", effects:{ stats:{ willpower:2, essence:2 } } },
      failure:{ text:"\"Please,\" you say, with a car on your hands. It lets you say it six times.\n\nThen the owner comes out, and takes the other end. He's got no {{gift}} at all. He's got a bad temper and a good pair of gloves.", effects:{ stats:{ tether:1, vitality:-1 } } } },
    { label:"Learn to live on what it gives you.", effects:{ stats:{ cunning:2, vitality:1 } },
      text:"You learn about levers. You learn about angles, and wedges, and asking people to move back a little. You do with a plank what others do with a miracle.\n\nIt watches, from down there. Sometimes you think that it's impressed." },
  ],
}),

/* ====================== THE LAST TIME YOU SEE THEM ====================== */
last({
  id:"lt_nadia", requires:{ flags:{ all:["th_nadia", "past_60"] } },
  title:"The Machine's Still Broken",
  text:"Nadia Kovar's as old as you are, and you look thirty. She thinks that it's the funniest thing that ever happened.\n\nShe's in a home by the river. She's got one leg, and a window. You go on Sundays and take her washing away, because she says that the machine there's broken. It isn't. You've seen it. It's got her name on a piece of tape: DO NOT FIX.\n\nThis Sunday the bag's very light. There's only a pair of socks in it. They match.",
  choices:[
    { label:"\"You've been paying somebody to wash these.\"", effects:{ stats:{ tether:4 } },
      text:"\"For YEARS,\" says Nadia. She laughs until the nurse comes in.\n\nYou sit with your feet up on her bed. She tells you about the queue in the laundrette, all those people, who had what in which machine. She remembers every single one. She goes in the small hours of Tuesday, and the nurse says that she was in the middle of a list." },
    { label:"Get the cards out. Cheat.", hint:"Cunning. She taught you every trick you know.",
      check:self("cunning", 5),
      success:{ text:"You win the last hand. She turns your wrist over, and there's an ace in the cuff, and she looks at it, and she looks at you, so proudly that you have to go and see to the curtain.\n\nThey find the other three aces when they change the bed.", effects:{ stats:{ cunning:3, tether:3 } } },
      failure:{ text:"\"Your sleeve,\" says Nadia, with her eyes shut.\n\nYou put it back. You play it straight, then, all afternoon. It's a rotten game if nobody's cheating. Neither of you says so.", effects:{ stats:{ tether:4 } } } },
    { label:"Offer to take her with you. There are people who could give her another fifty years.", effects:{ stats:{ willpower:2, tether:2, renown:-1 } },
      text:"She looks at the river. \"With both legs?\" she says.\n\n\"With both legs.\"\n\nShe does think about it. You can see her do it. \"No,\" says Nadia Kovar. \"I've got to tell Tomasz how the washing came out.\" You didn't know that there'd been a Tomasz. You know all about him by the time it's dark." },
  ],
}),
last({
  id:"lt_ennis", requires:{ flags:{ all:["th_ennis", "past_60"] } },
  title:"Ennis Hands In The Keys",
  text:"Ennis has driven the ambulance for forty-one years. He's got a bad back and a good pension. The moustache went grey, and then it came off, and then he grew it again because his wife said that it was like being married to an egg.\n\nIt's his last night. You've asked for him specially. There's nothing on the radio. You sit in the front with the engine running, two old colleagues, except that only one of you looks it.\n\n\"I've got a confession,\" says Ennis. \"I've never been brave. Not once. I only ever drove.\"",
  choices:[
    { label:"Tell him how many people he drove.", hint:"Perception. You've kept count. Of course you have.",
      check:self("perception", 4),
      success:{ text:"Nine thousand, two hundred and four. You tell him about the twins, and the bishop. You tell him about the night when the bridge went and he'd reversed for two miles.\n\nHe drives round the block again while he thinks about it. And again. The toast's gone cold. \"Two hundred and FIVE,\" he says at last. \"You're forgetting the goat.\"", effects:{ stats:{ perception:2, tether:4 } } },
      failure:{ text:"You say about eight thousand. He's quiet. \"It'll be on a form somewhere,\" says Ennis.\n\nYou look it up, the week after. It's a thousand more than that. You go round to tell him, and there's a wreath on the door. You tell his wife. She writes it down on the back of her hand.", effects:{ stats:{ tether:2, willpower:-1 } } } },
    { label:"Ask him to drive you down to the sea.", effects:{ stats:{ tether:4, willpower:1 } },
      text:"You put the siren on. You've never been allowed to. People pull over. You get there as it's getting light, and park with the front wheels in the water, and he hands you a slice of toast in foil.\n\nHe has nine good years after that. Your name's in his book, under Next Of Kin, and under that he's written: *will be late.*" },
    { label:"\"So don't stop.\"", effects:{ stats:{ cunning:1, renown:1, tether:1 } },
      text:"\"My back,\" says Ennis. But he looks at the wheel.\n\nHe teaches, in the end. There's a yard with cones. Every driver in the city hums when they reverse, and they don't know why, and they all say the same thing as they open the door: one monster, something broken, nothing brave." },
  ],
}),
last({
  id:"lt_home", requires:{ flags:{ none:["qy_home_gone", "under_40"] } }, weight:80,
  title:"She's Labelled Everything",
  text:"{HomeRole} is moving into two rooms. {home} has been through the whole flat with a roll of labels. The clock has got a cousin's name on it. The good pan has got the woman's downstairs. The bent spoon says RUBBISH, and then that's crossed out.\n\nYou walk round it with your hands in your pockets. You haven't got any older for a while now, and she has. She's stopped mentioning it.\n\nYour name isn't on anything. You've looked. She's watching you look.",
  choices:[
    { label:"Ask her.", effects:{ stats:{ tether:4 } },
      text:"\"Well, you'll have it all for such a long time,\" says {home}. \"I didn't want to give you something that would break.\"\n\nShe's put some thought into it, you can see that. She takes your face between her hands and gives you the recipe for the soup. She makes you say it back, twice. You've still got it. It's still the only thing you own that hasn't worn out." },
    { label:"Take the spoon.", effects:{ stats:{ tether:3, cunning:1 } },
      text:"\"It's bent,\" says {home}. You know it's bent. You bent it. You were four, and you were digging for Australia.\n\nShe puts a new label on it, and does the writing very carefully. It's her last Christmas but two. In a few hundred years somebody'll ask you what it's for, and you won't let them wash it." },
    { label:"Stay the night, and fix everything that squeaks.", hint:"Willpower. There are nine doors. She'll want to talk.",
      check:self("willpower", 4),
      success:{ text:"She sits on an upside-down box and passes you the oil. She talks. You find out who your father was, and that he couldn't whistle.\n\nBy the morning there isn't a sound in the whole place. She opens and shuts the kitchen door a few times. \"Oh,\" says {home}. \"I don't think I like it.\" You put one squeak back.", effects:{ stats:{ willpower:3, tether:4 } } },
      failure:{ text:"The radio goes at ten. You've done four doors. \"Go on,\" she says. She always says it.\n\nYou're away for nine weeks. By then somebody else has got the flat. You stand on the landing and listen to them go from room to room, and every one of the other five doors squeaks.", effects:{ stats:{ tether:-1, renown:2, willpower:-1 } } } },
  ],
}),
    ],

    patch() {
      const get = id => EVENTS.find(e => e.id === id);
      /* A new homecoming each life (freshTexts, js/modules/pacing.js). */
      for (const [id, list] of Object.entries(HOMECOMING)) { const e = get(id); if (e) (e.variants ??= []).push(...list); }

      const war = get("st_war");
      if (war) Object.assign(war, {
        text: "There's a man on your doorstep with a white flag made out of a pillowcase. His name's Quartermaster Bellamy Rudge. He used to feed one army, and then he was captured, and now he feeds the other one.\n\n\"It's about a wall,\" he says. \"It's between two {{r4s}}. She says that it's hers and he says that it's his. I've got a hundred thousand {{r1s}} out there on the bones of a dead sun, and they've been at it for six years, and it's the same soup on both sides. I make it.\"\n\nHe's got two letters for you, one from each of them. They both say: *Fight for me.* He's got a third one. It's only a list of names. \"That's just this week's,\" says Bellamy Rudge.",
        choices: [
          { label:"Read the list, and go and finish it. Pick whichever side is nearer.", hint:"Willpower. There'll be another {{r3}} on the other side, and you'll know them.",
            check:{ stat:"willpower", dc:5, dcSelf:true, fatal:2, fatalKind:"war",
              fatalText:"You meet her on the ribs of a dead sun. You'd once shared a table, and a plate of biscuits. Only one of you walks away.",
              fatalCause:"Killed by another {{r3}} at {{deadsun}}, in somebody else's war." },
            success:{ text:"It's over by the evening. It's Sabine Orrell that you have to fight, the one who'd always passed you the biscuits. You leave her alive, sitting against a rib with her hand pressed to her side, swearing at you.\n\nBellamy Rudge serves the soup at one long table. They don't know where to sit, at first. They'd thought that the others would be bigger.", effects:{ stats:{ renown:12, vitality:-6 }, kill:{ rank:3, cores:1, size:6 }, flags:{ add:["war_saint"] } } },
            failure:{ text:"You hold a bridge made of somebody's finger bone for eight weeks. It ends because both sides run out of boots.\n\nIt takes you most of a century to heal. Part of your {{gift}} never comes back. The wall's still there. Neither of them has ever been to look at it.", effects:{ stats:{ vitality:-9, essence:-4, renown:5 }, years:78 } } },
          { label:"\"What happens if you stop making the soup?\"", hint:"Cunning. He's never thought about it. He's thinking about it now.",
            check:{ stat:"cunning", dc:5, dcSelf:true, fatal:3, fatalKind:"murdered",
              fatalText:"The two {{r4s}} agree about something for the first time in six years.",
              fatalCause:"Killed by both sides at once, for trying to stop a war with soup." },
            success:{ text:"On the Monday there isn't any lunch, on either side, for a hundred thousand people. By Wednesday they've started to walk home, in groups, sharing what they've got. The two {{r4s}} are left standing there, a mile apart, with a wall.\n\nThey never forgive you. Bellamy Rudge opens a café.", effects:{ stats:{ cunning:6, renown:-4, tether:2 }, flags:{ add:["neutral"] } } },
            failure:{ text:"He tries it. On the Monday there isn't any lunch, and by the evening both sides have worked out who's been talking to him.\n\nThey come for Bellamy Rudge with a rope. You're standing in front of him. You get him out, in a potato sack, on your back, and it takes three days, and they're throwing things the whole way. He opens a café a long way from there. You can't lift your left arm above the shoulder any more. The war goes on until they run out of boots.", effects:{ stats:{ renown:-8, vitality:-7, tether:2 }, flags:{ add:["neutral"] } } } },
          { label:"Send him away. It isn't your war.", effects:{ stats:{ willpower:1, tether:-2, renown:-3 }, flags:{ add:["neutral"] } },
            text:"\"No,\" says Bellamy Rudge. \"It isn't mine, either.\" He leaves you the list, in case you change your mind.\n\nHe sends you one a week, after that. He never adds a note. In the ninth year one comes in somebody else's writing, and his name's on it, near the bottom, under R." },
        ],
      });

      const cost = (id, label, effects, text) => { const c = get(id)?.choices.find(x => x.label === label); if (c) { c.effects = effects; if (text) c.text = text; } };
      /* Kindness is not always free. */
      cost("ch_border", "Buy a ticket.", { stats: { perception: 3, renown: -2 } },
        "You stand there for an afternoon, eating a sandwich, a bit too close. You learn a great deal. It likes cheese. It's left-handed. It's afraid of the old lady with the spade.\n\nYou give her your number. A week later it takes a man from Upper Fenn, sleeve first, and people ask what you were doing there, with a ticket. She rings you after a year. \"I've done it,\" she says. \"It came over on to our side.\"");
      cost("yb_wall", "Hold the ladder.", { stats: { tether: 5, perception: 2, essence: 3, renown: -6 }, org: { grow: -1 }, flags: { add: ["yb_mason"] } },
        "It finishes the row. It shows you, with four of the hands, how to put the edge of the trowel in. It's been cold out there, you gather, and it's seen the lamps. It thought that if the wall was good enough, somebody might ask who'd built it.\n\nSomebody sees you. By the evening it's all over the city: there's a thing on the wall, and you were holding its ladder. Three hundred families pack up and go. You ask who built it, anyway. It takes off a hat that it hasn't got.");
      /* The same choice, and what it cost, said at the end of it. */
      const toll = (id, label, stats, more) => { const c = get(id)?.choices.find(x => x.label === label); if (!c) return;
        c.effects = { ...c.effects, stats: { ...c.effects?.stats, ...stats } }; c.text += more; };
      toll("cq_found_you", "Let him in. He can have the bed.", { vitality:-3 }, "\n\nYou'd had one year of peace. You'd thought that it might be two.");
      toll("cq_quiet_friends", "Give them my notes, and take a copy of theirs.", { renown:-4 }, "\n\nOne of the six talks. It isn't Father Dunmore. By the autumn there's a page of your notes on the desk of somebody who smiles at you.");
      toll("yb_asleep", "Ask him what you've missed.", { tether:-3 }, "\n\nYou ask after everybody you knew, one at a time. He's very sorry. He's got a list, on the back of the box.");
      toll("yb_thursday", "Let the son win it for him.", { cunning:-1, renown:-2 }, "\n\nThere was {{a rift}} on the first of those Thursdays, two streets off, and you'd had your phone in your coat. Nobody at the hospital knows that. You do.");
      toll("sh_taxi", "Tell him to buy it a dog bed, and get out.", { renown:-2 }, "\n\nThen there's a week when you don't see it. It ate a parking warden. He's all right. He'd only written half of the ticket.");
      toll("qy_dinner", "Tell her all of it, including the part with the teeth.", { willpower:-1 }, "\n\nYou sleep very well. She doesn't. There's a light on in her kitchen every night that winter, and it's you who put it there.");
      toll("qm_lift", "Sit down on the floor like everybody else.", { renown:-3 }, "\n\nThere was somebody waiting for you on the roof. They'd rung nine times. You find out about it in the lobby.");
      toll("qs_rhyme", "Ask them where they learned it.", { vitality:-2 }, "\n\nYou've been away for three weeks. Two calls had come. The girl who took them for you was nineteen, and she's got a limp now, and she'd like to know how the song goes.");
      toll("so_teacher", "Ask her why she wears gloves.", { essence:-2 }, "");
      toll("sh_odds", "Ask who the favourite is.", { renown:-1 }, "\n\nIt's somebody else at evens now. There's always somebody at evens. You were so pleased about Hobb that you hadn't looked.");
      cost("sh_chairs", "Pour the empty chair a drink.", { stats: { willpower: 3, renown: 2, vitality: -2 } });
      cost("sh_bridge", "Ask what it would miss.", { stats: { cunning: 2, tether: 2, vitality: -2 } });
    },
  });
})();
