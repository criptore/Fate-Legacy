/* =============================================================
   GIFT LINES
   A Gift or a Price used to show up in the scenes as "+1 here". Each
   one now has something that only its holder can do, written into a
   Warden scene, and that scene comes up more often for them.
   Later ones live next to their own scenes (far-years.js).
   See docs/content/gift-lines.md.
   ============================================================= */
(() => {
  const gift = (id, label, hint, effects, text) => ({ label, hint, requires: { aspect: [id] }, effects, text });
  const price = (id, label, hint, effects, text) => ({ label, hint, requires: { flaw: [id] }, effects, text });

  const LINES = {
    /* ------------------------- Gifts ------------------------- */
    cl_mine: gift("shadow", "Step into the dark on the ledge, and out of the dark at the top.", "It's a mine. It's all one shadow. You've never taken anybody with you.",
      { stats:{ essence:-1, renown:4, tether:1 } },
      "You tell them to hold on and shut their eyes. It's cold for as long as it takes to say it. Then there's wind, and grass, and Anselm screaming as loud as he likes under the open sky.\n\nPio opens his eyes and looks at the mine, and at his boots, and at you. \"Do that again,\" he says."),
    cl_block: gift("ember", "Tell the captain you'll light it yourself, floor by floor.", "Fire does what you ask it to, on a good day.",
      { stats:{ willpower:2, renown:3, vitality:-1 }, flags:{ add:["cl_leonie"] } },
      "You go up through it. You burn the first floor behind you, and the second, and you leave 9C in the middle of it all, not even warm. Leonie Abt is sitting next to her grandfather, holding his slipper.\n\nYou wait until she's ready. It's ten to seven when the two of you walk out through the front door. Captain Falk has let her watch stop."),
    qy_partner: gift("thorn", "Let the thing on the wall bite you.", "It'll only do it once.",
      { stats:{ vitality:-2, renown:2, tether:1 }, kill:{ rank:1, size:2 } },
      "You hold out your arm. It drops the bicycle rack, and bites, and then it looks extremely surprised. It comes down the wall in pieces.\n\n{mate} hasn't got up from the bonnet. She looks at your arm, where the points are still going back in. \"Right,\" she says. \"You go left. I'll go wherever you aren't.\""),
    sh_cards: gift("echo", "Listen to what Lotte is about to say.", "You heard it half a second ago.",
      { stats:{ cunning:2, tether:2 }, flags:{ add:["sh_lotte"] } },
      "\"Three queens,\" says Lotte, in half a second's time. So you fold. She wins the lot, and her face falls. She'd been trying to lose February.\n\n\"I'll have the canal,\" you say. She looks at you, and at your cards, which you've put down face up. Nobody has ever folded nines at that table. She gives you Christmas."),
    sh_lighthouse: gift("tide", "Walk down the rocks, and ask the sea to take a step back.", "It'll want to come in again afterwards. All at once.",
      { stats:{ essence:-2, renown:4 }, kill:{ rank:1, size:3 } },
      "It goes out with a sigh, half a mile, and leaves two hundred pale backs lying about in the seaweed, blinking. They look up at you. You look at your watch.\n\nThen it all comes in again. When the ship goes by at two, there are people on deck, dancing, and Ferris is waving his hat at them. They wave back."),
    cl_room: gift("iron", "Stand in the doorway, and let them try to leave.", "Whatever's in there, there are ten of it.",
      { stats:{ vitality:-2, renown:3 }, kill:{ rank:1, size:3 } },
      "They come one at a time at first. It's like being hit by furniture. Then all nine come at once, and they stop against you as if you'd been built there.\n\nBehind them, sitting up in bed, the chambermaid says, \"Is it all right to come out?\" There's a dent in the wall next to you, in the shape of the wall behind you."),
    sh_wall: gift("lantern", "Light up the wall, and see who's asking.", "It shows what's there. You can't choose what that is.",
      { stats:{ perception:2, willpower:1 }, kill:{ rank:1, size:2 } },
      "The wallpaper goes thin as a lampshade. There's nobody behind it. There's a throat, two metres high, folded flat. Something that looks like a tired woman is hanging in the middle of it, the way a worm hangs on a hook.\n\nIt sees that you can see. \"Oh, well,\" says the voice, not tired at all. You knock the nail in up to the head."),
    qy_bus: gift("quarry", "Get into the water, and let it follow you.", "It'll come. They always do.",
      { stats:{ vitality:-2, renown:3, tether:1 }, flags:{ add:["qy_kid"] }, kill:{ rank:1, size:2 } },
      "You don't need to splash. You feel it turn round under the street and come after you, like a finger on your spine. You take it for a swim: twice round the post office, and in through the window of the bank.\n\nWhen you wade back the brigade has the boy down, and the dog, and a ladder. \"Is it your friend?\" says the boy."),
    sh_bed_six: gift("salt", "Sit with him, and keep hold of his hand.", "What you protect doesn't get taken. You've never tried it on a person this old.",
      { stats:{ essence:-2, tether:3, willpower:1 } },
      "He was going to die on Thursday. He doesn't. He has eleven more days, sitting up, with his appetite back, and he uses all of them. He tells you where it sleeps in the reservoir and which eye is the good one. He writes a letter to give back the medal.\n\nOn the twelfth day he taps your hand. \"You can put me down now,\" says Gideon Marsh."),
    cl_stars: gift("ledger", "Tell her which one it is. Tell her where it was an hour ago.", "You looked up on the way in. That's enough.",
      { stats:{ perception:3, renown:2 }, kill:{ rank:1, size:2 } },
      "Third from the left, under the Heron's wing. It was a hand's width higher when the first child came in. You know how fast it's coming down, then. You know that you've got four minutes and ten seconds.\n\nThirty children get out in three. You're standing just where it lands, with your sword already up. The lecturer asks if you'd like a job."),
    sh_impostor: gift("hearth", "Sit down next to him, and let him calm down.", "It costs you. He's more frightened than anyone you've ever met.",
      { stats:{ tether:3, essence:-1 }, flags:{ add:["sh_fitch"] } },
      "It goes out of you like warmth into a cold bed. He stops shaking. His name's Ansel Fitch. He used to sell umbrellas.\n\n\"I only did it once, for a joke,\" he says. \"And then somebody's father was dying, and they were so pleased that I'd come.\" You tell him that he can keep the old people. He's better at it than you are. You'll do the wells."),
    sh_train: gift("gate", "Open the carriage door on to somewhere else.", "You can do a door. You've never done one at a hundred miles an hour.",
      { stats:{ essence:-2, renown:2 }, kill:{ rank:1, size:1 } },
      "It bends down to listen to a man in a hat. It straightens up, and goes to the next row, and the next row's a beach. You see it stop and look at its feet in the sand.\n\nYou shut the door. The noise of the train comes back, and everybody wakes up at once and pretends that they weren't asleep. There's sand in the aisle."),
    qy_mill: gift("harrow", "Put your palm on the floor, and ask what's under the mill.", "The ground knows things. It isn't quick about it.",
      { stats:{ perception:2, essence:-1, renown:2 }, flags:{ add:["qy_mill_left"] } },
      "It takes the ground an hour to say it. There's {{a rift}} right under the millstone, as thin as a hair. The creature has been lying on it for nine years, to keep it shut. It isn't ill. It's worn out.\n\nYou close the earth over the crack like a hand. The thing with too many elbows lifts its head up. Then it eats eleven turnips, one after the other, and looks round for more."),
    cl_twin: gift("verdict", "Ask Hester if it's over.", "When you say that it is, it is. So it has to be her who decides.",
      { stats:{ willpower:2, tether:2 }, flags:{ add:["cl_husband_left"] } },
      "She thinks about it for a whole minute with the tea towel in her hands. \"The first one's over,\" she says. \"Ronald is. I'd like that one to be over, please.\"\n\n\"It's over,\" you say, and you feel it go, out through the back door and past the shed. She sits down. At the sink the other one has stopped washing. It's waiting to hear if there's any more. There isn't."),
    /* ------------------------- Prices ------------------------- */
    sh_property: price("sleepless", "Take the job. He needs somebody for the nights.", "You're up anyway.",
      { stats:{ perception:2, tether:2, vitality:-1 } },
      "You sit there from midnight until six, among the shoes. You match them up. It's surprising how many you can do, if you've got all the nights there are.\n\nBy the spring four hundred people have had a parcel with one shoe in it, and no note. One of them comes to find you. She's wearing it. She's only got the one leg, she says, so it's perfect."),
    qy_rent: price("tether", "Ring them. Ask them what they'd do.", "You know what they'll say. You always ring them.",
      { stats:{ tether:3, willpower:-1 } },
      "\"Nine hundred?\" says the voice on the phone. \"For THAT flat? With the boiler?\" They're on the next bus. They have a word with your landlord on the stairs. You can hear most of it through two doors.\n\nThe sign comes down. You get a new boiler. You also get them, on your sofa, until Tuesday week."),
    sh_taxi: price("hunger", "Get in the boot with it.", "You both know what being hungry's like.",
      { stats:{ essence:3, tether:1, vitality:-1 } },
      "It's the size of a dog, and it's all mouth, and it moves over to make room. You lie there with your knees up in the dark. Your {{core}} growls, and it growls back.\n\nIt pushes something against your hand. It has saved you half of a parking ticket. You have to get out then. You buy it a whole book of them from the traffic office."),
    sh_auction: price("debt", "Pay him what you owe him. He did hold your coat.", "You can't stand owing anybody.",
      { stats:{ tether:1, willpower:2, renown:2 } },
      "You go to the back row and count it out into his hand: one hour, holding a coat, at the going rate. He goes as red as a brick. The whole room has turned round to look.\n\n\"There's the lift to hospital, too,\" you say, and count out some more. He takes the bread knife off the table, with everybody watching, and gives it back to you, handle first."),
    cl_lift: price("silence", "Reach for your {{gift}}. Nothing comes. Stand there, and look sure.", "It isn't answering. They don't know that.",
      { stats:{ cunning:2, willpower:1, renown:2 }, kill:{ rank:1, size:1 } },
      "You put out your hand towards the five of them and you wait. Nothing happens. You wait some more. Four of them are just frightened. The young man with the umbrella starts to sweat, and the sweat's the wrong colour.\n\n\"All right!\" he says. \"All right! Don't!\" He's out through the hatch before anybody can blink. Your {{gift}} turns up as you're going home."),
    sh_snow: price("mark", "Let the wind get behind you.", "It'll smell you. It always works. You hate that it always works.",
      { stats:{ vitality:-2, renown:3 }, kill:{ rank:1, size:3 } },
      "You sit down on a gate, with your back to the wind, and unwrap your other sandwich. You've got mustard on your chin when it comes out of the trees, running, wearing your coat, and your face, and very nearly your boots.\n\nIt had spent the whole afternoon learning to walk like you. It forgets all of that in the last ten yards. You finish the sandwich afterwards. You're not going to let it have that, too."),
    sh_odds: price("forewarned", "Put money on the right name.", "You've seen how it goes. You weren't going to say.",
      { stats:{ willpower:2, tether:2, cunning:1 } },
      "You put a month's pay on a woman called Greta Holm, at thirty to one, and you go and find her. \"On Friday,\" you tell her, \"don't take the stairs.\" You can't tell her any more than that. She looks at your face, and doesn't ask.\n\nShe takes the lift on Friday. You lose the money. The young man with the chalk has never seen anybody so happy about it."),
    sh_class: price("witness", "Don't look away from her wrist.", "Everybody else in the room has. It's what you do.",
      { stats:{ tether:3, perception:1 }, flags:{ add:["sh_flower"] } },
      "She sees you see it. She pulls her cuff down. You go on answering questions: yes, you do go to the toilet. When the bell rings you're still sitting on that tiny chair, and so is she.\n\n\"It doesn't hurt,\" she tells you. \"I know,\" you say. You stay for the next nine days. You're there when she falls asleep, and you're there when she wakes up, and she's furious that you ate her apple."),
    cl_bridge: price("first", "You've already jumped into the second car.", "You were going to think about it. Your legs weren't.",
      { stats:{ vitality:-3, renown:4 }, kill:{ rank:1, size:3 }, flags:{ add:["cl_bread_knife"] } },
      "You're through the window with the loaf still under your arm. You have no plan at all. There's a very large hand in front of you, and you hit it with the loaf.\n\nIt was a sourdough. The hand goes back through the {{rift}} with two broken fingers, and you just have time to throw the bread knife in after it. The man in the third car is still holding his arms out for your coat."),
    sh_pool: price("echoing", "You've bled here. You learned to dive here. Get in.", "It keeps calling you. It might as well be good for something.",
      { stats:{ tether:2, perception:2 } },
      "You were nine. You hit your chin on the side. You've got the scar. You climb down and lie on the tiles in lane four, on your back, and after a minute it feels as if the water's there.\n\nThe swimmer in the white cap stops next to you and holds on to the rope. \"You dropped this,\" she says. It's a tooth. It's one of your milk ones. She has been going up and down for months, looking for whose it was."),
    qy_stairs: price("unasked", "Hold the walking frame, and look at the thirty.", "You can't say it. You can only stand there and need it.",
      { stats:{ tether:3, renown:2 } },
      "You can't get one word out. You just look up the stairs, and look at them. A woman in a pink dressing gown says, \"Oh, for heaven's sake,\" and takes the old man's arm. Somebody else takes his other one.\n\nThe rest of them go up. All of them, in slippers. When you get to the ninth floor there are twenty-eight people leaning on one fire door, and {mateFirst} underneath them, laughing so much that she can't breathe."),
    sh_exam: price("ledgered", "Write down the names of everybody who didn't wait. All of them.", "You've got the list. You've always got the list.",
      { stats:{ willpower:2, renown:3 } },
      "It takes you both sides of the paper, and you have to ask for more. A hundred and nineteen who waited for support. Two hundred and four who didn't. You put down who came out, and with whom.\n\nThe examiner reads it standing next to your desk. He puts his finger on a line near the bottom. It's his. It's him, and the arm, and the man he went in for. \"Six out of six,\" he says, and he has to go and look out of the window."),
    cl_ferry: price("unhoused", "Offer to stay on the boat. You can't sleep in the same place twice anyway.", "It wakes when the rocking stops. So the rocking had better not stop.",
      { stats:{ willpower:2, tether:-1, renown:4 } },
      "They bring you fuel from the shore, in small boats, and take the people off. You keep her going round and round for nine nights. You sleep in a different lifeboat every time. It's the best you've slept in years.\n\nOn the tenth morning it's dead, on the car deck, of nothing worse than old age. Captain Prewitt comes aboard with a flask. \"She's never run so smoothly,\" she says, and she's a bit jealous."),
    sh_tiny: price("unspent", "Ask your {{gift}} what it's been saving itself for.", "It keeps a part back. It has never told you why.",
      { stats:{ essence:3, perception:1 }, flags:{ add:["sh_tiny_friend"] } },
      "It has never answered before. It comes up into your hand by itself, all of it, the part you're never given, and it goes very small. It goes through the hole behind the toaster like a thread through a needle.\n\nYou kneel there, empty, for an hour. Then it comes back. It's pleased about something. The next day a roll of paper comes through, and the drawing on it is of you, much too large, and holding up the sky."),
  };

  Pack.add({
    id: "gift-lines",
    patch() {
      for (const ev of EVENTS) if (LINES[ev.id]) ev.choices.push(LINES[ev.id]);
    },
  });

  /* Your own scenes find you: three times likelier. The new line is the
     last choice, so nobody else's cards move. */
  const mine = (s, c) => !!((c.requires?.aspect && c.requires.aspect.includes(s.aspect)) || (c.requires?.flaw && c.requires.flaw.includes(s.flaw)));
  Hooks.on("weight", (w, s, ev) => !ev.scripted && ev.once && ev.choices?.some(c => mine(s, c)) ? w * 3 : w);
})();
