/* =============================================================
   THE QUIET YEARS
   Scenes for the time between two Nightmares, and the people who are
   in it. Every scene here happens once per life. Many of them come
   back: what you did for someone decides what they say to you forty
   or four hundred years later.

   The cast is drawn when a life begins and kept on the state:
     s.cast = { home, homeRole, mate, kid, clerk }
       home   who you had before the Spell (depends on the Origin)
       mate   the Awakened you are paired with
       kid    a boy you meet on the roof of a bus
       clerk  the night dispatcher who reads you your calls
   Text placeholders: {home} {homeRole} {mate} {kid} {clerk}, and
   {?flag:shown if you have it|shown if not} for a line that depends on
   an earlier choice. Neither works in a choice's label.
   See docs/content/quiet-years.md.
   ============================================================= */
(() => {
  const HOME = {
    names: ["Marta", "Ilse", "Rosalind", "Yewande", "Noor", "Beatriz", "Hanne", "Suda"],
    role: { outskirts:"your older sister", evacuee:"the woman who raised you in the tents", citadel:"your mother",
            sworn:"your aunt", clan:"the nurse who raised you" },
  };
  const MATE = ["Dagny Roth", "Lucia Ferrant", "Achieng Oduya", "Wren Castellan", "Milla Sorokin", "Teodora Pike"];
  const KID = ["Pavel", "Mateo", "Dune", "Isko", "Callum", "Remy", "Bao", "Tomas"];
  const CLERK = ["Mr. Abbot", "Mr. Quill", "Mr. Osei", "Mr. Lindqvist", "Mr. Farrow"];

  const pick = a => a[Math.floor((typeof Rng === "undefined" ? Math.random() : Rng.next()) * a.length)];

  function roleOf(origin) {
    const o = String(origin);
    for (const k of Object.keys(HOME.role)) if (o.includes(k)) return HOME.role[k];
    if (/camp|evac/.test(o)) return HOME.role.evacuee;
    if (/sworn|house/.test(o)) return HOME.role.sworn;
    return HOME.role.outskirts;
  }
  const cast = s => s.cast ??= { home: pick(HOME.names), homeRole: roleOf(s.origin), mate: pick(MATE), kid: pick(KID), clerk: pick(CLERK) };

  /* The people of your first years grow old at the ordinary speed, so their
     scenes need to know roughly how old you are. */
  function ageFlags(s) {
    const y = Math.floor(s.ageDays / 365), f = s.flags;
    const set = (flag, on) => { const i = f.indexOf(flag); if (on && i < 0) f.push(flag); if (!on && i >= 0) f.splice(i, 1); };
    for (const n of [35, 40, 60, 70, 80, 100, 150, 220]) { set("under_" + n, y < n); set("past_" + n, y >= n); }
    /* The boy from the bus needs time to grow up. */
    if (f.includes("qy_kid")) s.cast.busAge ??= y;
    set("qy_kid_grown", s.cast?.busAge != null && y - s.cast.busAge >= 7);
  }

  /* The first text that names {home} also says who she is, unless it already
     does. A card can be drawn twice on screen, so that text is remembered. */
  function introduce(str, c, s) {
    if (!/\{home\}/.test(str)) return str;
    /* Again when it has been a while: a name on its own is nobody. */
    const key = str.slice(0, 80), now = s.eventCount ?? 0, lately = c.homeTold && now - (c.homeAt ?? 0) < 8;
    if (c.homeTold !== key && lately) { c.homeAt = now; return str; }
    c.homeTold = key; c.homeAt = now;
    if (/\{homeRole\}/i.test(str)) return str;
    return str.replace(/\{home\}(?!')([.,;:?!]?)/, (_, end) => `{home}, {homeRole}${end || ","}`);
  }

  function fill(str, s) {
    if (!str || !s || str.indexOf("{") < 0) return str;
    const c = cast(s), cap = t => t[0].toUpperCase() + t.slice(1);
    str = introduce(str, c, s);
    str = str
      .replace(/\{home\}/g, c.home).replace(/\{homeRole\}/g, c.homeRole).replace(/\{HomeRole\}/g, cap(c.homeRole))
      .replace(/\{mateFirst\}/g, c.mate.split(" ")[0]).replace(/\{mate\}/g, c.mate)
      .replace(/\{kid\}/g, c.kid).replace(/\{clerk\}/g, c.clerk);
    /* After the names, so that only {{lexicon}} tokens can be left inside. One
       pass opens the innermost brackets, so go on until nothing changes. */
    const asked = /\{\?(\w+):((?:\{\{[^{}]*\}\}|[^|{}])*)\|((?:\{\{[^{}]*\}\}|[^{}])*)\}/g;
    for (let before = null; before !== str;) { before = str; str = str.replace(asked, (_, flag, yes, no) => s.flags.includes(flag) ? yes : no); }
    return str;
  }

  Hooks.on("newRun", s => { cast(s); ageFlags(s); });
  Hooks.on("draw", s => ageFlags(s));
  Hooks.on("effects", s => ageFlags(s));
  Hooks.on("text", (str, s) => fill(str, s));
  Hooks.on("death", s => { s.cause = fill(s.cause, s); });

  /* What became of the people of this life (js/modules/afterwards.js): the
     first line that is true. Past a hundred and fifty years they are long
     dead, and it is what they left behind that is told. */
  const AFTER = [
    ["qy_kid_lead", "{kid} read out your name, at the depot, to the new ones. He told them about a bus, and a roof. He was sixty, and he did the voice that you'd done.", "At the depot they still give the youngest one the seat at the front of the bus. Nobody remembers why. There was a boy called {kid}, once, on a roof."],
    ["qy_mate_saved", "{mate} came with her own chair, and sat outside your door until it was over. She wouldn't have it that you'd gone. \"Late,\" she said. \"They'll be late.\"", "There's a woman in the hills with {mate}'s nose, who can't pass a staircase without counting the steps. She thinks that it's just her."],
    ["qy_mate_dead", "They put you next to {mate}. It took somebody a whole day in the basement to find out where she was.", "They put you next to {mate}. The stone was so worn that they had to do it by feel."],
    ["qy_list", "{clerk} had kept the list. He wrote one more line on it, and the time, and he put the phone down very gently, as if you might still be on the other end.", "There's a list on the wall of the control room, behind glass. The last line's a different colour. New clerks are told to read all of it, on their first night, before they touch the phone."],
    ["qy_merrow_ally", "Inspector Merrow stamped your licence. She stamped it *returned*. It ought to have been *lapsed*, and she looked at that for some time, and left it.", "The licensing board has got one file that it won't throw away. There's a letter in the front of it, in a plastic sleeve, about a man who whistled."],
    ["qy_cook", "Bettany Rusk had known since the Tuesday. She'd made too much of everything, and she'd set the table for all of them.", "They still teach it at Bettany Rusk's school, in a kitchen, with the lights off: how to listen for a kettle before it knows that it's a kettle. There's an empty hook by the door, for your coat."],
    ["qy_home_sink", "{home} washed your cup, and dried it, and put it at the back of the cupboard, where nobody would use it by mistake.", "There's a cup in a museum, in a case with a lot of better things. The card says *domestic, use unknown*. It was {home}'s."],
    ["qy_home_truth", "{home} let the phone ring for a week. She'd told you to ring her after, every time, whatever hour it was. She wanted to be sure.", null],
  ];
  Hooks.on("afterwards", s => {
    if (s.rank < 1) return null;
    const late = s.ageDays / 365 > 150;
    const row = AFTER.find(r => s.flags.includes(r[0]) && r[late ? 2 : 1]);
    return row ? row[late ? 2 : 1] : null;
  });

  /* A personal check: the odds depend on the moment, not on how large the
     attribute has grown. need 4 is 70%, 5 is 60%, 6 is 50%. */
  const self = (stat, need) => ({ stat, dc: need, dcSelf: true });

  Pack.add({
    id: "quiet-years",

    achievements: {
      qy_list:     { name:"Every Call On The List", desc:"The night dispatcher kept a record of every time you picked up." },
      qy_kid_lead: { name:"The Boy On The Bus", desc:"Someone you pulled off a roof grew up to pull others off theirs." },
      qy_wall_held:{ name:"Thirteen Days", desc:"Built something in your sleep, and lived long enough to learn what it was for." },
    },

    events: [
/* ============================ AWAKENED ============================ */
{
  id:"qy_clerk", chapter:"awakened", weight:60, once:true, days:12,
  requires:{ flags:{ none:["past_40"] } },
  title:"The Man Who Reads The Addresses",
  text:"Every call you get at night comes from the same voice. It reads out an address, a grade and an estimated time of arrival, and hangs up.\n\nTonight there is a pause after the address. \"You answered eleven of these in a row,\" the voice says. \"Nobody answers eleven. I wanted to know if you were a recording.\"\n\nHis name is {clerk}. He is fifty, he works in a basement across the city, and he can hear that you are eating something.",
  choices:[
    { label:"Ask him what he eats down there.", effects:{ stats:{ tether:1, cunning:1 }, flags:{ add:["qy_clerk_friend"] } },
      text:"Soup, from a flask, at three in the morning. His wife makes too much of it on Sundays.\n\nAfter that he always gives you the address first, then the soup. You learn a lot about lentils. On bad nights he stays on the line until you are back at your door." },
    { label:"Tell him to grade the next one properly.", hint:"Cunning. You have a scar from the last \"small one\".",
      check: self("cunning", 5),
      success:{ text:"Silence. Then paper moving. \"The grades come down from the fourth floor,\" he says. \"I only read them. But I can tell you which ones the fourth floor argued about.\"\n\nHe does, from then on. Twice it is the reason you go in by the back.", effects:{ stats:{ perception:3 }, flags:{ add:["qy_clerk_friend"] } } },
      failure:{ text:"\"I only read them,\" he says, and hangs up. From then on you get the address, the grade and the time, in that order, in a voice like a train announcement.", effects:{ stats:{ willpower:1 }, flags:{ add:["qy_clerk_cold"] } } } },
    { label:"Say nothing, and go and do the job.", effects:{ stats:{ willpower:2 }, flags:{ add:["qy_clerk_cold"] } },
      text:"You put your boots on with the phone against your shoulder. He listens to that for a moment.\n\n\"Right,\" says {clerk}. \"Good night, then.\"\n\nHe does not try again for years." },
  ]
},
{
  id:"qy_dinner", chapter:"awakened", weight:60, once:true, days:14,
  requires:{ flags:{ none:["past_40", "qy_home_gone"] } },
  title:"A Place At The Table",
  text:"{HomeRole} has laid three places. One for {home}, one for you, and one because she miscounted and did not want to admit it.\n\nShe watches you cut your food. You are holding the knife the way you hold a knife at work, and neither of you mentions it. The neighbours came by earlier to look at you through the window.\n\n\"So,\" says {home}. \"What is it like?\"",
  choices:[
    { label:"Tell her all of it, including the part with the teeth.", effects:{ stats:{ tether:2, willpower:1 }, flags:{ add:["qy_home_truth"] } },
      text:"It takes until midnight. {home} does not interrupt. When you finish she gets up, takes the third plate back to the cupboard, and stands there with her hand on the door of it.\n\n\"You ring me after,\" she says. \"Every time. I don't care what hour.\"\n\nYou say you will." },
    { label:"Tell her it is mostly paperwork.", hint:"Cunning. She has known you a long time.",
      check: self("cunning", 6),
      success:{ text:"You do the voice of the man from the licence office. She laughs until she has to put her fork down.\n\nShe believes you. She sleeps well that night, in the next room, and you lie awake listening to it.", effects:{ stats:{ cunning:2, tether:1 }, flags:{ add:["qy_home_lied"] } } },
      failure:{ text:"\"Paperwork,\" says {home}. She reaches over and turns your wrist to the light. The marks go most of the way round.\n\n\"All right,\" she says. \"Eat.\"", effects:{ stats:{ tether:1, willpower:-1 }, flags:{ add:["qy_home_truth"] } } } },
    { label:"Get under the sink. It has been dripping since you arrived.", effects:{ stats:{ vitality:1, tether:1 }, flags:{ add:["qy_home_sink"] } },
      text:"The pipe comes off in your hand like bread. You had forgotten to be careful. Water goes everywhere, and {home} stands in it in her socks, laughing, telling you to turn the tap off, turn the TAP off.\n\nYou buy her a new sink. She keeps the bent pipe on the windowsill and shows it to people." },
  ]
},
{
  id:"qy_partner", chapter:"awakened", weight:60, once:true, days:16,
  requires:{ flags:{ none:["past_40"] } },
  title:"They Have Given You Someone",
  text:"New rule: nobody goes in alone below a certain grade. Your someone is called {mate}. She is sitting on the bonnet of a police car, eating a sandwich, and she has brought you one.\n\n\"I've had four partners,\" she says. \"Two retired, one's in prison, one I don't talk about. I go left. If you also go left we will have a problem.\"\n\nBehind the tape, something is dragging a bicycle rack slowly up a wall.",
  choices:[
    { label:"Take the sandwich and go right.", effects:{ stats:{ vitality:1, renown:1 }, kill:{ rank:1, size:1 }, flags:{ add:["qy_mate", "qy_mate_trust"] } },
      text:"You go right. She goes left. It takes nine minutes, and at the end the thing is dead and the bicycle rack has come down on a different police car.\n\n\"Same time Thursday,\" says {mateFirst}. The sandwich was egg. It was very good." },
    { label:"Ask about the one she doesn't talk about.", hint:"Willpower. She has asked you not to, more or less.",
      check: self("willpower", 5),
      success:{ text:"She chews for a while. \"He went back for a bag,\" she says. \"Not a person. A bag. I held the door for him.\"\n\nShe folds the paper from the sandwich into a small square. \"So I don't hold doors for bags.\" You tell her that seems fair. After that she tells you most things.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["qy_mate", "qy_mate_trust", "qy_knows_bag"] } } },
      failure:{ text:"\"No,\" says {mateFirst}, and takes the second sandwich back.\n\nShe is excellent at the job. She does not speak to you again until March.", effects:{ stats:{ cunning:1 }, flags:{ add:["qy_mate"] } } } },
    { label:"Tell her you work alone, and prove it.", hint:"Vitality. In front of her, the police and the bicycle rack.",
      check:{ stat:"vitality", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"You are showing off, and it is not looking at the police car. It is looking at you.",
        fatalCause:"Killed showing a new partner that you did not need one." },
      success:{ text:"You are done before she has finished eating. She looks at the thing on the ground, and at you, and at the hand you are hiding behind your back.\n\n\"That's broken,\" she says. \"Come on. I'll drive.\"", effects:{ stats:{ renown:3, vitality:-1 }, kill:{ rank:1, size:2 }, flags:{ add:["qy_mate"] } } },
      failure:{ text:"She has to pull it off you. She does it one-handed. She does not put the sandwich down.\n\n\"Left,\" she says, pointing at herself. \"Right,\" pointing at you.", effects:{ stats:{ vitality:-4 }, kill:{ rank:1, size:1 }, flags:{ add:["qy_mate", "qy_mate_trust"] } } } },
  ]
},
{
  id:"qy_bus", chapter:"awakened", weight:54, once:true, days:14,
  title:"The Boy On The Roof Of The Bus",
  text:"The street has flooded to the windows and there is something long moving about in the water. On the roof of the number nine bus sits a boy of about ten, with a dog on his lap.\n\n\"I'm not leaving him,\" he shouts, before you have said anything. He has clearly had this argument already, with the fire brigade.\n\nThe dog is enormous. You could carry one of them across and keep a hand free.",
  choices:[
    { label:"Take the boy. Come back for the dog.", hint:"Perception. Watch the water, not the boy.",
      check: self("perception", 5),
      success:{ text:"He hits you the whole way. You put him down, turn round, and go back, and the thing in the water comes up exactly where you thought it would and gets your boot.\n\nYou return with one boot and forty kilos of wet dog. The boy, whose name is {kid}, asks if he can see where your toes were. They are still there. He is a little disappointed.", effects:{ stats:{ renown:3, vitality:-1 }, flags:{ add:["qy_kid", "qy_dog", "qy_roof_dog"] } } },
      failure:{ text:"You get the boy across. When you turn round the bus is on its side and the water is moving over it.\n\nHis name is {kid}. He does not say anything at all, and he does not let go of your sleeve until his father comes.", effects:{ stats:{ renown:1, willpower:-1 }, flags:{ add:["qy_kid", "qy_dog_lost"] } } } },
    { label:"Take both, and hope your hands are not needed.", hint:"Vitality. The dog weighs as much as the boy.",
      check:{ stat:"vitality", dc:11, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"You throw them. Both of them, at the balcony, as hard as you dare. You see a fireman catch the boy. Then the water closes.",
        fatalCause:"Drowned under the number nine bus, having thrown a boy and a dog to safety." },
      success:{ text:"You wade it with a boy round your neck and a dog in your arms. The thing in the water follows you to the steps, considers you, and leaves.\n\n\"He likes you,\" says {kid}. The dog has been sick down your back.", effects:{ stats:{ renown:4, willpower:1 }, flags:{ add:["qy_kid", "qy_dog"] } } },
      failure:{ text:"It takes a piece out of your leg halfway over. You do not drop anyone.\n\nThe boy is called {kid}. He holds your hand in the ambulance and explains it to the dog.", effects:{ stats:{ vitality:-5, renown:3 }, flags:{ add:["qy_kid", "qy_dog"] } } } },
    { label:"Kill the thing in the water first. They can wait.", hint:"Willpower. He is ten. He is watching you decide.",
      check:{ stat:"willpower", dc:12, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"There were two of them in the water.",
        fatalCause:"Killed in a flooded street by the second one." },
      success:{ text:"It takes twenty minutes, most of it underwater. When you climb out, the boy gives you a mark out of ten. It is a seven.\n\n\"You left us up here,\" says {kid}. He is right, so you do not argue about the seven.", effects:{ stats:{ renown:2 }, kill:{ rank:1, size:3 }, flags:{ add:["qy_kid", "qy_dog"] } } },
      failure:{ text:"You get it, in the end. The bus goes over while you are getting it. You find the boy on a balcony, where somebody braver than you had put him.\n\nHis name is {kid}. He remembers your face.", effects:{ stats:{ vitality:-4, renown:-1 }, kill:{ rank:1, size:2 }, flags:{ add:["qy_kid", "qy_dog_lost"] } } } },
  ]
},
{
  id:"qy_stairs", chapter:"awakened", weight:50, once:true, days:20,
  requires:{ flags:{ all:["qy_mate"] } },
  title:"Fourteen Floors",
  text:"The lift is out, the lights are out, and there are thirty people in dressing gowns on the stairs behind you, going down one step at a time because of a man with a walking frame.\n\n{mateFirst} is two floors up. She went back to shut a fire door. You can hear her holding it. You can hear what is on the other side of it, too.\n\n\"Keep them moving!\" she calls down. Then, in quite a different voice, \"Any time you like, though.\"",
  choices:[
    { label:"Go up. The thirty can walk by themselves.", hint:"Vitality. Two floors, in the dark.",
      check:{ stat:"vitality", dc:13, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"You reach the door as it gives. She gets clear. She turns round to say something to you, and there is nobody there to say it to.",
        fatalCause:"Killed on the twelfth floor, holding a fire door for {mate}." },
      success:{ text:"You put your shoulder beside hers and the door shuts. You stand there, the two of you, pushing against something the size of a van, until the shouting downstairs stops.\n\n\"{?qy_knows_bag:Not a bag, then|You came back up},\" says {mateFirst}. She has to say it twice, because her teeth are chattering.", effects:{ stats:{ vitality:-2, renown:3 }, kill:{ rank:1, size:2 }, flags:{ add:["qy_mate_saved"] } } },
      failure:{ text:"You get there late and get the door shut on the wrong side of a claw. She keeps the arm. She does not get much use out of it afterwards.\n\nShe tells people a lift door did it.", effects:{ stats:{ vitality:-4 }, flags:{ add:["qy_mate_saved", "qy_mate_arm"] } } } },
    { label:"Keep the thirty moving, and count the seconds.", hint:"Willpower. She told you to.",
      check: self("willpower", 6),
      success:{ text:"You take the man with the frame on your back. You get to the street, turn, and go in again at a run.\n\nYou meet her on the fifth floor, coming down on her backside, a stair at a time, bleeding and swearing. \"Thirty?\" she says. You say thirty. \"Then what are you crying for,\" says {mateFirst}.", effects:{ stats:{ willpower:3, renown:4 }, flags:{ add:["qy_mate_saved"] } } },
      failure:{ text:"Thirty people reach the street. You go back in.\n\nThe door on the fourteenth floor is still shut. She had wedged herself against it, and it had held, and she had been dead for some time. In her coat there are two sandwiches.", effects:{ stats:{ willpower:-2, renown:3, tether:-1 }, flags:{ add:["qy_mate_dead"], remove:["qy_mate"] } } } },
  ]
},
{
  id:"qy_rent", chapter:"awakened", weight:46, once:true, days:14,
  requires:{ flags:{ none:["past_70"] } },
  title:"The Landlord Has An Idea",
  text:"Your landlord, a small man with a large ring of keys, has put a sign in the front window while you were out.\n\n{{A r1}} lives here. Rooms from 900. Very safe.\n\n\"Four viewings already,\" he says happily. \"The lady on the second floor asked if you do birthdays.\"",
  choices:[
    { label:"Ask for a cut.", hint:"Cunning. He charges for hot water.",
      check: self("cunning", 5),
      success:{ text:"You live there free for six years. You do one birthday. You bend a poker for twelve children and one of them asks if you have ever killed a person, and there is cake.", effects:{ stats:{ cunning:3, renown:1, tether:1 } } },
      failure:{ text:"He agrees at once, which should have warned you. Your share turns out to be paid in hot water.", effects:{ stats:{ cunning:1, vitality:1 } } } },
    { label:"Take the sign down. Things come looking for people like you.", effects:{ stats:{ perception:2 } },
      text:"He argues until you show him the scratches on the outside of your window. You are on the fourth floor.\n\nHe looks at them for some time. Then he takes down the sign, and the next day he takes down himself, to a cousin's in the country. He leaves you the keys." },
    { label:"Move somewhere with a door nobody else uses.", effects:{ stats:{ willpower:2, tether:-1 } },
      text:"You find a room over a closed bakery. No neighbours. For a month you sleep beautifully.\n\nThen you catch yourself reading the ingredients on a packet out loud, to hear someone talking." },
  ]
},
{
  id:"qy_widow", chapter:"awakened", weight:48, once:true, days:14,
  title:"A Letter With A Question In It",
  text:"The envelope has been to three wrong addresses. Inside is one sheet of squared paper.\n\nHer husband was Joss Merrow. He drove the van that brought the cordon barriers. He died at one of your {{rifts}}, in the first ten minutes, and the official letter said it was instant.\n\n\"You were there,\" writes Edda Merrow. \"Was it?\"\n\nYou remember him. It was not instant. He was asking someone to move the van, because it was blocking the ambulance.",
  choices:[
    { label:"Write back and tell her exactly that.", effects:{ stats:{ willpower:3 }, flags:{ add:["qy_widow_truth"] } },
      text:"You write four versions and send the shortest. You put in the part about the van.\n\nHer answer takes a month. \"That is him,\" it says. \"That is him all over. Thank you. My girl has read it too.\"" },
    { label:"Write back and say yes, it was instant.", effects:{ stats:{ cunning:2, willpower:-1 }, flags:{ add:["qy_widow_lie"] } },
      text:"One line. You sign it. She sends a card with a bird on it, saying what a comfort that was.\n\nYou keep the card in a drawer you then stop opening." },
    { label:"Put the letter somewhere safe and don't answer it.", effects:{ stats:{ tether:-1, perception:1 }, flags:{ add:["qy_widow_silent"] } },
      text:"You mean to do it on Sunday. You go on meaning to do it on Sunday.\n\nWhen you next find the letter the paper has gone soft along the folds, and too many years have gone by for any beginning you can think of." },
  ]
},
{
  id:"qy_mill", chapter:"awakened", weight:48, once:true, days:24,
  title:"The Thing In The Mill",
  text:"The village asked for you by post, in very careful language. It turns out they do not have a problem. They have had a creature living in the old mill for nine years.\n\nIt is about the size of a cow and has too many elbows. They bring it turnips. Since it came, nothing else out of any {{rift}} has crossed the river.\n\n\"Only it's stopped eating,\" says the woman with the bucket. \"And we wondered what that meant.\"",
  choices:[
    { label:"Kill it now, while it is weak.", hint:"Vitality. Weak is not the same as harmless.",
      check:{ stat:"vitality", dc:12, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"It had stopped eating turnips because it was ready for something else.",
        fatalCause:"Killed in a mill, by something a village had been feeding for nine years." },
      success:{ text:"It hardly fights. Afterwards the woman with the bucket walks past you without a word and tips the turnips into the river, one at a time.\n\nYou put your fee in the church box. You can feel them watching until the road bends.", effects:{ stats:{ renown:1 }, kill:{ rank:2, size:3 }, flags:{ add:["qy_mill_killed"] } } },
      failure:{ text:"It fights like something with a home. You finish it in the wheel race, up to your chest in cold water, and the mill comes down on the pair of you.", effects:{ stats:{ vitality:-5 }, kill:{ rank:2, size:2 }, flags:{ add:["qy_mill_killed"] } } } },
    { label:"Sit with it for a night and find out why.", hint:"Perception. Bring your own turnip.",
      check: self("perception", 5),
      success:{ text:"Around four in the morning it moves an elbow, then another, and you see the egg. There is only one. It has been keeping it warm, and it cannot do that and eat.\n\nYou show the village how to leave the bucket closer. They name the egg after the priest.", effects:{ stats:{ perception:3, willpower:1 }, flags:{ add:["qy_mill_left"] } } },
      failure:{ text:"It watches you all night. At dawn it eats one turnip, slowly, without looking away. You decide that is an answer and go home.\n\nHalfway there you realise it had been standing in front of something.", effects:{ stats:{ perception:1 }, flags:{ add:["qy_mill_left"] } } } },
    { label:"Tell them what the law says, and leave the choice to them.", effects:{ stats:{ cunning:2 }, flags:{ add:["qy_mill_left"] } },
      text:"You read them the regulation. They listen politely. Someone asks whether the regulation has ever been to the river.\n\nYou write \"no creature found\" on the form. They give you a sack of turnips for the road." },
  ]
},
{
  id:"qy_interview", chapter:"awakened", weight:42, once:true, days:12,
  requires:{ stats:{ renown:{ min:6 } }, flags:{ none:["past_70"] } },
  title:"Four Minutes On The Evening Programme",
  text:"The lights are hot and someone has powdered your scars. The presenter has a card with your name spelled wrong.\n\n\"What people at home want to know,\" she says, leaning in, \"is what you feel, in there.\"\n\nBehind the camera a boy is holding up fingers. Three minutes forty.",
  choices:[
    { label:"Tell people at home to pack a bag and learn their nearest shelter.", effects:{ stats:{ renown:2, willpower:1 }, flags:{ add:["qy_shelter"] } },
      text:"You spend the whole four minutes on which bag, and what goes in it, and why shoes matter. The presenter's smile gets smaller and smaller.\n\nIt is the least-watched interview of the season. That spring the coast has its worst {{rift}} in a decade, and a great many people arrive at the shelters wearing shoes." },
    { label:"Give them a good story.", hint:"Cunning. It does not have to be yours.",
      check: self("cunning", 4),
      success:{ text:"You tell them the one about the bicycle rack, with voices. The crew are laughing. Somebody asks for a picture.\n\nFor a year, strangers shout \"go left!\" at you in the street.", effects:{ stats:{ renown:6, cunning:1 } } },
      failure:{ text:"You start well. Then you reach the part with the people in it, and you stop, and you do not start again. They let the silence run for fifteen seconds before they cut to the weather.\n\nThe letters you get afterwards are the kind you keep.", effects:{ stats:{ renown:3, tether:1 } } } },
    { label:"Say: tired. Mostly I feel tired.", effects:{ stats:{ renown:1, tether:2 } },
      text:"She has another question on the card. She looks at it and puts the card down.\n\n\"Me too,\" says the presenter, on live television, to her own evident surprise. You spend three minutes talking about sleep. She sends you a pillow at New Year." },
  ]
},
{
  id:"qy_kid_infected", chapter:"awakened", weight:70, once:true, days:20,
  requires:{ flags:{ all:["qy_kid", "qy_kid_grown"], none:["qy_kid_done"] } },
  title:"He Can't Stop Yawning",
  text:"There is a young man on your step with a {?qy_dog:grey dog|dog's collar round his wrist}. It takes you a moment. You last saw him on the roof of a bus.\n\n\"I've been tired since yesterday,\" says {kid}. He tries to laugh and yawns in the middle of it. He has one sleeve pulled down over his hand, and he sees you see it, and pushes it up. The mark is on the inside of the wrist: a fingerprint, much bigger than any finger. \"I looked it up. I know what it is. I thought you might tell me it's something else.\"\n\nIt is not something else. He has perhaps a week before he falls asleep and does not wake up here.",
  choices:[
    { label:"Spend the week teaching him everything.", hint:"Willpower. There is no gentle way to do it in a week.",
      check: self("willpower", 4),
      success:{ text:"You throw things at him in the dark. You make him say what is in a room with his eyes shut. By the fifth day he hates you, and by the sixth he catches the cup.\n\n\"What do I do when I'm in there?\" he says, nearly gone, on your sofa. \"Look for who's lying,\" you say, and hope.", effects:{ stats:{ perception:1, willpower:2 }, flags:{ add:["qy_kid_asleep", "qy_kid_taught"] } } },
      failure:{ text:"You push too hard. On the fourth day he sits down on the floor and says he would like to go home, please, and see his mum.\n\nYou drive him. He is asleep before the ring road. His mother comes out in slippers.", effects:{ stats:{ willpower:-1 }, flags:{ add:["qy_kid_asleep"] } } } },
    { label:"Tell him the odds, honestly, and take him for lunch.", effects:{ stats:{ tether:2 }, flags:{ add:["qy_kid_asleep"] } },
      text:"\"One in how many?\" he asks. You tell him. He eats a whole pie, thinking about it.\n\n\"The bus was worse,\" {kid} decides. He falls asleep in the car, with gravy on his chin, and you carry him in." },
    { label:"Give him something of yours to hold.", effects:{ stats:{ essence:-3, tether:1 }, flags:{ add:["qy_kid_asleep", "qy_kid_taught"] } },
      text:"You pull a thread of light out of your own {{core}} and wind it round his fingers like string. It hurts more than you expected and it may not do a thing.\n\nHe closes his hand on it. \"It's warm,\" he says, and then he is gone, in there, wherever it has decided to put him." },
  ]
},
{
  id:"qy_kid_wakes", chapter:"awakened", weight:400, once:true, days:4,
  requires:{ flags:{ all:["qy_kid_asleep", "qy_kid_taught"] } },
  title:"The Third Morning",
  text:"You have been in this chair for three days. A nurse has started bringing you tea without asking.\n\nAt ten past six his hand closes on nothing, hard, the way it closed on the cup. Then {kid} opens his eyes and says, hoarsely, that everyone in there was lying except the goat.",
  choices:[
    { label:"Take his hand.", effects:{ stats:{ tether:2, willpower:2 }, flags:{ add:["qy_kid_done", "qy_kid_lives"] } },
      text:"He has a grip like a door closing. He will have to learn about that. You know a woman with a bent pipe on her windowsill who can tell him.\n\n\"What did I get?\" he asks. You tell him to sleep first, real sleep, and he looks so frightened of the word that you stay until he does." },
    { label:"Ask him about the goat.", effects:{ stats:{ perception:2, tether:1 }, flags:{ add:["qy_kid_done", "qy_kid_lives"] } },
      text:"It is a long story, and he tells it badly, backwards, with his hands. You have heard fifty accounts of a first {{trial}}. This is the only one that has ever made a nurse laugh.\n\nHe goes quiet near the end. \"The goat didn't get out,\" says {kid}." },
  ]
},
{
  id:"qy_kid_lost", chapter:"awakened", weight:400, once:true, days:4,
  requires:{ flags:{ all:["qy_kid_asleep"], none:["qy_kid_taught"] } },
  title:"The Third Morning",
  text:"You have been in this chair for three days. A nurse has started bringing you tea without asking.\n\nAt ten past six his breathing changes. Then it changes again. The nurse puts her tea down and comes to stand next to you, and does not touch any of the machines.",
  choices:[
    { label:"Stay until his mother comes.", effects:{ stats:{ willpower:-2, tether:1 }, flags:{ add:["qy_kid_done"] } },
      text:"She arrives with a bag of clean clothes for him. You stand up when she comes in, and that is how she knows.\n\nShe gives you the bag to hold while she goes to him. You are still holding it an hour later. {?qy_dog:The dog goes home with you. Neither of you had a better idea.|There is a jumper on top, folded, with his name sewn in the neck.}" },
    { label:"Do what the law requires, before what is in him wakes up instead.", effects:{ stats:{ willpower:3, tether:-2, renown:1 }, flags:{ add:["qy_kid_done"] } },
      text:"You send the nurse out first. You are quick, and you are kind about it, as far as it is possible to be.\n\nWhen his mother comes you tell her he did not wake. You do not tell her what almost did. {clerk} does not ring you for a month, and you never find out who asked him not to." },
  ]
},
{
  id:"qy_ill", chapter:"awakened", weight:70, once:true, days:30,
  requires:{ flags:{ none:["under_35", "past_70"] } },
  title:"She Didn't Want To Bother You",
  text:"You hear it from a neighbour. {home} has been ill since the spring. She told everybody not to tell you, because you were busy.\n\nShe is in bed, much smaller, very cross about being found out. {?qy_home_sink:The bent pipe is still on the windowsill, next to the pills.|There is a chair by the bed, with nobody's coat on it.}\n\nThe doctor says a year. There are things {{a house}}'s healers could do that the doctor cannot.",
  choices:[
    { label:"Go to {{a house}} and ask what they want for it.", effects:{ stats:{ tether:2, renown:-1 }, flags:{ add:["qy_home_gone", "qy_favour", "qy_home_healed"] } },
      text:"They want nothing, the man says. Nothing now. He writes your name in a book, and blots it, and closes the book.\n\n{home} gets ten more years and complains about all of them. On the last night she says, \"What did that cost, by the way?\" and you say it was on offer." },
    { label:"Stop answering calls, and stay with her.", effects:{ stats:{ tether:3, renown:-4, willpower:1 }, flags:{ add:["qy_home_gone", "qy_home_stayed"] } },
      text:"You learn to make the soup she likes. You learn it takes her an hour to do her hair and that she does it anyway. The phone rings in the hall and you let it.\n\nIt is fourteen months, in the end. {?qy_home_truth:\"You rang every time,\" she says, near the last of it. \"I counted.\"|\"It was never paperwork, was it,\" she says, near the last of it.}" },
    { label:"Visit on Sundays, and keep working.", hint:"Willpower. You will have to be in two places.",
      check: self("willpower", 6),
      success:{ text:"Forty-one Sundays. You miss two. She keeps the newspaper cuttings in a biscuit tin and corrects them in pencil.\n\nYou are there when it happens, because it is a Sunday, and she always did like things done properly.", effects:{ stats:{ willpower:3, renown:2, tether:1 }, flags:{ add:["qy_home_gone"] } } },
      failure:{ text:"It is a Wednesday. You are up to your knees in somebody's cellar when the phone goes, and it is not {clerk}.\n\nYou finish the cellar. You are never sure, afterwards, whether that was the right thing or only the next thing.", effects:{ stats:{ willpower:-2, tether:-2 }, flags:{ add:["qy_home_gone"] }, kill:{ rank:1, size:1 } } } },
  ]
},
{
  id:"qy_wedding", chapter:"awakened", weight:56, once:true, days:14,
  requires:{ flags:{ all:["qy_mate_saved"] } },
  title:"She Is Getting Married, Apparently",
  text:"{mate} is wearing a dress. She has told everyone who looked surprised that they will be sorry. You are holding the ring, because she does not trust anybody else not to lose it, and the man she is marrying is a dentist and already crying.\n\nIn your pocket the phone starts to buzz. In her bouquet, so does hers.\n\nShe looks at you over the dentist's shoulder. You both know what it is.",
  choices:[
    { label:"Shake your head at her, and go by yourself.", hint:"Vitality. In good shoes.",
      check:{ stat:"vitality", dc:13, dcScale:2, dcEra:2, fatal:7, fatalKind:"gate",
        fatalText:"You had the ring in your pocket. They find it. She is told on the steps, with rice in her hair.",
        fatalCause:"Killed at {{a rift}} on {mate}'s wedding day, wearing good shoes." },
      success:{ text:"You are back for the speeches, with one sleeve. You give yours standing slightly sideways so that the grandmother will not see the blood.\n\n\"Right,\" {mateFirst} says, when you sit down. \"You went right.\" She squeezes your hand hard enough to crack it.", effects:{ stats:{ renown:3, tether:1 }, kill:{ rank:1, size:2 }, flags:{ add:["qy_wedding_went"] } } },
      failure:{ text:"You miss the wedding. You miss most of the next month. The first thing you see when you wake up is a slice of cake on the bedside table, going hard, with a note: YOU HAVE THE RING, IDIOT.", effects:{ stats:{ vitality:-5, tether:1 }, kill:{ rank:1, size:1 }, flags:{ add:["qy_wedding_went"] } } } },
    { label:"Go together. The dentist will understand.", effects:{ stats:{ renown:2, vitality:-2 }, kill:{ rank:1, size:3 }, flags:{ add:["qy_wedding_both"] } },
      text:"The dentist understands. The grandmother does not. You do forty minutes in a multi-storey car park, she in a dress with the hem in her teeth, and you are both back before the soup.\n\nIn every one of the photographs she is grinning like a wolf, and there is something green on the cake." },
    { label:"Turn both phones off.", effects:{ stats:{ tether:2, renown:-3 }, flags:{ add:["qy_wedding_stayed"] } },
      text:"You take hers out of the flowers and drop the two of them in the ice bucket. It is a lovely wedding. She dances with everyone.\n\nThe list goes up on Monday. Six names. She reads it with you, standing in the corridor, and takes her ring off to wash her hands, and washes them for a long time." },
  ]
},
{
  id:"qy_clerk_last", chapter:"awakened", weight:60, once:true, days:12,
  requires:{ flags:{ any:["qy_clerk_friend", "qy_clerk_cold"], none:["under_35", "past_70"] } },
  title:"His Last Night On The Desk",
  text:"\"This is my last one,\" says {clerk}. \"Twenty-six years. They're giving me a clock.\"\n\nHe reads you the address. He reads you the grade. {?qy_clerk_friend:Then he tells you what is in the flask, one more time. It is lentil.|Then, for the first time since you told him nothing at all, he clears his throat.}\n\n\"I kept a list,\" he says. \"I wasn't supposed to. Yours is the long one. I thought you ought to have it.\"",
  choices:[
    { label:"Go to the basement and shake his hand.", effects:{ stats:{ tether:2, willpower:1 }, flags:{ add:["qy_list"] } },
      text:"He is much smaller than his voice. The list is on the back of old rotas, in pencil. The date, the street, and one word for each. Home. Home. Late. Home. Hospital. Home.\n\n\"That's when I heard your door,\" he explains.\n\nHe has cut you a piece of the cake with the clock on it." },
    { label:"Ask him to read some of it to you, now, on the way.", effects:{ stats:{ perception:1, willpower:2 }, flags:{ add:["qy_list"] } },
      text:"He reads it to you all the way to the coast road. Streets you had forgotten. A cellar. A school. The number nine bus.\n\n\"That's you,\" says {clerk}, when you pull up. \"Mind how you go.\" The line stays open until you have shut the car door." },
    { label:"Tell him you would rather not know.", effects:{ stats:{ cunning:1, tether:-1 } },
      text:"\"No,\" he says, after a bit. \"I can see that.\"\n\nThe next night there is a young woman on the line. She is quick and clear and never makes a mistake. You find you miss the sound of someone putting the lid back on a flask." },
  ]
},
/* ============================= MASTER ============================= */
{
  id:"qm_statue", chapter:"ascended", weight:44, once:true, days:30,
  title:"It Doesn't Look Like You",
  text:"The city has put up a statue. There is a band. The cloth comes off, and it is a tall, stern person with a jaw, holding a sword you have never owned, standing on a dead thing you have never met.\n\nA child in the front row looks at the statue, and then at you, and then at the statue. The mayor is waiting for you to say something.",
  choices:[
    { label:"Say it is very like.", effects:{ stats:{ renown:5, cunning:1 } },
      text:"The band plays. The mayor cries a bit. You find out later that the sculptor's brother-in-law sat for the jaw.\n\nWithin ten years people have started telling you, politely, that you look nothing like yourself." },
    { label:"Ask them to put up the names of the people who died there instead.", hint:"Willpower. The band has started already.",
      check: self("willpower", 5),
      success:{ text:"It takes two years and a great many meetings. The stern person goes to a park, where pigeons deal with the jaw. In its place there is a low wall with four hundred and six names on it.\n\n{?qy_mate_dead:You know where hers is without looking. Somebody leaves a sandwich there, most Thursdays. It is you.|People sit on it to eat lunch. You think that is about right.}", effects:{ stats:{ renown:3, willpower:3, tether:1 } } },
      failure:{ text:"\"What a lovely idea,\" says the mayor, and they add a small plaque. It says AND OTHERS.", effects:{ stats:{ willpower:-1, renown:3 } } } },
    { label:"Ask the child what she thinks.", effects:{ stats:{ perception:1, tether:2, renown:2 } },
      text:"She thinks about it properly. \"The feet are good,\" she says.\n\nIt is in all the papers. For the rest of the century, students rub the statue's left foot before exams, and it is as bright as a coin." },
  ]
},
{
  id:"qm_mate_last", chapter:"ascended", weight:60, once:true, days:20,
  requires:{ flags:{ all:["qy_mate_saved"], none:["under_80"] } },
  title:"One More Thursday",
  text:"{mate} is old. You keep forgetting that you are not, much, and that she is allowed to be. She has a stick{?qy_mate_arm:, for the good arm,|} and a great-grandson who drives her about.\n\n\"There's a little one opened by the allotments,\" she says. \"Nothing. A baby one. I'd like to go left once more before I'm dead.\"\n\nHer great-grandson, behind her, is shaking his head at you as hard as he can.",
  choices:[
    { label:"Go right.", hint:"Perception. You will be watching two things at once.",
      check: self("perception", 4),
      success:{ text:"She goes left. She is slow, and she is exactly where she ought to be at every moment, and all you have to do is arrive. She hits it with the stick.\n\nAfterwards you sit on somebody's upturned bucket among the bean rows. She has brought sandwiches. \"Egg,\" says {mateFirst}. She dies in April, in bed, furious about something in the newspaper.", effects:{ stats:{ tether:3, willpower:3 }, kill:{ rank:0, size:1 }, flags:{ add:["qy_mate_farewell"] } } },
      failure:{ text:"She goes left. You look at the creature a second too long, because it is your job, and when you look back she is sitting down in the bean rows with her hand flat on her chest.\n\n\"No, that's all right,\" says {mateFirst}, looking about at the beans, the bucket, the good light. \"This is all right.\"", effects:{ stats:{ tether:1, willpower:-1 }, kill:{ rank:0, size:1 }, flags:{ add:["qy_mate_farewell"] } } } },
    { label:"Tell her no, and stay for tea.", effects:{ stats:{ tether:2, cunning:1 } },
      text:"She calls you several things. The great-grandson mouths thank you. You stay for tea, and then for supper, and she tells him about the bicycle rack{?qy_wedding_both:, and the car park, and the dress|, and about the fourteen floors}.\n\nWhen you leave she does not get up. \"You went left,\" she says, meaning today. She is right, and she is smiling, but only a little." },
    { label:"Send someone else to the allotments, and don't tell her.", effects:{ stats:{ cunning:2, tether:-2 } },
      text:"By the time her great-grandson has found her boots, it has been dealt with. \"Closed by itself,\" you tell her. \"They do that.\"\n\nShe was at this for sixty years. She looks at you with great kindness, and asks the boy to take her home." },
  ]
},
{
  id:"qm_kid_grown", chapter:"ascended", weight:60, once:true, days:30,
  requires:{ flags:{ all:["qy_kid_lives"], none:["under_60"] } },
  title:"He Does It Differently",
  text:"{kid} runs a squad of his own now. You go to watch them work. They are good. They are also doing it all wrong: nobody goes in until every last person is out, even when the thing inside is getting stronger by the minute.\n\n{?qy_roof_dog:\"You said you'd come back for the dog,\" he says, when you raise it. \"And you did. I counted every second of it.\" There is a dog at his heel, the great-great-something of the first.|{?qy_dog_lost:\"You said you'd come back for him,\" he says, when you raise it. He says it without heat, turning the old collar on his wrist.|\"You wouldn't leave either of us on that roof,\" he says, when you raise it. There is a dog at his heel, the great-great-something of the first.}} \"I thought about that a lot. So this is how we do it.\"",
  choices:[
    { label:"Tell him it will get his people killed.", hint:"Willpower. You have buried more of them than he has.",
      check: self("willpower", 6),
      success:{ text:"You take him through the numbers, name by name, all night. He hears every one. In the morning he changes two of his rules and keeps the rest.\n\nTen years on you look at his numbers. They are better than yours were.", effects:{ stats:{ willpower:2, renown:2 }, flags:{ add:["qy_kid_lead"] } } },
      failure:{ text:"It becomes a real argument, the kind with the door open. His people pretend to clean their equipment.\n\nYou do not speak for eight years. Then a card comes: a drawing of a bus, by a small child, with his writing on the back. SHE ASKED WHO TAUGHT ME.", effects:{ stats:{ tether:-1, renown:-1 }, flags:{ add:["qy_kid_lead"] } } } },
    { label:"Ask if they have room for one more, under his orders.", effects:{ stats:{ tether:3, vitality:-1 }, kill:{ rank:1, size:2 }, flags:{ add:["qy_kid_lead"] } },
      text:"For a season you go where {kid} points. {{A r2}}, carrying pensioners down ladders. The squad are terrified of you until the day you drop a crate on your own foot.\n\nEveryone comes out. All season, every time, everyone comes out. You had not known you were keeping that other list until you noticed it had stopped getting longer." },
    { label:"Give him your half of the money and leave him to it.", effects:{ stats:{ cunning:1, renown:2 }, flags:{ add:["qy_kid_lead"] } },
      text:"He opens a second house with it, then a fifth. Every one of them has a bus stop sign screwed to the wall, number nine, and no recruit is ever told why until they have earned it." },
  ]
},
{
  id:"qm_merrow", chapter:"ascended", weight:56, once:true, days:24,
  requires:{ flags:{ any:["qy_widow_truth", "qy_widow_lie", "qy_widow_silent"], none:["under_60"] } },
  title:"Inspector Merrow",
  text:"The inspector from the licensing board is grey-haired, exact, and has your whole file under her arm. You know the surname before you know why.\n\n\"Joss Merrow was my father,\" she says. \"He drove a van.\"\n\n{?qy_widow_truth:She opens the file. Your letter is the first page in it, in a plastic sleeve. \"I took this job because of the ambulance,\" she says.|She opens the file. \"My mother wrote to you once,\" says Inspector Merrow. \"I have since read the incident report.\"}",
  choices:[
    { label:"Tell her what you remember about him.", effects:{ stats:{ tether:2, willpower:2 }, flags:{ add:["qy_merrow_ally"] } },
      text:"You remember more than you thought. The way he put the barriers down, all square to the kerb. That he whistled. That the last thing he did was wave the ambulance through.\n\nShe writes none of it down. {?qy_widow_truth:\"Your licence is in order,\" she says at last, in a voice that needs a moment.|\"You could have told her that,\" she says. \"She would have liked the whistling.\"}" },
    { label:"Ask what is wrong with the file.", hint:"Cunning. She did not come here to talk about her father.",
      check: self("cunning", 5),
      success:{ text:"She turns three pages. Someone on the board has been selling the locations of {{wells}} to {{a house}}, and signing with your name.\n\nIt takes the two of you a year to prove it. She is merciless, and very funny about it, late at night, with the boxes. When it is over she squares the last file to the edge of the desk.", effects:{ stats:{ cunning:3, renown:4 }, flags:{ add:["qy_merrow_ally"] } } },
      failure:{ text:"\"Nothing is wrong with the file,\" she says. \"That is what I find so interesting.\"\n\nShe comes back every spring for seven years and finds nothing, and lets you know each time that she looked.", effects:{ stats:{ renown:-2, perception:2 } } } },
    { label:"Say you meet a lot of people's fathers.", effects:{ stats:{ willpower:1, tether:-2, renown:-2 } },
      text:"She closes the file. She has her father's way of squaring things to an edge.\n\n\"Yes,\" says the inspector. \"I expect you do.\" You lose your licence for the inner districts for six years, on a point of procedure. It is perfectly fair. You check." },
  ]
},
{
  id:"qm_favour", chapter:"ascended", weight:64, once:true, days:30,
  requires:{ flags:{ all:["qy_favour"], none:["under_60"] } },
  title:"The Book Is Opened",
  text:"You had almost managed to forget the book.\n\nThe man who comes is the son of the man who wrote in it. He has the same blotter. \"Eleven years for your {?qy_home_sink:lady with the sink|relation},\" he reads. \"We should like something of the same size.\"\n\nThere is a village upriver, he says. It is sitting on something the {{house}} would like to dig for. The villagers have been asked nicely.",
  choices:[
    { label:"Pay. Go and move the village.", effects:{ stats:{ renown:3, willpower:-3, tether:-2 }, flags:{ add:["qy_moved_village"], remove:["qy_favour"] } },
      text:"You do it as gently as it can be done. You carry their furniture yourself. An old man asks you to bring his doorstep, so you bring his doorstep.\n\nThe {{house}} digs for a month, finds nothing, and leaves. The son draws a neat line through your name." },
    { label:"Offer him eleven years of your own instead.", effects:{ years:11, stats:{ vitality:-3, willpower:4 }, flags:{ remove:["qy_favour"] } },
      text:"He looks it up. It is allowed.\n\nYou stand guard over the {{house}}'s northern store for eleven years. It holds grain. In the eleventh year the son, not so young now, comes to let you out, and finds you have taught the guards to read. \"She must have been quite something,\" he says. You tell him about the sink." },
    { label:"Steal the book.", hint:"Cunning. It has a great many names in it.",
      check:{ stat:"cunning", dc:7, dcSelf:true, fatal:6, fatalKind:"murdered",
        fatalText:"The book is on a stand, in an empty room, with the door open. You have time to think that it looks very easy.",
        fatalCause:"Killed by {{a house}}, with one hand on a book of favours." },
      success:{ text:"You burn it in a field, page by page, reading each name out before it goes. It takes until morning.\n\nNobody ever mentions it to you. But for years, now and then, a stranger pays for your meal and leaves before you can look round.", effects:{ stats:{ cunning:4, renown:4 }, flags:{ add:["qy_book_burned"], remove:["qy_favour"] } } },
      failure:{ text:"You get out through a window with half of it. The half with your name in it is still on the stand.\n\nThey raise the price. You move two villages.", effects:{ stats:{ vitality:-4, willpower:-3, tether:-2 }, flags:{ add:["qy_moved_village"], remove:["qy_favour"] } } } },
  ]
},
{
  id:"qm_mill", chapter:"ascended", weight:54, once:true, days:24,
  requires:{ flags:{ all:["qy_mill_left"], none:["under_80"] } },
  title:"Back At The River",
  text:"You smell the river before you see the village.\n\nThere are two of them in the mill now, a large one and one the size of a calf, and a sign on the bridge asking drivers to slow down. In sixty years nothing else has crossed the water. The woman with the bucket is the granddaughter of the woman with the bucket.",
  choices:[
    { label:"Take the bucket for a morning.", effects:{ stats:{ tether:3, vitality:2 } },
      text:"The young one takes a turnip out of your hand with great delicacy and four elbows. It smells you all over. Then it leans on you, the way a cow leans, and you find you can take the weight.\n\n\"He doesn't do that with the priest,\" says the woman." },
    { label:"Ask them to lend you the young one. There are other rivers.", hint:"Cunning. They have had sixty years to get fond of it.",
      check: self("cunning", 5),
      success:{ text:"There is a village meeting. There are conditions, and a list of foods, and a blanket. You walk it two hundred miles by night.\n\nThere are nine mills now, on five rivers. You have never put it in a report.", effects:{ stats:{ renown:3, cunning:2, willpower:2 } } },
      failure:{ text:"\"Would you lend out your brother?\" says the woman with the bucket. You have no answer ready. She gives you a turnip, so that you do not leave with nothing.", effects:{ stats:{ perception:2 } } } },
  ]
},
{
  id:"qm_mill_gone", chapter:"ascended", weight:54, once:true, days:24,
  requires:{ flags:{ all:["qy_mill_killed"], none:["under_60"] } },
  title:"Nobody On The Bridge",
  text:"You smell the river before you see the village.\n\nThere is no village. The houses are there, with the doors open. Something came over the river, a few winters after you left. In the church the box still has your fee in it.",
  choices:[
    { label:"Bury what is left, and stay by the river for a while.", effects:{ years:2, stats:{ willpower:3, tether:-1, vitality:-2 }, kill:{ rank:2, size:4 } },
      text:"You stand where it used to stand, in what is left of the mill, for two years. Things come to the far bank, look over, and see you.\n\nIt was dull work, and it never stopped, and you had thought it was being fed out of kindness." },
    { label:"Take your fee back out of the box, and go.", effects:{ stats:{ cunning:1, tether:-3 }, flags:{ add:["took_the_deal"] } },
      text:"The coins have gone green. You spend them in the next town, on a meal, and cannot say afterwards what it was." },
  ]
},
{
  id:"qm_eleven_days", chapter:"ascended", weight:46, once:true, days:20,
  title:"Thirteen Days",
  text:"You sit down to rest on a hillside on the third of the month, and when you look up it is the sixteenth.\n\nYour hands are raw. There is mortar under your nails. In front of you, running along the ridge, is a dry stone wall, perfectly straight and as high as your chest, and it was not there on the third.\n\nIt is good work. You have never built a wall in your life.",
  choices:[
    { label:"Follow it, and see what it keeps out.", hint:"Perception. One side is smoother than the other.",
      check: self("perception", 5),
      success:{ text:"It keeps nothing out. The smooth side faces the town. It is built to keep something from going down there, and it is nowhere near finished: there are pegs in the grass for another half mile, set in your own handwriting, if pegs can have handwriting.\n\nYou finish it, awake this time. You put a date on the last stone.", effects:{ stats:{ perception:3, willpower:2 }, flags:{ add:["qy_wall", "qy_wall_done"] } } },
      failure:{ text:"You walk the length of it twice and learn that it is a wall. A farmer thanks you for it. He had been meaning to do something about the sheep.", effects:{ stats:{ perception:1 }, flags:{ add:["qy_wall"] } } } },
    { label:"Pull it down.", effects:{ stats:{ willpower:2, vitality:-1 }, flags:{ add:["qy_wall_down"] } },
      text:"It takes a day. Whatever put it up had your hands, and did not ask, and you would like that understood.\n\nThat night you sleep with your wrists tied to the bed. In the morning the knots have been undone and tied again, more neatly." },
    { label:"Ask your {{gift}} what it has been doing.", effects:{ stats:{ essence:3, willpower:1 }, flags:{ add:["qy_wall"] } },
      text:"You do not expect a reply. You sit with your back against the stones until dark and let your power run through you, slowly, looking for a thumbprint.\n\nWhat you find is very small and very clear. It is the feeling of having heard someone say: later." },
  ]
},
{
  id:"qm_runaway", chapter:"ascended", weight:46, once:true, days:24,
  title:"The One Who Ran",
  text:"The court would like your opinion as an expert. The accused is {{a r1}} called Silas Brandt, twenty-two years old. He was first to {{a rift}} in the harbour. He looked at what was coming out of it, and he ran. Nineteen people died.\n\nHe has not asked for anything. He keeps his hands flat on the table.\n\n\"In your view,\" says the judge, \"could he have held it?\"\n\nYou have read the report. No. Nobody of his rank could have. He would have been the twentieth.",
  choices:[
    { label:"Say so. He could not have held it.", effects:{ stats:{ renown:-4, willpower:2 }, flags:{ add:["qy_silas_free"] } },
      text:"There is shouting from the gallery. Someone throws a shoe, and it is a child's shoe.\n\nThey let him go. He waits for you on the steps in the rain. \"I'd rather you'd said yes,\" says Silas Brandt, and walks off with no coat." },
    { label:"Say it does not matter. You go in anyway.", effects:{ stats:{ renown:5, tether:-1 }, flags:{ add:["qy_silas_jailed"] } },
      text:"You believe it. You have lived by it. You say it well, and the gallery stands up.\n\nHe gets thirty years. As they take him down he looks at you, not angrily. It is the look of somebody checking a sum." },
    { label:"Ask him what he saw.", hint:"Perception. Nobody has, according to the record.",
      check: self("perception", 5),
      success:{ text:"He describes it with his eyes shut, in order, exactly. A colour, a smell, the way the water went flat. Halfway through you take the clerk's pen and start writing.\n\nIt is the first good account anyone has ever given of {{a rift}} about to change its grade. They call it the Brandt sign. They teach it to everyone now. He is let out to teach it.", effects:{ stats:{ perception:4, renown:3 }, flags:{ add:["qy_silas_free", "qy_brandt_sign"] } } },
      failure:{ text:"\"I saw my mum's kitchen,\" he says. \"I just wanted to be in it.\" He cannot give them anything better. The judge writes that down, and it sounds dreadful, read back.\n\nFifteen years.", effects:{ stats:{ willpower:-1, perception:1 }, flags:{ add:["qy_silas_jailed", "qy_silas_asked"] } } } },
  ]
},
{
  id:"qm_doorframe", chapter:"ascended", weight:44, once:true, days:16,
  requires:{ flags:{ none:["clan", "sworn_house", "evacuee"] } },
  title:"They Are Pulling Down The Street",
  text:"A foreman has rung you, which was good of him. They are clearing the street where you grew up. It is all coming down by Friday.\n\nThe kitchen has no roof. The door frame is still standing. The pencil marks are there, up one side: your name, a line, a date. The last line is about level with your ribs. After that you were marked and nobody measured you again.\n\nThe foreman has found a pencil. He is holding it out, looking at the sky.",
  choices:[
    { label:"Stand against it.", effects:{ stats:{ tether:3 } },
      text:"The foreman draws the line. He has to stand on a bucket. He writes the date, asks how to spell your name, and then asks your age, and writes that down as well without a flicker.\n\n\"You've shot up,\" he says." },
    { label:"Take the door frame with you.", effects:{ stats:{ tether:2, renown:1 }, flags:{ add:["qy_doorframe"] } },
      text:"It goes up in your own hall, attached to nothing, with a door's worth of air in it. Visitors walk round it. You always go through.\n\nYears later you catch one of your recruits marking her little brother's height on the other side. You sharpen the pencil and leave it where they can find it." },
    { label:"Thank him, and let it come down.", effects:{ stats:{ willpower:3, tether:-1 } },
      text:"You watch from across the road. It takes the machine about as long as it takes to say so.\n\nThe foreman takes his helmet off. When you have gone he goes back in with a saw, and there is a pub on the ring road, now, with a piece of door frame behind the bar that nobody is allowed to touch." },
  ]
},
{
  id:"qm_tentpole", chapter:"ascended", weight:44, once:true, days:16,
  requires:{ flags:{ any:["evacuee"] } },
  title:"Until We Get A House",
  text:"The camp where you grew up is closing. The quartermaster has rung you. He was old when you were six, and he's still there, on a folding chair, in the middle of a very big field, with a biscuit tin.\n\n\"You all gave me things to look after,\" he says. \"*Until we get a house*, you said.\" There's a spoon in it. There's a doll's arm, a marble, a dog's collar. Each one has a label, with a row and a name. He finds yours. It's a front door key.\n\nYou don't remember it. You don't remember there ever being a door. \"There's nineteen still to fetch,\" says the quartermaster. \"I can't go till they've been.\"",
  choices:[
    { label:"Take the whole tin. You'll find them.", hint:"You've got calls to answer. This would take years.", effects:{ stats:{ tether:5, renown:-3, vitality:-1 }, years:3, flags:{ add:["qy_doorframe"] } },
      text:"You find sixteen. One's a bank manager, and he cries so hard over the marble that they have to shut the bank. One's in prison, for something to do with dogs.\n\nThree of them are only a name on a stone by now. You leave them their things. The quartermaster folds up his chair. You think that he was waiting to be told that he could." },
    { label:"Go and look for the door.", hint:"Perception. It's a number four. There's a bit of green paint on it.",
      check: self("perception", 6),
      success:{ text:"It takes you a summer. It's in a street that isn't on the map any more, with a tree growing out of the front room. Everything else has gone. The door's still in its frame. It's green.\n\nIt turns the first time. You go in, and you're standing in the rain with a tree. You wipe your feet.", effects:{ stats:{ perception:3, willpower:2, tether:2 } } },
      failure:{ text:"You try four hundred doors. You get quite well known for it. People start to paint theirs green, for a joke, and then because they'd like it to be them.\n\nYou wear it round your neck. It doesn't open anything. It's worn quite smooth.", effects:{ stats:{ tether:2, renown:1 } } } },
    { label:"Leave the key in the tin.", effects:{ stats:{ willpower:4, tether:-2 } },
      text:"\"You sure?\" he says. You're sure. You've got a house. You've got several.\n\nHe writes *seen, not wanted* on the label, with the date. He's very fair about it. The next time you go by there's only a field, and four marks in the grass where the chair was." },
  ]
},
{
  id:"qm_nursery", chapter:"ascended", weight:44, once:true, days:16,
  requires:{ flags:{ any:["clan", "sworn_house"], all:["past_80"] } },
  title:"The Other One",
  text:"There's an old woman in the hall, in a coat that you had when you were nine.\n\n\"I'm Lettice Boon,\" she says. \"I was you.\" The house had found her in a village. She was the same height. She had all of your lessons, a day after you did, in a room over the stables, so that if you never woke up from your First {{trial}} there'd be somebody to put in the portrait. {home} used to bring her up her supper.\n\n\"Then you came back,\" says Lettice Boon. \"They gave me the coat.\" She can still do your signature. She does it for you, on the back of an envelope. It's better than yours.",
  choices:[
    { label:"Ask her to be you on Thursday. There's a dinner.", hint:"Cunning. She's waited sixty years, and she knows all the forks.",
      check: self("cunning", 4),
      success:{ text:"You sit in the kitchen in your socks. You can hear them laughing, through the wall. She tells the story about the bear, and she tells it properly.\n\nNobody notices. One old general says that you've never been in better form. She comes out at midnight with her shoes in her hand. \"Is that *it*?\" says Lettice Boon. \"Is that what I missed?\" You both have some of the pudding.", effects:{ stats:{ cunning:3, tether:3, renown:3 }, flags:{ add:["qy_understudy"] } } },
      failure:{ text:"She's very good. She's much too good. She tells {{house1}} what you think of them, in your voice, with your eyebrows, and it's all true.\n\nShe has a wonderful evening. You get the letters for years.", effects:{ stats:{ renown:-6, tether:3 }, flags:{ add:["qy_understudy"] } } } },
    { label:"Have her painted, and hung next to you.", hint:"The house will have to say who she is.", effects:{ stats:{ renown:-4, tether:4, willpower:1 }, flags:{ add:["qy_understudy"] } },
      text:"There's a terrible fuss. Two of your cousins won't come up the stairs any more. They've started to wonder about the room over the stables, and who had theirs.\n\nThe painter asks if she'd like the coat on or off. \"On,\" she says. The brass plate says LETTICE BOON, IN CASE." },
    { label:"\"What do you want?\"", effects:{ stats:{ perception:2, tether:-3, willpower:1 } },
      text:"\"Nothing,\" she says. \"I wanted to see if you'd been worth it.\"\n\nShe looks at your hands, and the hall, and the portrait with the jaw. She does up the coat. It doesn't meet in the middle. She doesn't tell you what she thinks. You hear her on the gravel for quite a long time." },
  ]
},
{
  id:"qm_cook", chapter:"ascended", weight:44, once:true, days:20,
  title:"The Wrong Candidate",
  text:"Forty people have come to ask you to teach them. Thirty-nine are young, armed, and standing in a line.\n\nThe last is a cook called Bettany Rusk. She is fifty-five, she has bad knees, and she has never had a day's magic in her life. She has been sitting on the kitchen step since dawn, with her head on one side.\n\n\"There's one opening in your cellar,\" she says. \"I can hear it. Like a kettle, before it knows it's a kettle.\"\n\nThere is nothing in your cellar.",
  choices:[
    { label:"Go and stand in the cellar.", effects:{ stats:{ perception:3 }, kill:{ rank:2, size:2 }, flags:{ add:["qy_cook"] } },
      text:"You stand there feeling foolish for two hours and ten minutes. Then the air in front of the potatoes splits from top to bottom, and you are already swinging.\n\nWhen you come up, with cobwebs in your hair, she has made the thirty-nine an omelette. You hire her on the spot. She asks what the hours are." },
    { label:"Test her. Blindfold, a map, a week.", hint:"Cunning. If it is a trick, find out how it is done.",
      check: self("cunning", 4),
      success:{ text:"Six out of seven, and the seventh opens on the eighth day. She is embarrassed about it.\n\nIt turns out there are others. A piano tuner. A deaf man in the hills who feels it in his teeth. By the end of the decade you have a room full of them and the city has six minutes' warning it never had before.", effects:{ stats:{ cunning:2, renown:5 }, flags:{ add:["qy_cook"] } } },
      failure:{ text:"She gets four of seven. You thank her for coming. She puts her coat on.\n\n\"The cellar's still going, mind,\" says Bettany Rusk from the gate. It takes you most of the night, and it costs you the cellar, and she has gone by the time you think to run after her.", effects:{ stats:{ vitality:-4, perception:1 }, kill:{ rank:2, size:1 } } } },
    { label:"Take five of the young ones, and send her home with thanks.", effects:{ stats:{ renown:3 }, org:{ grow:1 }, flags:{ add:["qy_cook_lost"] } },
      text:"They are good, the five. Quick and brave. You lose two of them that winter, at {{a rift}} that opened without warning under a dormitory.\n\nIt is a phrase people use, without warning. You find you have stopped using it." },
  ]
},
{
  id:"qm_lift", chapter:"ascended", weight:40, once:true, days:14,
  requires:{ flags:{ none:["under_100"] } },
  title:"Stuck",
  text:"The lift stops between the ninth floor and the tenth. There are five of you in it: a woman with a cello, two men from accounts, a teenager, and you.\n\nYou could open this lift like a tin. You could be on the roof in four seconds with one of them under each arm. Nobody has recognised you yet.\n\n\"They say about an hour,\" says the woman with the cello.",
  choices:[
    { label:"Sit down on the floor like everybody else.", effects:{ stats:{ tether:3, vitality:1 } },
      text:"One of the accountants has a bag of mints. The teenager is on her way to tell her father something and practises it on all of you, twice. The cello does not fit anywhere, so it stands in the middle, like a guest.\n\nIt is an hour and forty minutes. It is the longest you have gone without looking at a door in eighty years. When the lift moves, all five of you say \"oh\"." },
    { label:"Ask her to play something.", effects:{ stats:{ willpower:3, tether:1 } },
      text:"She plays with the bow at a ridiculous angle and her elbow in an accountant's ear. People on the ninth floor come and sit on the stairs to hear.\n\nYou used to know the tune. You spend a week trying to remember who sang it to you. It was {home}, of course. It was {home}, doing the dishes." },
    { label:"Open the lift. You have things to do.", effects:{ stats:{ renown:2, tether:-2 } },
      text:"You fold the doors back and lift them out one at a time, the cello last. They thank you in the voice people use for you.\n\nAs you go you hear the teenager say, \"I was just getting to the good bit.\"" },
  ]
},
/* ============================== SAINT ============================== */
{
  id:"qs_rhyme", chapter:"transcendent", weight:44, once:true, days:60,
  requires:{ flags:{ none:["under_150"] } },
  title:"Something They Sing",
  text:"There are children skipping in the square, and you are in the rhyme.\n\nYou come third, after a wolf and before a pudding. You are supposed to have eaten a mountain. You did once knock the top off one, by accident. In the last line you come up the stairs, and whoever is caught by the rope is dead.\n\nOne of them stops. \"Are you waiting for a turn?\" she says.",
  choices:[
    { label:"Take a turn.", hint:"Perception. You have faced worse. You have not faced it in public.",
      check: self("perception", 4),
      success:{ text:"You get as far as the pudding. Nobody has ever got as far as the pudding. They make you do it again to see if it was luck.\n\nIn the version they sing by the end of that summer, you come up the stairs and you jump.", effects:{ stats:{ tether:3, renown:2 } } },
      failure:{ text:"You are out at the wolf. \"You have to jump BEFORE it comes,\" the girl tells you, with enormous patience, and moves your feet for you.", effects:{ stats:{ tether:3 } } } },
    { label:"Ask them where they learned it.", effects:{ stats:{ perception:2, cunning:1 } },
      text:"From her sister, who had it from a girl at the mill, who had it from somebody's gran. You follow it back for three weeks, out of curiosity, town by town.\n\nIt ends at a grave near the coast. Someone who had been carried down fourteen flights of stairs as a baby, and had made up a song about it, so as not to be frightened of you." },
    { label:"Walk on before they look up properly.", effects:{ stats:{ willpower:2, tether:-1 } },
      text:"Behind you the rope starts slapping the stones again. Wolf. You. Pudding.\n\nYou find you are walking in time to it, and it takes you most of the way home to stop." },
  ]
},
{
  id:"qs_wall", chapter:"transcendent", weight:60, once:true, days:60,
  requires:{ flags:{ any:["qy_wall", "qy_wall_down"] } },
  title:"Later",
  text:"It opens on the ridge above the town, wide enough to sail through, and what comes out is slow and blind and tall as a church. It is not hunting anybody. It is simply going to walk downhill until there is no more hill.\n\nYou get there as it reaches the place where you once lost thirteen days.\n\n{?qy_wall_down:There is a line in the grass where a wall used to be. There are nine thousand people in the town, and they are asleep.|The wall is still there, mossed over, chest high. It is absurdly small.}",
  choices:[
    { label:"Get behind the wall and push.", requires:{ flags:{ all:["qy_wall"] } }, hint:"Willpower. It was built by someone who knew how you stand.",
      check: self("willpower", 4),
      success:{ text:"There is a gap in the stones exactly as wide as your shoulders. You had always taken it for a mistake.\n\nThe thing leans on the wall all night. The wall leans on you. At dawn it turns, still blind, still unhurried, and goes back up the hill, and in the town somebody starts baking bread.", effects:{ stats:{ willpower:5, renown:4 }, flags:{ add:["qy_wall_held"] } } },
      failure:{ text:"{?qy_wall_done:It holds. Not all of it, but it holds long enough|It was half a mile short. The thing goes round the end of it}, and you go down the hill in front of it, pulling people out of their beds. You save most of them. You always seem to be saving most of them.", effects:{ stats:{ vitality:-10, renown:3, willpower:1 } } } },
    { label:"Kill it before it reaches the houses.", hint:"Vitality. It is as tall as a church.",
      check:{ stat:"vitality", dc:24, dcScale:3, fatal:8, fatalKind:"gate",
        fatalText:"You bring it down. It falls the way a church would, in the direction it was going, and you are underneath.",
        fatalCause:"Crushed on a hillside above nine thousand sleeping people." },
      success:{ text:"It takes until noon. It never does find out what is hurting it. When it falls it lies along the ridge, end to end, and looks a good deal like a wall.\n\nSheep are grazing on it inside a century.", effects:{ stats:{ vitality:-5, renown:6 }, kill:{ rank:4, size:2 } } },
      failure:{ text:"You turn it, at the first row of gardens, with your back against somebody's greenhouse. It costs you a lung for a decade.", effects:{ stats:{ vitality:-12, renown:3 } } } },
    { label:"Ring the church bell until they are all up, and get them out.", effects:{ stats:{ renown:3, tether:2 } },
      text:"Nine thousand people in their nightclothes stand in a turnip field and watch it walk through the high street. It is very gentle. It flattens everything.\n\nIn the morning they start again. They want the ridge measured first. \"A wall,\" says somebody. \"Up there. You'd want it about chest high.\"" },
  ]
},
{
  id:"qs_school", chapter:"transcendent", weight:60, once:true, days:60,
  requires:{ flags:{ all:["qy_kid_lead"], none:["under_220"] } },
  title:"Number Nine",
  text:"There is a bus stop sign over the door of the school, very old, behind glass. {kid} has been dead for a hundred years. There are six hundred pupils.\n\nThey have asked you for one lesson. The room is so quiet that you can hear the clock. Then a boy at the back puts his hand up.\n\n\"Is it true,\" he says, \"that you left him on the roof?\"",
  choices:[
    { label:"Yes. Tell them why it was wrong.", effects:{ stats:{ willpower:4, tether:2, renown:3 } },
      text:"You tell it straight. The water, the dog, the mark out of ten. How a man you taught for a week turned round and taught you for the rest of his life.\n\nThey write it down. By evening it is painted over the inside of the door, where you see it on your way out. EVERYONE OUT FIRST. Then, smaller: seven out of ten." },
    { label:"Take all six hundred down to the river for a practical.", hint:"Cunning. You will need a bus.",
      check: self("cunning", 5),
      success:{ text:"You borrow a bus. You borrow, for the afternoon, something large and good-natured from a mill. It is the best day any of them has ever had, and by the end of it there are six hundred people who can get a dog off a roof.\n\nThe headmistress asks you not to come back. Then she asks which day next year.", effects:{ stats:{ cunning:2, renown:5, tether:2 } } },
      failure:{ text:"The bus sinks. Everybody gets out, which was after all the lesson. You buy the city a bus.", effects:{ stats:{ renown:2, tether:2, vitality:-1 } } } },
    { label:"Say you don't remember.", effects:{ stats:{ willpower:-2, cunning:2, tether:-2 } },
      text:"They are kind about it. You are very old. Someone brings you a chair.\n\nOn the way out you pass the glass case with the collar in it, and you know the weight of it in your hand, to the gram." },
  ]
},
{
  id:"qs_garden", chapter:"transcendent", weight:42, once:true, days:50,
  requires:{ flags:{ none:["under_150"] } },
  title:"She Has A Job For You",
  text:"The letter says it is urgent. The house is at the end of a lane, and the woman who opens the door is ninety-three.\n\n\"You carried me out of a fire when I was a baby,\" says Oriel Tamm. \"I've never known what to say about it, so I won't. Can you dig?\"\n\nThere is a garden. There is one enormous stump, right in the middle of it. She has been looking at that stump for fifty years.",
  choices:[
    { label:"Dig. By hand, properly, with a spade.", effects:{ stats:{ tether:4, vitality:2 } },
      text:"It takes you four days, because she keeps coming out to tell you about it. The tree was a pear. Her husband fell out of it. She gives you soup, and a hat.\n\nOn the fourth evening it comes up, with a noise like a boot out of mud, and the pair of you stand looking into the hole with the deepest satisfaction. She plants a pear." },
    { label:"Flick it over the hill and stay for tea.", effects:{ stats:{ tether:1, renown:1 } },
      text:"It lands in the next county. Oriel looks at the hole. She had made four days' worth of soup.\n\n\"Well,\" she says. \"That's that, then.\" You realise, about halfway home, that the stump was not the job." },
    { label:"Ask what she did with it. The ninety-three years.", hint:"Willpower. You are not sure you want a number.",
      check: self("willpower", 4),
      success:{ text:"She was a postwoman. She had a bad temper, two daughters, a boat for a while. She once read a stranger's letter and has been sorry ever since. She saw the sea from the wrong side of a storm.\n\nIt takes all night. You had carried a great many people out of a great many fires, and had never been told how one of them came out.", effects:{ stats:{ willpower:4, tether:3 } } },
      failure:{ text:"\"Oh, nothing much,\" she says, quite happily. \"This and that. Pass me the trowel.\"\n\nIt bothers you for ten years. Then, one morning, it stops bothering you, and is rather a relief.", effects:{ stats:{ willpower:1, tether:2 } } } },
  ]
},
{
  id:"qs_bell", chapter:"transcendent", weight:42, once:true, days:70,
  title:"The Bell Keeper Would Like A Night Off",
  text:"On a mountain nobody goes to there is a bell with no rope. It rings once whenever anyone, anywhere, falls asleep into their first {{trial}}. If they wake, it rings again.\n\nThe keeper has a ledger with two columns. He has not left the hut in thirty-one years, and his sister is getting married.\n\n\"One night,\" he says, buttoning a very old suit. \"You just write them down. It's only that someone ought to.\"\n\nThe first column is a great deal longer than the second.",
  choices:[
    { label:"Take the pen.", effects:{ stats:{ willpower:4, tether:2, perception:2 } },
      text:"It rings forty times before midnight. You write forty lines. You start listening for the second ring as you would for a step on the stairs.\n\nSeven of them come back. At the seventh you are standing up, shouting, by yourself, on top of a mountain. The keeper returns with a paper hat still on and finds you asleep on the ledger, and the count exactly right." },
    { label:"Try to find out what is ringing it.", hint:"Perception. No rope, no wind.",
      check: self("perception", 6),
      success:{ text:"You lay your hand on the bronze and wait. It is a small warm push from inside, like a child in the belly. Whatever does it has noticed your hand. The next ring is very soft, so as not to hurt you.\n\nYou take your hand away and write the line. You never tell the keeper that it is somebody.", effects:{ stats:{ perception:5, essence:4 }, flags:{ add:["qy_bell_known"] } } },
      failure:{ text:"You take the thing half apart. While you are looking inside it you miss three, and you cannot tell which column they belong in.\n\nThe keeper sees the gap. He does not say anything. He draws three small circles there, very carefully, and puts the date.", effects:{ stats:{ perception:1, willpower:-3 } } } },
    { label:"Silence the bell for a night. Let nobody know.", effects:{ stats:{ cunning:1, willpower:-1, tether:-1 } },
      text:"You wrap it in your coat. It is a beautiful quiet night, the stars all the way down to the ground.\n\nThe coat moves. Every few minutes, a little, the coat moves." },
  ]
},
{
  id:"qs_brandt", chapter:"transcendent", weight:50, once:true, days:60,
  requires:{ flags:{ any:["qy_silas_free", "qy_silas_jailed"], none:["under_220"] } },
  title:"The Brandts Of The Harbour",
  text:"There are people called Brandt all along the harbour now. {?qy_brandt_sign:Silas taught the Brandt sign for forty years, all over the world, with his eyes shut, and then he came back here and stayed. They have got the first page of it on the wall, in your handwriting.|{?qy_silas_free:Silas came back here, after the trial, and stayed. For the forty years he had left he slept on the quay, where the {{rift}} had been, with his boots on. It opened again twice. He did not run.|Silas did his years and came back here, and no one would sell him bread, and he stayed. He built the sea wall more or less by himself. There is no plaque.}}\n\nThe eldest of them has a kitchen. She has put you in the good chair. \"He used to talk about you,\" she says, \"and we have never agreed about how he meant it.\"",
  choices:[
    { label:"Ask what he said.", effects:{ stats:{ willpower:3, tether:2 } },
      text:"\"{?qy_silas_asked:He said, that one asked me what I saw. And then he'd laugh, and go off to work|{?qy_brandt_sign:He said, that one asked me what I saw. Nobody else ever did|{?qy_silas_free:He said, I'd rather they'd said yes. And then he'd laugh, and go off to work|He said, that one was right, God help us all. And then he'd go off to work}}},\" says the eldest Brandt.\n\nThey all look at you, a whole kitchen of them, sixty people who exist because a boy ran away from a harbour once. Somebody's baby is asleep in the bread bowl." },
    { label:"Tell them you would say the same thing again.", hint:"Willpower. Would you?",
      check: self("willpower", 5),
      success:{ text:"You say it. You look at each of them while you say it. The eldest lets out her breath.\n\n\"Good,\" she says. \"I couldn't have stood it if you'd been sorry.\" They give you his boots. They are the wrong size, and you keep them by your door for as long as you have one.", effects:{ stats:{ willpower:5, renown:2 } } },
      failure:{ text:"You start to say it. It has been well over a century, and you find that you have been turning it over the whole time, like a coin in a pocket, and it has worn quite smooth.\n\n\"I don't know,\" you say. She pours you some tea. It is, apparently, what he used to say as well.", effects:{ stats:{ tether:4, willpower:-1 } } } },
    { label:"Leave something on the table for them, and slip out.", effects:{ stats:{ cunning:2, tether:-1 } },
      text:"They send it back. It reaches you eight months later, by six different boats, with a jar of pickled herring and a note. BRANDTS PAY THEIR WAY." },
  ]
},
{
  id:"qs_list", chapter:"transcendent", weight:50, once:true, days:50,
  requires:{ flags:{ all:["qy_list"], none:["under_220"] } },
  title:"The Desk In The Basement",
  text:"The basement is a museum now, on Wednesdays. You go on a Wednesday. The desk is there, and the telephone, and behind a cord there is a flask.\n\nThe guide is telling a school party that the dispatchers kept no personal records. You have {clerk}'s list in your inside pocket. It has been there for nearly two hundred years. Most of it is Home.",
  choices:[
    { label:"Give it to the guide.", effects:{ stats:{ tether:3, renown:3 } },
      text:"She reads the first page standing up, and sits down for the second. \"What does it mean, Home?\" she asks. You tell her about the door.\n\nThey build the whole room round it in the end. At the exit there is a telephone, and if you pick it up a voice reads you a street, and a time, and then waits until it hears you put it down." },
    { label:"Step over the cord and ring the number on the wall.", hint:"Cunning. The line has been dead for a very long time.",
      check: self("cunning", 6),
      success:{ text:"It rings. It should not ring. Then there is a click, and the sound of a lid going back on a flask.\n\nNobody speaks. You read out an address, the last one on the list, and then you say, \"Home.\" After a moment, whoever it is hangs up, gently, the way he always did.", effects:{ stats:{ willpower:5, tether:3 } } },
      failure:{ text:"Nothing, of course. A school party watches you hold a dead telephone. One of them, a small one, salutes.", effects:{ stats:{ tether:2 } } } },
    { label:"Write today on the end of it.", effects:{ stats:{ willpower:4, tether:1 } },
      text:"You borrow a pencil from a child. Your handwriting is worse than his. The date, the street, and then you stop, because you are not at your door yet, and he was always strict about that.\n\nYou fill in the last word that night, with your boots off." },
  ]
},
{
  id:"qs_island", chapter:"transcendent", weight:40, once:true, days:80,
  title:"Nobody Told Them",
  text:"There is an island a long way off the shipping lanes with four hundred people on it. No {{rift}} has ever opened there. None of them has ever been taken in their sleep. They have never heard of the {{caller}}. They think the lights on the horizon, some nights, are whales.\n\nThey have given you a fish and a place by the fire. An old man asks what the news is.",
  choices:[
    { label:"Tell them the price of fish has gone up.", effects:{ stats:{ tether:3, cunning:1 }, flags:{ add:["qy_island_kept"] } },
      text:"There is uproar. They discuss it until the fire is out. You have not been so well thought of anywhere in a hundred years.\n\nWhen you leave you go round the island once, slowly, a mile out, and make sure of the sea. You do that every few years from then on. It is always whales." },
    { label:"Tell them the truth. It will reach them one day.", effects:{ stats:{ willpower:3, tether:-1 }, flags:{ add:["qy_island_told"] } },
      text:"They listen to all of it. Nobody screams. A woman gets up and goes to look at her children, asleep, and then comes back and sits down in the same place.\n\n\"What do we do?\" says the old man. You show them. It takes a season. They are good at it, and the singing in the evenings stops, and starts again, and has different words." },
    { label:"Stay for a year and mend nets.", effects:{ years:1, stats:{ vitality:4, tether:4, renown:-3 } },
      text:"You are bad at nets. A girl of six is put in charge of you. By the winter you have been promoted to floats.\n\nThe year goes by one day at a time. You had forgotten they did that. On the last morning she inspects your knots, all of them, and undoes only two." },
  ]
},
    ],
  });
})();
