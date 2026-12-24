/* =============================================================
   BETWEEN
   What used to be a menu ("What will you do with the next ten
   years?") or a Breach with no face on it. Every scene here is about
   somebody, and the years go by inside it.

   - yb_*  years that pass, once per life each
   - ch_*  Champion calls, once per life each
   - or_*  other versions of the two scenes that answer your First
           Ordeal, so that the next life doesn't read the same one
   - the four answers of "The Years Between" never repeat a text, and
     two of those cards in a row bring the next Well
   The general cards they replace are taken out of the deck.
   See docs/content/between.md.
   ============================================================= */
(() => {
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });
  const hard = (stat, need, fatal, fatalText, fatalCause) =>
    ({ stat, dc: 10 + need, dcScale: 2, dcEra: 2, fatal, fatalKind: "gate", fatalText, fatalCause });
  const years = (chapter, n) => e => ({ chapter, weight: 34, once: true, days: 365 * n, fixedTime: true, ...e });
  const call = e => ({ chapter: "ascended", weight: 46, once: true, days: 50, ...e });
  const answer = e => ({ scripted: true, ambient: true, once: true, days: 20, requires: { chapter: ["awakened", "ascended", "transcendent", "supreme"] }, ...e });

  /* The general cards. Everything they said is said better by a scene. */
  const RETIRED = ["aw_gate", "aw_work", "ms_gate", "ms_long", "st_gate", "st_centuries", "sv_millennia"];

  Pack.add({
    id: "between",

    events: [
/* ======================== CHAMPION CALLS ======================== */
call({
  id:"ch_opera",
  title:"The Rests",
  text:"The {{rift}} opened in the orchestra pit in the middle of the second act. That was four hours ago. They're still playing.\n\nThe conductor has worked it out. It only moves when it's quiet. So she took out all the rests, and now sixty musicians are playing without a gap, with blood on their fingers, and eleven hundred people are sitting absolutely still in the dark behind you.\n\nShe can't stop to talk. She writes on the back of a score and holds it up: WE HAVE ABOUT TEN MORE PAGES.",
  choices:[
    { label:"Go down into the pit while they play.", hint:"Vitality. It's under the cellos.",
      check: hard("vitality", 4, 5, "The second oboe faints. It's only one bar.", "Killed in an orchestra pit, in a rest one bar long."),
      success:{ text:"You kill it in three-four time. When it's done you put up your hand, and she brings the baton down, and nobody makes a sound for about a minute.\n\nThen somebody at the back shouts \"Encore!\" and a cellist throws a shoe at him.", effects:{ stats:{ renown:5, vitality:-2 }, kill:{ rank:2, size:3 } } },
      failure:{ text:"You get it, but it gets the harp first, and the woman who was playing the harp. The others don't stop. They don't dare.\n\nYou climb out and nod. The conductor goes on for another four bars, by herself, with nobody playing.", effects:{ stats:{ renown:2, vitality:-5 }, kill:{ rank:2, size:2 } } } },
    { label:"Get the audience out, on the beat.", hint:"Cunning. Eleven hundred pairs of good shoes, on a wooden floor.",
      check: self("cunning", 5),
      success:{ text:"You write it on programmes and pass them back. ONE ROW AT A TIME. STEP WHEN THE DRUM DOES. They go out like the slowest dance you ever saw, with their coats over their arms.\n\nThe last to leave is the triangle player. He plays himself all the way up the aisle and out into the street.", effects:{ stats:{ cunning:3, renown:4 } } },
      failure:{ text:"Row M laughs. It's only nerves. It goes along the row like a yawn, and nobody can hear the violins.\n\nYou get in between. You keep a scar from it, across both hands. For years afterwards people send you tickets. You never use them.", effects:{ stats:{ vitality:-5, renown:2, tether:1 }, kill:{ rank:2, size:1 } } } },
    { label:"Tell her to stop playing.", hint:"It'll come up to see. You'd like it to come up.", effects:{ stats:{ willpower:3, vitality:-4, renown:1 }, kill:{ rank:2, size:3 } },
      text:"She shakes her head. You say it again. She closes her eyes, and lowers her arms, and the quiet comes down on all of you like a lid.\n\nIt comes straight for the stage, because you've started to whistle. You've won before the curtain's even on fire. She never forgives you. There were ten more pages." },
  ],
}),
call({
  id:"ch_bank", weight:50,
  title:"He Hasn't Slept For Nine Days",
  text:"There's {{a r1}} in the savings bank with thirty hostages. His name's Abel Strand. He hasn't asked for any money.\n\n\"I need them to keep me awake,\" he says through the letterbox. You can hear people in there, singing. \"There's something in me. It came back with me from the {{farside}}. If I go to sleep it gets up. I tried with coffee. I tried with a bell.\" His voice is shaking. \"They're nice people. They've been taking turns.\"",
  choices:[
    { label:"Go in and take the next turn.", hint:"Willpower. You'll have to look at what's behind his eyes.",
      check: self("willpower", 5),
      success:{ text:"You send the thirty home. You sit opposite him on the floor by the counter and tell him every joke you know. On the eleventh day he falls asleep in the middle of one, and it gets up, and you've had eleven days to think about where you'd hit it.\n\nAbel Strand wakes up in the afternoon. \"What was the end?\" he says. \"The one about the nun?\"", effects:{ stats:{ willpower:4, tether:3 }, kill:{ rank:2, size:2 }, flags:{ add:["ch_abel"] } } },
      failure:{ text:"You're both very tired. You only shut your eyes for a second. You hear him say \"Sorry,\" and then it isn't him.\n\nYou finish it by the vault. The thirty come to his funeral, all of them, and they sing. They know all of the words. They've had practice.", effects:{ stats:{ vitality:-4, willpower:-2, renown:1 }, kill:{ rank:2, size:2 } } } },
    { label:"\"Open the door, Abel. There's a doctor here who can take it out.\"", hint:"There isn't.", effects:{ stats:{ cunning:3, tether:-3, renown:3 }, kill:{ rank:2, size:2 } },
      text:"He opens it. He looks past you for the doctor. He's got his sleeve rolled up already.\n\nIt's over before he can look back at you. The paper calls it a clean ending. One of the thirty, a woman with a red umbrella, waits for you outside, and only looks." },
    { label:"Get the thirty out, and lock the two of you in the vault.", hint:"Vitality. Let it get up.",
      check: hard("vitality", 4, 5, "It's a very good vault. They need two days to open it.", "Killed inside the vault of a savings bank, on purpose."),
      success:{ text:"\"Go to sleep,\" you tell him. \"I've got it.\" He looks at you. He's asleep before he hits the floor.\n\nThe manager opens up at nine. You're both sitting against the safe-deposit boxes. One of you is snoring. It has left claw marks in eleven inches of steel, and none on him.", effects:{ stats:{ renown:5, vitality:-3 }, kill:{ rank:2, size:3 }, flags:{ add:["ch_abel"] } } },
      failure:{ text:"You kill it. It was holding on to him, somewhere inside, with both hands. You feel it when it goes.\n\nHe lives. He doesn't know what a door is for. His sister comes for him, and she thanks you, and she takes him home by the sleeve.", effects:{ stats:{ vitality:-5, tether:-1 }, kill:{ rank:2, size:2 } } } },
  ],
}),
call({
  id:"ch_forty", weight:50,
  title:"One An Hour",
  text:"The {{crossing}} is dying. It lets one person through every hour, and it's got twelve hours left. There are forty people sitting round it in the ash. They've been walking for a month.\n\nNobody's pushing. That's the worst thing. A schoolteacher called Judith Amsel has given them all numbers, written on their hands. She has given herself forty.\n\n\"We thought you might like to check it,\" she says. \"In case you'd do it differently.\"",
  choices:[
    { label:"Leave her list alone. Hold the thing open yourself for as long as you can.", hint:"Essence. Every hour more is one more person, and it comes out of you.", effects:{ stats:{ essence:-5, vitality:-4, tether:4, renown:4 } },
      text:"You put your shoulder under it like a man holding up a garage door. Thirteen. Twenty. By thirty you can't see. You hear them say their numbers as they go past, and some of them touch your sleeve.\n\nThirty-six go through. When it shuts, you're on your side of it with four of them, and Judith Amsel. \"Well,\" she says. \"It's a nice evening for a walk.\" It takes a year. All five of you get home." },
    { label:"Put the children first, and then draw lots.", hint:"Willpower. Somebody will have to hold the hat.",
      check: self("willpower", 5),
      success:{ text:"There are nine children. That leaves three. You hold the hat out. A big man with a beard pulls out a cross, and looks at it, and gives it to the girl behind him, and says he never liked the town anyway.\n\nYou stay with the twenty-eight. You find another way, five weeks north. You lose two. He isn't one of them.", effects:{ stats:{ willpower:4, tether:2, renown:3 } } },
      failure:{ text:"Your voice goes, on the seventh name. Somebody runs. Then everybody does.\n\nTwelve get through. They aren't the children. You take the rest north. You never use a hat again, not for anything.", effects:{ stats:{ willpower:-3, tether:-2, vitality:-2 } } } },
    { label:"Go through first. They need you at home more than they need any one of these.", effects:{ stats:{ cunning:2, tether:-5, renown:-2 }, flags:{ add:["ch_first"] } },
      text:"Nobody says a word. Judith Amsel licks her thumb, and rubs out the number on a boy's hand, and writes thirteen.\n\nIt's true, what you told them. You've got the figures. In the next year you save four hundred people. You remember one hand." },
  ],
}),
call({
  id:"ch_roster",
  title:"Tolliver's Still On The Rota",
  text:"There's a name on the night rota that shouldn't be there. Bex Tolliver died in March. You carried the flag.\n\nBut every night, at two, somebody signs in for the canal district in Tolliver's writing. And every night the canal district is quiet. There hasn't been one call from there since the spring.\n\nTonight you go and stand under the bridge. At two o'clock the radio on your belt clicks. \"Tolliver, canal,\" it says. \"All quiet. Is that you on my bridge?\"",
  choices:[
    { label:"\"You died, Bex.\"", hint:"Willpower. Somebody has to say it.",
      check: self("willpower", 4),
      success:{ text:"There's a long silence, with water in it. \"I did wonder,\" says Tolliver. \"Nobody's been bringing me coffee.\"\n\nYou stay on the line until it's light. In the morning there's a uniform folded on the bridge, dry, with the badge on top. You have to put two people on the canal, after that, and it's never as quiet.", effects:{ stats:{ willpower:3, tether:2 } } },
      failure:{ text:"\"That isn't funny,\" says Tolliver.\n\nThe next night there's no signature. There are three calls from the canal before dawn, and you go to all of them, and all the way there you can hear somebody running, just ahead of you, in wet boots.", effects:{ stats:{ willpower:-2, vitality:-2, renown:1 }, kill:{ rank:2, size:1 } } } },
    { label:"\"It's me. Go on. I just came to bring you a coffee.\"", effects:{ stats:{ tether:3, cunning:1, willpower:-3 }, flags:{ add:["ch_tolliver"] } },
      text:"You leave it on the railing. When you look back the steam's going sideways, as if somebody was breathing in.\n\nYou get the district to pay for it: one coffee, every night, canal bridge. They think that it's for you. In sixty years nobody drowns there. Every spring Tolliver asks you, on the radio, when their leave's coming through. You always say that you'll look into it." },
    { label:"Ask how Tolliver does it, all on their own.", hint:"Perception. You've got nine districts to keep quiet.",
      check: self("perception", 5),
      success:{ text:"\"You walk slower,\" says the radio. \"You're all in such a hurry. They hear you hurrying, and they know there's something to be got. Walk as if you live here.\"\n\nYou try it in the harbour, and then in the old town. You walk as if you live there. After a while you do.", effects:{ stats:{ perception:4, renown:2 }, flags:{ add:["ch_tolliver"] } } },
      failure:{ text:"\"Oh, it's easy,\" says Tolliver. \"I don't get tired.\" There's a small, puzzled pause. \"I don't get tired,\" says Tolliver again.\n\nYou can hear them starting to think about it. You talk about football until they stop.", effects:{ stats:{ tether:1, cunning:1 }, flags:{ add:["ch_tolliver"] } } } },
  ],
}),
call({
  id:"ch_egg",
  title:"It Has Laid An Egg",
  text:"The town hall in Eddering has got a dome. This morning the dome's got an egg on it, as big as a delivery van, and it's warm.\n\nThe council has met in the pub. Half of them want it smashed. Half of them have already ordered the mugs. \"She comes back at night to sit on it,\" says the mayor, Mr. Crispin Yeo, very proud and very pale. \"She's about as big as the church. She's been ever so careful of the slates.\"",
  choices:[
    { label:"Break it now, while she's away.", hint:"You'll have to be here when she gets back.", effects:{ stats:{ renown:2, vitality:-5, tether:-2 }, kill:{ rank:2, size:3 } },
      text:"It takes nine blows. It had feathers already.\n\nShe comes at dusk. She doesn't look at you, at first. She pushes the pieces together with her beak, over and over. Then she looks at you. You win. Mr. Yeo has the mugs sent back." },
    { label:"Take the egg up to the crags, and hope that she follows.", hint:"Vitality. It's a van. It's eleven miles. It's uphill.",
      check: self("vitality", 5),
      success:{ text:"You wear it on your back in a fishing net. She flies over you the whole way, so low that you lose your hat. She doesn't touch you. You're carrying it with the thick end up, and she can see that you know how.\n\nThree weeks later, something the size of a horse falls off a cliff in front of the whole of Eddering, and remembers at the last moment. They hear the cheering in the next valley.", effects:{ stats:{ vitality:2, renown:5, tether:1 }, flags:{ add:["ch_egg"] } } },
      failure:{ text:"You trip on a stile. It rolls for half a mile. You've never run like that in your life.\n\nIt isn't broken. But it has hatched, and you're the first thing that it sees. It follows you about for eleven years. It isn't allowed on trains.", effects:{ stats:{ vitality:-2, tether:3 }, flags:{ add:["ch_egg"] } } } },
    { label:"Tell the town to leave it alone, and charge people to look.", hint:"Cunning. She only needs forty quiet nights.",
      check: self("cunning", 5),
      success:{ text:"You put a rope up, and a sign: SHE CAN COUNT. It's a lie, but it works. Forty nights later the whole town holds its breath in its pyjamas, and the dome goes crack.\n\nShe leaves a feather, taller than you are. It's over the bar. Nothing out of {{a rift}} has come within thirty miles of Eddering since.", effects:{ stats:{ cunning:3, renown:4 }, flags:{ add:["ch_egg"] } } },
      failure:{ text:"On the ninth night a boy from out of town throws a bottle, to see what she'd do.\n\nWell, now they've seen. You put out the last fire at about noon. There's an egg on the dome, still, going slowly cold. You sit up there with it in the end. You don't know what else to do.", effects:{ stats:{ vitality:-4, renown:-2, tether:1 }, kill:{ rank:2, size:2 } } } },
  ],
}),
call({
  id:"ch_deserter",
  title:"Assistant Cook",
  text:"The {{house}} is paying you to find a deserter. {{A r1}} with a strong {{gift}} ran away from their barracks, two years ago, in the night. It's a good contract. You find him in one afternoon.\n\nHe's sixteen. He's called Davy Lisk, and he's the assistant cook at a school by the sea. He's got flour up to his elbows. He sees your coat, and he puts the spoon down, very neatly, next to the bowl.\n\n\"Can I finish the pie?\" he says. \"There's ninety of them. They've got nobody else.\"",
  choices:[
    { label:"Take him back. A contract's a contract.", effects:{ stats:{ renown:3, essence:3, tether:-4 }, flags:{ add:["ch_davy_back"] } },
      text:"You let him finish the pie. He writes down for them how long it needs, and at what heat, and which of the boys can't have egg.\n\nThey pay you on the steps, in full. He's got a number on his collar by the time you've counted it. Eight months later the {{house}} sends you a card to say that the asset was lost." },
    { label:"Write \"drowned\" in the report, and stay for lunch.", hint:"Cunning. They'll send somebody to look at the sea.",
      check: self("cunning", 5),
      success:{ text:"You leave his old boots on the rocks, one of them on its side. You're proud of the one on its side.\n\nIt's a good pie. For thirty years a parcel comes to you every winter with no name on it, tied up with kitchen string, still warm.", effects:{ stats:{ cunning:3, tether:3 }, flags:{ add:["ch_davy"] } } },
      failure:{ text:"The man they send has got children at that school himself. He looks at the boots. He looks at you. \"Those are a left and a left,\" he says.\n\nHe doesn't report it. He tells you what it'll cost you, every spring, and he's very polite, and he never forgets.", effects:{ stats:{ cunning:1, renown:-4, tether:1 }, flags:{ add:["ch_davy"] } } } },
    { label:"Take him on yourself. He could be very good.", effects:{ stats:{ renown:1, tether:1, willpower:1 }, org:{ grow:1 }, flags:{ add:["ch_davy_yours"] } },
      text:"\"At what?\" says Davy Lisk.\n\nYou tell him. He looks at the ninety pie dishes. He comes, because he thinks that he hasn't got a choice, and you let him think so. He turns out to be very good. He never cooks anything again." },
  ],
}),
call({
  id:"ch_border",
  title:"It's On Our Side",
  text:"There are two villages, Upper Fenn and Nether Fenn, and a chalk line down the middle of the road between them. {{A rift}} has opened exactly on the line.\n\nIt's been there for a month. Nobody has rung you. You've only come because of the postcards. Upper Fenn sells tickets from the left, and Nether Fenn sells tickets from the right, and last night somebody moved the chalk.\n\n\"It's ours,\" says a very old lady with a spade. Behind her, something puts out a long grey hand, and takes a sandwich off a tourist, and goes in again.",
  choices:[
    { label:"Close it, in front of everybody, without asking either of them.", hint:"Vitality. You've got the tourists between you and it.",
      check: hard("vitality", 3, 5, "Both of the villages say afterwards that it was on the other side of the line.", "Killed on the parish boundary between Upper and Nether Fenn."),
      success:{ text:"It's quite a small one. It's quite a big sandwich thief. The two villages stand there in the silence with their rolls of tickets.\n\nThen Upper Fenn says that it's Nether Fenn's fault. By evening they're throwing turnips. They write to you every year, both of them, to complain about the other one.", effects:{ stats:{ renown:3, vitality:-2 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"You close it on the second try. On the first try it takes seven people from Upper and nine from Nether, and it doesn't ask which was which.\n\nThey bury them together, in a row, on the chalk. There isn't any line after that. You'd have liked to find some other way.", effects:{ stats:{ vitality:-4, tether:-1, renown:1 }, kill:{ rank:2, size:2 } } } },
    { label:"Marry somebody from Upper to somebody from Nether.", hint:"Cunning. Everybody knows about those two. Nobody will say it.",
      check: self("cunning", 5),
      success:{ text:"Their names are Jem and Constance. They've been passing notes over the chalk for six years. You make both of the villages come to the wedding, and you make them bring a dish.\n\nIt's a good party. About midnight you all go down the road together and shut the thing with a church door and forty people leaning on it.", effects:{ stats:{ cunning:3, renown:4, tether:2 }, kill:{ rank:2, size:1 } } },
      failure:{ text:"You had the wrong Constance.\n\nIt takes six weeks for everybody to stop shouting. In that time nobody buys a ticket, and nobody brings any sandwiches, and it gets hungry, and you have to do it the usual way after all.", effects:{ stats:{ vitality:-3, renown:1, cunning:1 }, kill:{ rank:2, size:2 } } } },
    { label:"Buy a ticket.", effects:{ stats:{ perception:3 } },
      text:"You stand there for an afternoon, eating a sandwich, a bit too close. You learn a great deal. It likes cheese. It's left-handed. It's afraid of the old lady with the spade.\n\nYou give her your number. She rings you a year later. \"I've done it,\" she says. \"It came over on to our side.\"" },
  ],
}),
call({
  id:"ch_diver",
  title:"Somebody's Knocking",
  text:"Forty metres down in Lake Asher there's a drowned village, and under the village there's {{a rift}}, and you're in a brass helmet with a rope round your middle.\n\nYou find the church. You find the {{rift}}, behind the altar, no bigger than a cupboard. You're about to begin.\n\nSomebody knocks on the inside of the vestry door. Three knocks. There's air in there, then. The village was flooded in the summer of the year that you were born.",
  choices:[
    { label:"Knock back.", hint:"Perception. You'll know from the answer. You think you'll know.",
      check: self("perception", 5),
      success:{ text:"You knock five times, with a gap. Whoever it is knocks twice, to finish it off. Shave and a haircut. No monster ever did that.\n\nHe's the verger. His name's Alby Tansley. He'd gone in to look for the candles. He thinks that it's still that Sunday. You bring him up on your rope, and he can't get over the price of candles.", effects:{ stats:{ perception:3, renown:4, tether:2 } } },
      failure:{ text:"Three knocks, it answers. Always three. You can't tell. You listen until your air's nearly gone, and you can't tell.\n\nYou close the {{rift}} and go up. You tell them everything. They send a diver down on Monday, and he comes up very fast, and he gives up diving.", effects:{ stats:{ willpower:-2, perception:1 }, kill:{ rank:2, size:1 } } } },
    { label:"Open the door.", hint:"Vitality. If it's air, it'll come out all at once. If it isn't air, so will that.",
      check: hard("vitality", 4, 5, "It had learned to knock by listening to the bell.", "Killed at the bottom of Lake Asher, opening a door."),
      success:{ text:"It isn't air. You've got it by the throat before the bubbles clear. It's hard to hit anything under water. It's like fighting in a dream.\n\nBehind it, on a hook, there's a row of brass helmets. There are six of them. You take them all up with you, and the lake police stand on the jetty with their hats off.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:2, size:3 } } },
      failure:{ text:"It pulls the door open for you. The rope saves you, that and a very strong girl called Maud on the other end.\n\nYou come up feet first. You've got six stitches in your air hose. She's still got the rope round her fist, and nobody can get her to let go of it until she's seen you walk.", effects:{ stats:{ vitality:-5, tether:1 }, kill:{ rank:2, size:1 } } } },
    { label:"Do your job, go up, and don't mention the knocking.", effects:{ stats:{ cunning:1, renown:2, willpower:-2, tether:-1 }, kill:{ rank:2, size:1 } },
      text:"\"Anything down there?\" they ask you. \"Mud,\" you say.\n\nIt stops you sleeping, but only on Sundays. For the rest of your life, when somebody knocks at your door three times, you let them knock again." },
  ],
}),

/* ======================== YEARS, CHAMPION ======================== */
years("ascended", 6)({
  id:"yb_piano",
  title:"Mrs. Slate Teaches You The Piano",
  text:"Mrs. Imogen Slate lives under you, and she can hear you walking about at night. She's seventy-four. She comes upstairs in her dressing gown and knocks on your door.\n\n\"If you're going to be awake anyway,\" she says, \"you can be useful.\" She has got a piano. She can't manage the stairs with the shopping any more. She thinks that you might come to an arrangement.\n\nIt goes on for six years.",
  choices:[
    { label:"Practise every night, until you're good.", effects:{ stats:{ willpower:3, perception:2 } },
      text:"You never are. You've got a swordsman's hands. But in the fifth year you get to the end of something slow without a mistake, and there's a silence, and then a knock on the ceiling from the people underneath.\n\nShe leaves you the piano. It takes six men to bring it up. She's written on the lid, in chalk, inside, where only you'd see: WRISTS." },
    { label:"Skip the lessons. Carry the shopping, and stay to talk.", effects:{ stats:{ tether:4, cunning:1, renown:-5 } },
      text:"She was a spy, it turns out. In a small way. She once stole a hat. She tells you things about reading a room that nobody ever taught you, and she always beats you at cards.\n\nAt the end she's got her eyes shut and you think that she's asleep. \"There's a floorboard under the piano,\" says Mrs. Slate. It's the hat.\n\nYou were carrying potatoes up her stairs on the night that they rang you about Pell Street. You got there an hour late. You never told her." },
    { label:"Do your training up there instead. She'll get used to it.", effects:{ stats:{ vitality:3, tether:-1 } },
      text:"She does get used to it. She plays while you train. You hear it come up through the floor, marches for the sword, and something in three-four for the footwork.\n\nOne spring there isn't any music. You've done the whole hour before you notice, and then you go downstairs, and you're four days late." },
  ],
}),
years("ascended", 5)({
  id:"yb_dog",
  title:"The Dog Is Eleven",
  text:"A man on your street goes into hospital, and doesn't come out, and you end up with his dog. It's brown. It's called Admiral. \"He's eleven,\" says the man's daughter. \"So it won't be for long.\"\n\nThat was five years ago. You've been to the vet. She has looked at the teeth and looked at the papers, and looked at Admiral, who was looking out of the window.\n\n\"He's eleven,\" says the vet.",
  choices:[
    { label:"Don't ask any more questions. Buy a bigger bag of food.", effects:{ stats:{ tether:4 }, flags:{ add:["yb_admiral"] } },
      text:"He sleeps across your feet. He doesn't bark at the postman. Every few years something comes up your stairs at night, something large, and stops outside the door, and there's a kind of conversation, very low, and it goes away again.\n\nYou buy him a good collar. He's going to need one that lasts." },
    { label:"Find out how long he's been eleven.", hint:"Perception. The man before you had a father. The father had a photograph.",
      check: self("perception", 5),
      success:{ text:"There's Admiral on a beach, with a man in a straw hat. There's Admiral next to a cannon. In the town museum there's a painting of a siege, and at the bottom, near the left-hand corner, a brown dog's looking out of the picture as if it was a window.\n\nYou take him home. You feel that you've been given a very important job. He wants his dinner.", effects:{ stats:{ perception:4, tether:2 }, flags:{ add:["yb_admiral"] } } },
      failure:{ text:"You follow him for a week. He goes to the butcher's, the park, and a certain lamp post. At the end of the week he sits down and waits for you to catch up.\n\nHe's got a look on his face that you've seen on sergeants. You carry your own lead home.", effects:{ stats:{ tether:2, cunning:1 }, flags:{ add:["yb_admiral"] } } } },
    { label:"Take him with you to work.", effects:{ stats:{ vitality:2, renown:2, tether:1 }, kill:{ rank:2, size:1 }, flags:{ add:["yb_admiral"] } },
      text:"At the first {{rift}} he sits down in front of it and scratches his ear. Nothing comes out. After an hour you go in to see why. They're all at the far end, pressed up against the wall.\n\nYou get a reputation. He gets a sausage. It's how you both like it." },
  ],
}),
years("ascended", 7)({
  id:"yb_sergeant",
  title:"Sergeant Kemble's Yard",
  text:"There's a yard behind the bus station where an old woman teaches people to fight with a broom. She's got no {{gift}}. Her name's Oda Kemble, she was a sergeant, and it says NO MAGIC on the gate.\n\nYou go in for a laugh. You're {{a r2}}. She hits you thirteen times before you can get your hands up.\n\n\"You've been letting it do the work,\" says Sergeant Kemble. \"Six o'clock tomorrow. Bring a broom.\" You go for seven years.",
  choices:[
    { label:"Do every single thing she tells you.", effects:{ stats:{ vitality:3, willpower:2 } },
      text:"You sweep the yard for the whole of the first year. In the second she lets you hold the broom the other way up.\n\nThe day you finally hit her, she looks at the mark on her sleeve and sits down on a bucket and laughs until she has to take her teeth out. \"Go on, then,\" she says. \"Shut the gate behind you.\"" },
    { label:"Cheat. Use your {{gift}}, just a little, when she isn't looking.", hint:"Cunning. She was a sergeant for forty years.",
      check: self("cunning", 6),
      success:{ text:"It takes her until the seventh year to catch you. You've never seen anybody so pleased. \"All this TIME?\" she says.\n\nShe makes you show her how, slowly. She writes it on the gate, under NO MAGIC: UNLESS I DON'T NOTICE.", effects:{ stats:{ cunning:4, essence:2 } } },
      failure:{ text:"She puts down the broom. \"Oh, dear,\" says Sergeant Kemble, sadly, and she goes indoors, and doesn't come out again until you've gone.\n\nThe gate's shut the next morning. It's shut every morning. You can hear them all in there, at six, sweeping.", effects:{ stats:{ cunning:1, willpower:-2, tether:-1 } } } },
    { label:"Bring her the ones that nobody else can teach.", effects:{ stats:{ tether:2, renown:3 }, org:{ grow:1 } },
      text:"You bring her a boy who bites. You bring her a girl who's only ever been praised. You bring her two that the {{houses}} threw out. She looks at each of them for a long time, and gives each of them a broom.\n\nThere are forty people at her funeral that you'd trust with your life. They sweep the road in front of the car." },
  ],
}),
years("ascended", 6)({
  id:"yb_thursday",
  title:"Your Move",
  text:"On Thursdays you play chess in the park with a man called Anton Reyes. He's a plumber. He's no good. Neither are you.\n\nOne Thursday there's a younger man on his side of the board, with his eyes. \"Dad says that it's your move,\" he says. \"He said to say he was winning.\"\n\nYou both look down at the board. He wasn't.",
  choices:[
    { label:"Let the son win it for him.", effects:{ stats:{ tether:3, cunning:1 } },
      text:"It's harder than winning. You have to give away a rook as if you'd forgotten about it. He writes the score down on the back of his hand, to tell the hospital.\n\nHe comes the next Thursday, too. After six years there's a girl of five with him, who climbs up on the bench and beats you in nine moves, and nobody has let her." },
    { label:"Play properly. Anton would know.", hint:"Perception. You've never once really tried.",
      check: self("perception", 4),
      success:{ text:"You see it, all of a sudden, the whole board, as if somebody had lit it from underneath. You win in four.\n\n\"He said you'd do that, one of these days,\" says the son. He gives you an envelope. It's got ten in it, and a note: ABOUT TIME. You've never been able to look at a street the old way since.", effects:{ stats:{ perception:4, willpower:1 } } },
      failure:{ text:"You lose. You try as hard as you've ever tried at anything, and a young man who doesn't know how the horse goes beats you with it.\n\n\"Dad's going to be unbearable,\" he says. He is. He's unbearable for five more years.", effects:{ stats:{ tether:3 } } } },
    { label:"Leave the board as it is.", effects:{ stats:{ willpower:3, tether:-1 } },
      text:"You ask the park to put a glass box over it. You still go on Thursdays. You sit on your side.\n\nPeople start to leave things on the other side: a sandwich, a scarf, a pipe wrench. There's a rumour that the game's about something. Two armies once agreed not to fight until somebody had moved." },
  ],
}),

/* ======================== YEARS, PARAGON ======================== */
years("transcendent", 40)({
  id:"yb_asleep",
  title:"They've Built A House Round You",
  text:"You sat down under a tree because you were tired. That's the last thing you remember.\n\nThere isn't a tree now. There's a roof. Somebody has built a small house round you, with a door, and curtains. There's a bird's nest in your left hand, with two eggs in it. On the wall there's a box with a slot: FOR THE UPKEEP OF THE SLEEPER.\n\nA boy with a broom is staring at you with his mouth open. \"You're not supposed to do that,\" he says. It has been forty years.",
  choices:[
    { label:"Put a finger to your lips, and shut your eyes again until the eggs hatch.", effects:{ stats:{ tether:4, willpower:3, essence:3 } },
      text:"He doesn't tell anybody. He comes every day, and he sweeps, and he whispers the news to you: who's married, who's got a new cow.\n\nThey hatch in May. When the last one's gone you get up, and put some money in the box, and leave by the window. The village still has a sleeper. He's a very good likeness, and he's made of wax, and the boy's in charge of him." },
    { label:"Ask him what you've missed.", effects:{ stats:{ cunning:3, perception:2, renown:1, essence:3 } },
      text:"He thinks about it hard. \"There was a flood,\" he says. \"There was a war, but it didn't come here, because of you. They saw you through the window, and went round.\" He counts on his fingers. \"We won the cup.\"\n\nYou've never done as much good in your life. You did it with your mouth open. They show you the cup." },
    { label:"Get up at once. Forty years! There must be a hundred things on fire.", hint:"Willpower. It might be true.",
      check: self("willpower", 5),
      success:{ text:"There are a hundred and six. You put them out, one after the other, and it takes you three years, and you don't sit down once.\n\nYou've still got the nest. You carried it the whole way, in your left hand. You fought a thing in the hills with the right one, and it didn't lose an egg.", effects:{ stats:{ willpower:3, vitality:2, renown:4, essence:3 }, years:3 } },
      failure:{ text:"You run all the way to the control room. There's nobody there that you know. A young woman looks up at you from the desk, and then at the portrait on the wall, and then at you.\n\n\"We've managed,\" she says. She doesn't mean it unkindly. She gets you a chair, and you find that you don't want to sit down in it.", effects:{ stats:{ willpower:-2, tether:-2, perception:1, essence:3 } } } },
  ],
}),
years("transcendent", 60)({
  id:"yb_village",
  title:"Everybody Knows",
  text:"You take another name, and a small shop, in a town called Pell. You sell nails and string. You wear a cardigan. For sixty years nobody's got any idea who you are.\n\nOne morning you come down to open up, and there's a tray on the step, with a cake on it. The card says HAPPY SIXTIETH, FROM ALL OF US. Under that somebody has written, very small: *you haven't changed a bit, dear.*\n\nIt occurs to you that the whole town has been buying a great deal of string.",
  choices:[
    { label:"Say nothing. Open the shop.", effects:{ stats:{ tether:6, essence:3 } },
      text:"\"Morning, Mr. Brown,\" says the baker. Your name wasn't Brown yesterday. You've never been able to remember what you'd told them, and it seems that they've been taking turns to guess.\n\n\"Morning,\" you say. \"String?\" He buys six balls. He's got a whole room of it, you find out later. They all have." },
    { label:"Ask them what gave you away.", hint:"Perception. You thought that you'd been so careful.",
      check: self("perception", 4),
      success:{ text:"They look at each other. It was the first week, says the baker. There was that runaway cart, and you'd stopped it with your foot, and then you'd pretended to limp.\n\n\"On the wrong side,\" says his wife. You make them tell you everything else. It takes all evening. You've never learned as much about yourself from anybody.", effects:{ stats:{ perception:4, tether:4, essence:3 } } },
      failure:{ text:"\"Gave what away?\" says the baker. He's a terrible actor. The whole street has got its face in its hands.\n\nThey've all decided to protect you, you see. Sixty years, three mayors. They'd stood in front of your shop once with pitchforks, facing outwards, all night, and you'd slept through it.", effects:{ stats:{ tether:5, willpower:1, essence:3 } } } },
    { label:"Leave that night. They aren't safe if they know.", effects:{ stats:{ cunning:2, willpower:2, tether:-5, essence:3 } },
      text:"You leave the keys in the string drawer. You're six miles up the road when you turn round to look at it, and every window in Pell has got a lamp in it.\n\nThey were there to wave. They'd thought that you might go. You walk backwards for a while." },
  ],
}),
years("transcendent", 35)({
  id:"yb_book",
  title:"Fiction",
  text:"You write it all down. It takes you thirty-five years: the {{trials}}, the people, what the dark smelled like. You take it to a publisher under somebody else's name.\n\nHis name's Mr. Lionel Pask. He taps the pages straight on his desk. \"It's very good,\" he says. \"The dead ones are wonderful. I cried on the bus. But nobody's going to believe in the main character.\"",
  choices:[
    { label:"\"What's wrong with the main character?\"", hint:"Willpower. You did ask.",
      check: self("willpower", 5),
      success:{ text:"\"Well, what do they WANT?\" says Mr. Pask. \"They go here, they kill that. Everybody else in the book wants something.\"\n\nYou go home and sit there with the pencil. It takes you a year to write one more page. He rings you up the night he gets it. He doesn't say anything about it for a while. \"Yes,\" he says. \"That'd do it.\"", effects:{ stats:{ willpower:5, tether:3, essence:3 } } },
      failure:{ text:"He tells you. He's got notes. You're cold, it seems, on page forty, and you're smug on page ninety.\n\nYou take the whole thing home and put it in the stove. Then you pull out page forty with your bare hand, and read it, and put it back in.", effects:{ stats:{ willpower:-2, perception:2, tether:-1, essence:3 } } } },
    { label:"Make yourself braver, and taller, and print it.", effects:{ stats:{ renown:7, tether:-2, cunning:2, essence:3 } },
      text:"It sells four million copies. There's a film. The actor comes to see you to ask about the sword, and he's so tall, and he's so sure.\n\nYou see children in the street, being you. One of them does it much better than the others. She's sitting on a wall with her head down, not saying anything. The rest of them have told her that she's playing it wrong." },
    { label:"Take yourself out of it. Leave only the others.", effects:{ stats:{ tether:6, renown:-2, perception:1, essence:3 } },
      text:"It's four hundred pages of people being saved by nobody. A hand comes into the sentence, and then it goes out again. Mr. Pask prints two hundred copies and thinks that he's mad.\n\nPeople find each other because of it. There's an old man who says, that's my mother, on page six. They have a picnic every year. You go. You tell them that you're a fan." },
  ],
}),

/* ========================= YEARS, ARCHON ========================= */
years("supreme", 300)({
  id:"yb_parrot",
  title:"The Last One Who Speaks It",
  text:"One morning you say something out loud, and nobody understands it. It's the language that you grew up with. You've been speaking it to the clerks for years, it turns out, and they've been guessing.\n\nMr. Finch's great-granddaughter looks into it for you. There's one other speaker left alive. It lives in a monastery, in the mountains. It's a hundred and four, and it's a parrot.\n\nIt looks at you with one eye. \"Shut that bloody door,\" it says, in your mother's accent.",
  choices:[
    { label:"Shut the door. Pull up a chair.", effects:{ stats:{ tether:7, willpower:1, essence:3 } },
      text:"It used to belong to a sailor's widow. It's got about four hundred words, and most of them are about soup, and weather, and who's a silly girl, then.\n\nYou go up every month. You talk about soup. When it dies you're the only one left, and you find that you've started telling clerks to shut that bloody door, and that they all do it, and that some of them have begun to say it to each other." },
    { label:"Teach it to a school. All of it, from the beginning.", hint:"Cunning. Nobody learns a language because it's sad.",
      check: self("cunning", 5),
      success:{ text:"You start with the swearing. By Friday there's a queue.\n\nIn a hundred years they're writing love letters in it, and getting the endings wrong, in a way that you slowly realise isn't wrong any more. A girl tells you that you talk like an old book. She says it in your own language. You could kiss her.", effects:{ stats:{ cunning:3, tether:5, renown:4, essence:3 } } },
      failure:{ text:"Forty come, and then twelve, and then one. He's called Emil, and he comes for six years, and he's got no ear for it at all.\n\nHe asks for it to be read at his funeral. You're the only one there who knows that he's asked, in perfect seriousness, for a hot soup and a following wind.", effects:{ stats:{ tether:3, willpower:1, essence:3 } } } },
    { label:"Let it go. You've got a city to run.", effects:{ stats:{ willpower:4, perception:1, tether:-4, essence:3 } },
      text:"\"Goodnight, my duck,\" says the parrot, when you're at the door.\n\nThat's what it was. That's what she used to say. You'd had it on the tip of your tongue for a thousand years." },
  ],
}),
years("supreme", 200)({
  id:"yb_wall",
  title:"Somebody's Been Fixing Your Wall",
  text:"Every spring you walk round the walls of your {{fort}} and look for cracks. It takes a week. You've done it for two hundred years.\n\nFor the last thirty there haven't been any. Somebody has been round before you. The mortar's still wet, here and there, and it's better than yours.\n\nThis year you go a week early. There's a ladder. On the ladder there's a very small, very old thing with too many hands, out of the dark, with a bucket. It sees you, and it freezes. It's got mortar on its nose.",
  choices:[
    { label:"Hold the ladder.", effects:{ stats:{ tether:4, perception:2, renown:-1, essence:3 }, flags:{ add:["yb_mason"] } },
      text:"It finishes the row. It shows you, with four of the hands, how to put the edge of the trowel in. It's been cold out there, you gather, and it's seen the lamps. It thought that if the wall was good enough, somebody might ask who'd built it.\n\nYou ask who built it. It takes its hat off. It hasn't got a hat. It does the thing with its hand, though." },
    { label:"Ask how many of them there are, out there, looking at the lamps.", hint:"Willpower. You've got forty thousand people who lost somebody to things like that.",
      check: self("willpower", 5),
      success:{ text:"There are six hundred. They've got their own buckets.\n\nIt takes you the rest of the century to get forty thousand people to agree, and you do it door by door. On the first night they come in through the gate in a long line, holding on to each other, with their heads down. A baker comes out and gives the first of them a roll. It's the longest silence you ever stood in.", effects:{ stats:{ willpower:5, tether:5, renown:3, essence:3 }, flags:{ add:["yb_mason"] } } },
      failure:{ text:"You ask it wrong. You're {{a r4}}, and you've got a sword on, and it's a very small thing on a ladder. It drops the bucket and runs.\n\nThere are cracks again, the next spring. You fill them in yourself. You leave a lamp out, and a roll, and in the morning the roll's still there.", effects:{ stats:{ willpower:-2, tether:-1, perception:1, essence:3 } } } },
    { label:"Kill it. It knows where every stone is.", effects:{ stats:{ vitality:2, cunning:1, tether:-4, essence:3 }, kill:{ rank:3, size:1 } },
      text:"It doesn't fight. It puts four of its hands over its head, and with the other two it holds the bucket up, so as not to spill it.\n\nYou were right to do it. You've got a whole city behind that wall. The bit that it was working on is the only bit that's still standing, nine hundred years later." },
  ],
}),

/* ================ OTHER ANSWERS TO THE FIRST ORDEAL ================ */
answer({
  id:"or_song_soup",
  title:"Page Sixty-One",
  text:"You've bought an old cookery book from a stall in the lower {{fort}}, for the pictures. On page sixty-one there's a recipe for soup, and above the recipe there's a story.\n\nIt's your {{trial}}. It's got the place right, and the weather. There's a stranger in it who could have got away, it says, and who stayed for somebody else. When it was over they were hungry, and this is what they ate.\n\nYou don't remember any soup. But it's got a stain on it, just there, at the bottom of the page, in the shape of a hand. You put your hand on it.",
  choices:[
    { label:"Make the soup.", effects:{ stats:{ tether:3, vitality:2 } },
      text:"It's onions, mostly. You eat it standing up at the stove, and halfway down the bowl you've got ash on your face, and somebody's elbow in your ribs, and somebody laughing, and it's morning, and you're all alive.\n\nThen it's just onions. You make it every year on that day. You always make too much." },
    { label:"Find out who wrote it down.", hint:"Perception. There's a name inside the cover.",
      check: self("perception", 5),
      success:{ text:"It was the smallest one. The one that you'd carried. She lived to be ninety, and she kept an inn, and she had it painted on the sign: a person walking the wrong way.\n\nThe inn's still there. You sit under the sign for a long time. The landlord brings you a bowl, and says it's on the house, he doesn't know why, it's a rule.", effects:{ stats:{ perception:3, tether:3 } } },
      failure:{ text:"The name's been cut out, for the stamp on the back. There's a square hole there. You can see through it to page one.\n\nPage one says: FOR WHOEVER IT WAS.", effects:{ stats:{ tether:3 } } } },
    { label:"Sell it to a museum. It must be worth a fortune.", effects:{ stats:{ cunning:2, renown:2, tether:-1 } },
      text:"It is. They put it in a glass case, open at page sixty-one, with a light on it. You buy a good coat.\n\nYou go to see it once. There's a card next to it: *The stain is thought to be soup.*" },
  ],
}),
answer({
  id:"or_song_statue",
  title:"The Wrong Nose",
  text:"There's a statue on Rope Street that everybody walks past. It's very old. It's a person looking back over their shoulder. People touch its foot for luck, and the foot's worn down to a stump.\n\nToday it's raining, and you've stopped underneath it to do up your lace. You look up. You know that coat. It's got the tear in the sleeve, from the last hour of your {{trial}}.\n\nThey've given you somebody else's nose.",
  choices:[
    { label:"Ask the man with the flower stall who it is.", effects:{ stats:{ tether:2, renown:1, cunning:1 } },
      text:"\"That's Old Come-Back,\" he says. \"When you've left something behind, you touch the foot. It works, too. I got my wife back.\" He looks at you, and at it. \"You've got a look of somebody,\" he says.\n\n\"I get that a lot,\" you say. He gives you a carnation. You leave it on the stump." },
    { label:"Come back at night with a chisel, and fix the nose.", hint:"Cunning. There's a policeman on Rope Street.",
      check: self("cunning", 5),
      success:{ text:"It takes two hours. You've got a hand mirror and a torch in your teeth. It's quite a good likeness. It's perhaps a little kind.\n\nIn the morning there's a crowd, and a priest. You read in the paper that it's a miracle. The policeman held the ladder. He'd left something behind once, too, he said.", effects:{ stats:{ cunning:3, renown:2, perception:1 } } },
      failure:{ text:"It comes off in your hand. The whole nose.\n\nYou stand there on a ladder, in the dark, with your own nose in your hand, and somebody shines a light on you. You're fined for damage to a monument. \"No respect,\" says the magistrate.", effects:{ stats:{ renown:-1, tether:2, cunning:1 } } } },
    { label:"Touch the foot.", hint:"You did leave something behind.", effects:{ stats:{ willpower:3, tether:1 } },
      text:"It's cold and wet, and it fits your palm as if it'd been made for it. You stand there with your eyes shut, in the rain, and you say the name of the one that you couldn't carry.\n\nNothing happens. But a week later you find a button in your coat pocket, a brass one, very old. You know whose it is. It was the one that was always coming loose." },
  ],
}),
answer({
  id:"or_left_play",
  title:"The Part Nobody Wants",
  text:"The school on Rope Street does the same play every winter. It's about a {{trial}}. It takes you two scenes to see that it's yours.\n\nThere's a stranger who gets away. All of the others are left there in the dark, and they've got a song. Then the stranger's got one line, at the very end, on the far side of the stage. The line is: \"I couldn't.\"\n\n\"Nobody ever wants to be the stranger,\" whispers the woman next to you. \"My Toby got it this year. He cried.\"",
  choices:[
    { label:"Go and find Toby afterwards.", effects:{ stats:{ tether:3, willpower:1 } },
      text:"He's behind the curtain with his hat in his hands. You get down so that you're the same height. You tell him that he said it right. You tell him that there's a bit that they always leave out: the stranger looked back the whole way.\n\n\"Is that true?\" says Toby. The next night he does it walking backwards. You could have heard a pin drop." },
    { label:"Ask the teacher who wrote it.", hint:"Perception. Somebody was there. Somebody got out, to tell it.",
      check: self("perception", 5),
      success:{ text:"It's six hundred years old, says the teacher, and it isn't finished. There's a last page. They don't do it, because it's odd.\n\nOn the last page one of the ones in the dark says: \"Did they get out?\" And another one says: \"Yes. One did.\" And they all cheer.", effects:{ stats:{ perception:3, tether:3, willpower:1 } } },
      failure:{ text:"\"It's traditional,\" says the teacher. She's looking for a lost angel. \"I think that it's meant to teach them something. We've never been sure what.\"\n\nYou hold the door for forty children in sheets. They're all singing it. They sing it all the way down the road.", effects:{ stats:{ tether:1, willpower:-1 } } } },
    { label:"Leave before the end.", effects:{ stats:{ cunning:1, willpower:1, tether:-2 } },
      text:"You've got as far as the coats when you hear it, small and clear, through two doors. \"I couldn't.\"\n\nThen they all clap. You put on the wrong coat. You don't notice until you're home. There's a programme in the pocket, and somebody has underlined Toby." },
  ],
}),
answer({
  id:"or_left_bones",
  title:"Do You Know This Belt",
  text:"They've dug up something under the new tram line, and somebody at the museum thinks that {{a r1}} should have a look. Her name's Dr. Farida Moss, and she's got mud up to her knees.\n\nThere are nineteen of them. They're sitting in a ring, a thousand years old, with their arms round each other. You know the place. You know the belt on the third one. It was too big for him. He'd made an extra hole in it with a nail.\n\n\"There's a gap,\" says Dr. Moss. \"Look. Between these two. They've left room for somebody.\"",
  choices:[
    { label:"Sit down in the gap.", hint:"Willpower. It's just the right size.",
      check: self("willpower", 5),
      success:{ text:"Dr. Moss starts to say something, and then she doesn't. You sit there with a dead arm round your shoulders. It isn't heavy. It's quite a friendly sort of weight.\n\nYou tell them how it came out. You tell them about trams. When you get up, she's drawing it, very fast, with tears running down her nose, and she draws the gap with you in it.", effects:{ stats:{ willpower:3, tether:4 } } },
      failure:{ text:"You get as far as bending your knees.\n\n\"Are you all right?\" says Dr. Moss. You tell her that it's a burial custom. You tell her that it's quite common. She writes that down, and it's in all the books now.", effects:{ stats:{ willpower:-1, cunning:2, tether:-1 } } } },
    { label:"Tell her his name. The one with the belt.", effects:{ stats:{ tether:3, renown:1 } },
      text:"She doesn't ask you how you know. She's worked with {{r1s}} before. She writes it on a label, and ties it round what's left of his wrist, and says \"Next?\"\n\nYou know eleven of them. It bothers you that you don't know the other eight. You'd only been there for four days. She gives those ones numbers, and you go home, and lie awake, and try." },
    { label:"Say that you've never seen any of it before.", effects:{ stats:{ cunning:2, tether:-3 } },
      text:"\"Oh, well,\" says Dr. Moss. \"It was worth a try.\" She pulls the sheet up over them, gently, as you would with children.\n\nThe tram line opens in the autumn. It goes round. There's a kink in it, just there, that nobody's ever been able to explain to the passengers, and it makes everybody lean." },
  ],
}),
    ],

    patch() {
      for (let i = EVENTS.length - 1; i >= 0; i--) if (RETIRED.includes(EVENTS[i].id)) EVENTS.splice(i, 1);
      const add = (id, ...texts) => { const e = EVENTS.find(x => x.id === id); if (e) (e.variants ??= []).push(...texts); };
      add("ms_third",
        "There's a hole in the ice on Lake Asher, and it isn't water at the bottom of it. The fishermen have put a barrier round it, and a sign that says THIN.\n\nIt's {{a well}}. The {{trial}} down there is a Third. If you come up again you'll be {{a r3}}, and there are about seven of those in the whole world. Most of the people who go down one of these don't come up. Everybody knows that. One of the fishermen offers you his gloves.",
        "You've been having the same dream for a month: a staircase, going down, with a light left on. This morning you turn a corner in the {{farside}} and there's the staircase.\n\nIt's {{a well}}, and there's a Third {{trial}} at the bottom of it. You could be {{a r3}} by the end of the week. You could be a name on a wall. Somebody has left the light on.");
      add("st_fourth",
        "It's in the middle of a cornfield, and the corn has grown away from it in a perfect ring. You've had to take a bus to get here. The driver wouldn't go any further than the gate.\n\nA Fourth {{trial}}. Three people have come back from one, that anybody knows of. They're the {{r4s}}. You've met one. She could never tell you what she'd done down there. She'd just say that it was long. The corn's all leaning the same way: out.");
    },
  });

  /* ---------- "The Years Between" says something new each time ----------
     Its choices (js/modules/pacing.js) carry {quiet answer 1} to 3. */
  const QUIET = {
    1: ["Every morning, the same yard, the same hour. You outlive three training dummies and one instructor.",
        "You swim across the harbour and back before breakfast. The ferry captains set their watches by you. One winter there's ice, and you go through it like a spoon through a crust.",
        "You take your sword to a new smith, because the old one has died, and the new one looks at it and says that her grandfather made it. She doesn't charge you. She just wants to hold it for a minute.",
        "You climb the same hill each day with a stone on your shoulder. After some years there's a second hill at the top, and people have started having picnics on it.",
        "You teach yourself to fight left-handed, and then in the dark, and then in the bath. The bath's the hardest. You have to have the ceiling downstairs done twice."],
    2: ["Birthdays. Funerals. A roof that needed fixing. You're there for more of them than anyone expected of you.",
        "Somebody's boy won't eat. Somebody's gran wants to see the sea. You haven't got any power for that. You've got a boat, though, and you can cook an egg.",
        "You're a witness at nine weddings. At the ninth the bride's mother says that you were at hers. You were. You're wearing the same coat.",
        "You learn sign language for a neighbour's daughter, and you're slow at it, and she's very patient. She gives you a name in it. It takes you a year to find out that it means \"late\".",
        "You sit with a lot of people at the end. You get good at it. It's mostly holding the glass, and not looking at the clock."],
    3: ["You sit with your own {{core}} until you can tell its moods apart. It has more of them than you do.",
        "You put your hand on the bark of the same tree every day, to feel how slowly a thing can be alive. It takes you most of ten years. You're a little proud, and the tree isn't.",
        "You find out that your {{gift}} hums, very quietly, in the key of a fridge. Once you've heard that, you can hear everybody's. You stop going to parties for a while.",
        "You go down into the cellar without a lamp and stay there until you can see. What you can see, in the end, is mainly the cellar. It's a start.",
        "You write to an old {{r3}} who's supposed to know about these things. She writes back, after six years, on a postcard: STOP TRYING SO HARD. You stop. She was right, and you're furious."],
  };
  Hooks.on("text", (str, s) => {
    const m = /^\{quiet answer (\d)\}$/.exec(str ?? "");
    if (!m || !s) return str;
    const said = (s.quietSaid ??= {}), list = QUIET[m[1]];
    const i = (said[m[1]] ??= 0) % list.length;
    said[m[1]]++;
    return Lexicon.text(list[i]);
  });
  /* Two empty stretches in one rank are enough. The next Well turns up, and
     so much time has trained you up to what it asks for. */
  Hooks.on("choose", (s, ev, c) => {
    if (ev.id !== "quiet_years" || c.effects?.seek || (s.quiet?.[s.chapter] ?? 0) < 2) return;
    const offer = EVENTS.find(e => Engine.isOffer(e) && !e.requires?.overreach && (e.chapter === s.chapter || e.requires?.chapter?.includes(s.chapter)) &&
      Engine.meets(s, { ...e.requires, stats: undefined }));
    if (!offer) return;
    for (const [id, r] of Object.entries(offer.requires?.stats ?? {}))
      if (r.min != null) s.stats[id] = Math.max(s.stats[id] ?? 0, Engine.clampStat(id, r.min, s));
    s.pending = offer.id;
  });

  /* ---------- the answer to your First Ordeal changes with each life ---------- */
  const TURNS = { cq_the_song: ["cq_the_song", "or_song_soup", "or_song_statue"], cq_the_archive: ["cq_the_archive", "or_left_play", "or_left_bones"] };
  const KEY = "fatelegacy.between";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
  Hooks.on("effects", s => {
    for (const q of s.queue ?? []) {
      const list = TURNS[q.id];
      if (!list || q.turned) continue;
      q.turned = true;
      if (s.seed != null) continue;      // the daily life is the same for everyone
      const seen = read(), n = seen[q.id] ?? 0;
      try { localStorage.setItem(KEY, JSON.stringify({ ...seen, [q.id]: n + 1 })); } catch {}
      q.id = list[n % list.length];
    }
  });
})();
