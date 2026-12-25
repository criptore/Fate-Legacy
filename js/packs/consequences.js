/* =============================================================
   CONSEQUENCES
   What you refused, dodged or dared comes back. Each of these
   scenes answers one earlier choice, two to five scenes later, and
   says which one. Nothing here is drawn at random: FOLLOW maps the
   flag a choice leaves to the scene that answers it.

   See docs/content/consequences.md.
   ============================================================= */
(() => {
  /* flag added by a choice -> [scene, scenes to wait] */
  const FOLLOW = {
    shirked:            ["cq_unanswered", 2],
    held_back:          ["cq_perimeter", 3],
    went_back_in:       ["cq_carried_out", 3],
    killed_awakened:    ["cq_next_of_kin", 4],
    ghosted:            ["cq_found_you", 4],
    declined_second:    ["cq_someone_went", 3],
    sent_others:        ["cq_who_you_sent", 3],
    clan_owned:         ["cq_the_leash", 3],
    defiant:            ["cq_the_answer", 2],
    broke_contract:     ["cq_the_answer", 2],
    went_quiet:         ["cq_quiet_friends", 3],
    stayed_independent: ["cq_empty_shelves", 3],
    left_them:          ["cq_the_archive", 4],
    came_back_for_them: ["cq_the_song", 4],
  };
  Hooks.on("effects", (s, fx) => {
    for (const f of fx.flags?.add ?? []) {
      const [id, wait] = FOLLOW[f] ?? [];
      if (!id || s.seen[id] || s.queue?.some(q => q.id === id)) continue;
      (s.queue ??= []).push({ id, at: s.eventCount + wait });
    }
  });

  /* Two ways to have crossed the Houses; the scene names the one you took. */
  Hooks.on("text", (str, s) => str ? str.replace("{the offence}", s?.flags.includes("broke_contract")
    ? "You took their money for years, and then you walked out on the contract" : "You said no to them where everybody could hear it") : str);

  const AWAKE = { chapter: ["awakened", "ascended", "transcendent", "supreme"] };
  const ev = e => ({ scripted: true, ambient: true, once: true, days: 20, requires: AWAKE, ...e });

  Pack.add({
    id: "consequences",
    achievements: {
      answered_for_it: { name: "Answered For It", desc: "Stood in front of someone your choice had hurt, and told them the truth." },
      off_the_leash: { name: "Off The Leash", desc: "Took {{a house}}'s money, then took your name back." },
    },
    events: [
ev({
  id: "cq_unanswered",
  title: "The Call You Didn't Answer",
  text: "A woman called Odile Marsh is sitting on your front step when you come home. She has a school photograph in a plastic sleeve and a printed copy of the call log.\n\nThe log says your phone rang at 4:06, because {{a rift}} had opened and you were the closest. The next closest person got there at 4:51. Her son was inside.\n\n\"I'm not here to shout,\" she says. \"I would just like to know what you were doing.\"",
  choices: [
    { label: "Tell her the truth. I heard it, and I stayed in bed.", effects: { stats: { willpower: 3, tether: 1, renown: -2 }, flags: { add: ["answered_for_it"] } },
      text: "She nods for a long time. Then she tells you about the boy in the photograph, all of it, including the boring parts, and you listen until it is dark. She leaves the call log with you. You keep it in the pocket where your phone goes." },
    { label: "Say the phone was broken.", hint: "Cunning. She works in a repair shop.",
      check: { stat: "cunning", dc: 12, dcScale: 2 },
      success: { text: "She looks at you, then at the log, and folds it into quarters. \"They do break,\" she says. You watch her walk to the bus stop, and you know that you'll remember her coat.", effects: { stats: { cunning: 2, tether: -1 } } },
      failure: { text: "\"Which model?\" she says. You tell her. \"I fix those,\" she says, and gets up, and by the end of the week everyone on your street has heard how that conversation went.", effects: { stats: { renown: -6, tether: -1 } } } },
    { label: "Take the next call, whatever it is, and tell her to watch.", hint: "Vitality. You'll be angry, and it will show.",
      check: { stat: "vitality", dc: 11, dcScale: 2, fatal: 5, fatalKind: "gate",
        fatalText: "It rings that same night. You go in angry at yourself, and you don't look where you're going.",
        fatalCause: "Killed at the first {{rift}} they answered after ignoring one." },
      success: { text: "It rings that same night. Five people walk out of a flooded underpass behind you. Odile Marsh is at the cordon at dawn with two paper cups of tea. She gives you one, and doesn't stay.", effects: { stats: { renown: 5, willpower: 2, vitality: -2 }, flags: { remove: ["shirked"] }, kill: { rank: 1, size: 2 } } },
      failure: { text: "It rings that same night. You close it, late and badly, and they carry you past her on a stretcher. She puts the photograph away before you can see her face.", effects: { stats: { vitality: -5, renown: 1 }, flags: { remove: ["shirked"] }, kill: { rank: 1, size: 1 } } } },
  ],
}),
ev({
  id: "cq_perimeter",
  title: "The One Who Came Out",
  text: "Three {{r1s}} went into that district while you stayed outside and held the line. When {{a r2}} finally got there, she went in and brought one of them out: Teodor Vance, twenty-three, who now has one arm.\n\nHe finds you in a canteen and sits down opposite with his tray, which he has learned to carry on the flat of his hand.\n\n\"I could hear you,\" he says. \"On the radio. You were telling people to stay calm. I was forty metres away.\"",
  choices: [
    { label: "Say I would have died in there with him.", effects: { stats: { willpower: 1, tether: -1 }, flags: { add: ["vance_enemy"] } },
      text: "\"Probably,\" Teodor says. He eats everything on his tray, without hurrying, with you watching. \"That's what the other two did.\"" },
    { label: "Ask him to teach me what he saw in there.", effects: { stats: { perception: 3, renown: 1 }, flags: { add: ["vance_friend"] } },
      text: "It isn't what he expected, and he takes a minute over it. Then he starts moving the salt and the cups around the table. That's the first of about forty lunches. Two of the things he shows you'll save your life, and he tells you so in advance." },
    { label: "Give him most of what I have saved.", effects: { stats: { essence: -3, tether: 1, renown: 2 } },
      text: "He refuses twice. The third time he asks what it is for, and you say you don't know, and he takes it. He buys a boat with it. You get a postcard every year, always of the same harbour." },
  ],
}),
ev({
  id: "cq_carried_out",
  title: "Somebody Across The Road",
  text: "You don't recognise her. You never saw her. She has to tell you: the district with ninety thousand people in it, the {{rift}}, the one radio that still worked. She lived across the road. When you went in, she stopped packing and helped her neighbours down the stairs instead.\n\nHer name is Ines Calloway. She was a tax inspector then. She's {{a r1}} herself now, and she's come to say she's on your side. She says it the way people tell you there's a parking space.\n\n\"I don't mean it as a thank you,\" she says. \"I mean it as a fact you can use.\"",
  choices: [
    { label: "Take her with me on the next one.", hint: "Perception. She's new, and she won't say so.",
      check: { stat: "perception", dc: 13, dcScale: 2 },
      success: { text: "She reads {{a rift}} the way she used to read accounts: she looks for the thing that has been left out. She finds it before you do. You split what it was carrying down the middle, and she checks the division.", effects: { stats: { perception: 2, essence: 3, renown: 3 }, kill: { rank: 1, size: 3 }, flags: { add: ["ines"] } } },
      failure: { text: "She freezes in the doorway, for one second, and you take what was meant for her. She apologises in writing. After that she never freezes again, and you have a scar in the shape of her first day.", effects: { stats: { vitality: -4, tether: 1 }, kill: { rank: 1, size: 1 }, flags: { add: ["ines"] } } } },
    { label: "Tell her to go home and have the life she got away with.", effects: { stats: { tether: 2, willpower: 1 } },
      text: "\"I did have it,\" Ines says. \"For four years. It was fine.\" She leaves a card with a number on it anyway. You find that you know the number by heart." },
    { label: "Ask what the {{houses}} really do with their money.", effects: { stats: { cunning: 4, renown: -1 }, flags: { add: ["ines"] } },
      text: "Her whole face changes. She has wanted somebody to ask that for years. It takes until two in the morning, and three napkins, and at the end of it you know who owns the building you live in." },
  ],
}),
ev({
  id: "cq_next_of_kin",
  title: "Next Of Kin",
  text: "The {{r1}} you killed had a sister.\n\nHer name is Maren Sable and she is {{a r1}} as well, better than her brother was, and she has taken a year over this. She has read the report of the duel. She has spoken to the witnesses. She's waiting for you in an empty car park with her sword still in its wrapping, because she wants to hear you say it first.",
  choices: [
    { label: "Say it. He wanted my {{core}}, and I took his.", hint: "Willpower. You stand there and let her decide.",
      check: { stat: "willpower", dc: 15, dcScale: 2 },
      success: { text: "She listens with her eyes shut. \"He owed money,\" she says, eventually. \"He always thought there was a quick way.\" She leaves the sword on the ground, still wrapped, and you understand that it was his.", effects: { stats: { willpower: 3, tether: 1 }, flags: { add: ["answered_for_it"] } } },
      failure: { text: "Your voice does something in the middle of the sentence that sounds like a smile. It wasn't one. You spend a month in a ward, and she spends it telling people that you smiled.", effects: { stats: { vitality: -6, renown: -4 } } } },
    { label: "Fight her.", hint: "Cunning. She has studied you for a year.",
      check: { stat: "cunning", dc: 14, dcScale: 2, fatal: 3, fatalKind: "murdered",
        fatalText: "She knows about the old wound in your knee. She knows which way you turn. She has had a year, and you've had since Tuesday.",
        fatalCause: "Killed in an empty car park by Maren Sable, for her brother." },
      success: { text: "It ends with her on her knees and your blade at her neck. You could take her {{core}} too. You put the blade away. Neither of you can think of anything to say, so you both just leave.", effects: { stats: { vitality: -3, renown: 4, cunning: 2, tether: -1 } } },
      failure: { text: "She beats you, and then she stops, with the point an inch from your eye, and says his name so that you'll have to remember it. Benedek. You do remember it.", effects: { stats: { vitality: -7, willpower: 1 } } } },
    { label: "Give her the essence I took from him, and more.", effects: { stats: { essence: -5, willpower: 1, renown: 2 } },
      text: "It hurts you to pull it out and it hurts her to hold it, because it is his. She keeps it in both hands all the way back to her car, the way people carry a full bowl." },
  ],
}),
ev({
  id: "cq_found_you",
  title: "A Knock In The New City",
  text: "You moved here to be nobody. You have a flat with a broken window, a greengrocer who calls you by the wrong name, and a year of peace.\n\nThe man at the door is Anselm Roake, who used to be your neighbour in the old place. He has walked a long way. \"You left the week before it got bad,\" he says. \"I'm not blaming you. I only wanted to see whether it was true that you were fine.\"",
  choices: [
    { label: "Let him in. He can have the bed.", effects: { stats: { tether: 3, renown: 1 } },
      text: "He stays for nine weeks. He fixes the window. When he leaves he tells the greengrocer your real name, and from then on you get the good tomatoes, and the phone starts to ring again." },
    { label: "Go back with him and see what is left.", hint: "Perception. You know those streets. Something there has changed.",
      check: { stat: "perception", dc: 13, dcScale: 2, fatal: 5, fatalKind: "gate",
        fatalText: "Your old street is exactly as you left it. That should have been the first thing to frighten you.",
        fatalCause: "Killed on their own old street, by the thing that had been keeping it tidy." },
      success: { text: "Your old street is exactly as you left it, lights on, kettles warm, and nobody inside. You find what has been keeping it like that, in the cellar of number nine, and you close its eyes for good. Then you and Anselm turn the kettles off, one house at a time.", effects: { stats: { perception: 3, renown: 4 }, kill: { rank: 2, size: 2 } } },
      failure: { text: "You get as far as your own front door. Something inside says, in your voice, that it will be right there. You and Anselm don't stop running until the ring road.", effects: { stats: { vitality: -4, willpower: -1 } } } },
    { label: "Tell him he has the wrong address.", effects: { stats: { cunning: 2, tether: -2 } },
      text: "\"My mistake,\" says Anselm, who sat with you the night your tooth went bad. He takes his hat off to you, and puts it back on, and goes down the stairs." },
  ],
}),
ev({
  id: "cq_someone_went",
  title: "The {{well}} You Said No To",
  text: "Somebody went in your place. She's nineteen, her name is Tamsin Halloran, and she came out of it {{a r2}}.\n\nShe comes to see you because your name was first on the list and she wanted to know what kind of person crosses it out. She hasn't slept properly since. She keeps the light behind her, and she looks at your garden for a long time.\n\n\"Was there a trick to it?\" she says. \"Saying no?\"",
  choices: [
    { label: "Show her the garden. That's the trick.", effects: { stats: { tether: 2, willpower: 2 } },
      text: "You give her a trowel. She's terrible at it. She comes back in spring, and the spring after, and tells you about the Third {{trial}} the way other people's children tell them about a job offer in another country." },
    { label: "Ask her what it was like. Tell her I have changed my mind.", requires: { chapter: ["awakened"] },
      effects: { stats: { perception: 2 }, flags: { remove: ["declined_second"] }, later: { id: "aw_second", in: 2 } },
      text: "She tells you everything, and it takes all night, and none of it will apply to yours. At the door she writes down where the next one is growing. \"Don't go because of me,\" says Tamsin, and you both know that you are." },
    { label: "Tell her the truth. I was afraid.", effects: { stats: { willpower: 3, renown: -1 }, flags: { add: ["answered_for_it"] } },
      text: "\"Oh, good,\" Tamsin says, and sits down on your step as if somebody had cut a string. \"So was I. Nobody else will say it.\"" },
  ],
}),
ev({
  id: "cq_who_you_sent",
  title: "Three Names On A Form",
  text: "You signed the form that sent other {{r1s}} to that {{rift}}. There's a second form, for afterwards, and it needs your signature as well.\n\nBram Aldous, thirty-one, returned. Lucine Okafor, twenty-six, returned, injured. Piet Marrow, nineteen, and then a box with nothing written in it, because the clerk wasn't sure how you would like it to be put.",
  choices: [
    { label: "Write it myself, and take it to his family.", effects: { stats: { willpower: 2, tether: 1, renown: 3 }, flags: { add: ["answered_for_it"] } },
      text: "They live over a launderette. His father reads the form twice and asks if you were there. You say no. He thanks you for saying so, and that's the worst moment of the year." },
    { label: "Go back to that {{rift}} and finish what they started.", hint: "Willpower. It has eaten since then.",
      check: { stat: "willpower", dc: 15, dcScale: 2, fatal: 4, fatalKind: "gate",
        fatalText: "It has eaten since then. It stands the way Piet Marrow used to stand, and you hesitate.",
        fatalCause: "Killed at {{a rift}} after sending other people there first." },
      success: { text: "It has eaten since then, and now it stands the way Piet Marrow used to. You don't let that slow you down. You bring back his boots, because there's somebody who will want them.", effects: { stats: { vitality: -3, renown: 5, willpower: 2 }, kill: { rank: 3, size: 2 } } },
      failure: { text: "It has eaten since then. You close the {{rift}} in the end with your back against it, and Lucine Okafor, who should have been in hospital, pulling you out by the collar.", effects: { stats: { vitality: -7, renown: 2 }, kill: { rank: 3, size: 1 } } } },
    { label: "Sign it. That's what rank is for.", effects: { stats: { cunning: 3, tether: -2 } },
      text: "The clerk fills in the box for you, in a neat hand. There will be other forms. You buy a better pen." },
  ],
}),
ev({
  id: "cq_the_leash",
  title: "What The Patron Wants",
  requires: { chapter: ["ascended"], flags: { all: ["clan_owned"] } },
  text: "The {{house}} that pays you has kept every promise: the flat, the money, the invitations. The woman who manages your account is called Isaura Penn. She remembers your birthday. She has never once raised her voice.\n\nToday she mentions, while pouring, that a Third {{well}} is growing in the south, and that it has been given to somebody else. The next one will be too. There'll always be a reason, she says, quite kindly. She thought you'd rather know than keep waiting.",
  choices: [
    { label: "Put the cup down and take my name back.", hint: "Cunning. There's a contract, and she wrote it.",
      check: { stat: "cunning", dc: 15, dcScale: 2 },
      success: { text: "You've read the contract more carefully than she expects. There's a clause about dying, and you were legally dead for four minutes last spring. Isaura Penn reads it, and reads it again, and laughs out loud, and you're free by dinner time.", effects: { stats: { cunning: 3, willpower: 3 }, flags: { remove: ["clan_owned"], add: ["broke_contract", "off_the_leash"] } } },
      failure: { text: "She lets you go. She also lets everybody know the terms: the flat, the essence, the name on the door, all of it back by the end of the week. You walk out owning a coat. But you do walk out.", effects: { stats: { essence: -6, renown: -8, willpower: 2 }, flags: { remove: ["clan_owned"], add: ["broke_contract", "off_the_leash"] } } } },
    { label: "Stay. It's warm in here.", effects: { stats: { renown: 5, essence: 4, willpower: -2 } },
      text: "\"I'm glad,\" says Isaura Penn, and she is. She sends a better flat. On some nights, from its windows, you can see the light of the {{well}} you didn't get." },
    { label: "Ask for the {{well}} as a favour, and offer thirty years of service for it.", effects: { years: 30, stats: { renown: 4, cunning: 2, tether: -1 }, flags: { remove: ["clan_owned"] } },
      text: "You guard their convoys, sit behind their negotiators, and close the {{rifts}} they don't want discussed. Thirty years, to the day. Isaura Penn is old when she hands you back the contract, and her hand shakes, and she says that nobody else ever thought to just ask." },
  ],
}),
ev({
  id: "cq_the_answer",
  title: "The {{houses}} Answer",
  requires: { chapter: ["ascended", "transcendent"] },
  text: "{the offence}. For a while nothing happens.\n\nThen, in one week: the {{fort}} can't find your room. Your supplier has retired. And {{a r2}} named Corvin Thale, who has fought eleven duels for the {{houses}} and talks about them like dentistry, sends a card with a time and a place on it.",
  choices: [
    { label: "Meet Corvin Thale.", hint: "Willpower. He has done this eleven times.",
      check: { stat: "willpower", dc: 18, dcScale: 2, fatal: 3, fatalKind: "murdered",
        fatalText: "\"Do try to breathe out,\" Corvin Thale says, at the end. He really does talk about it like dentistry.",
        fatalCause: "Killed by Corvin Thale, on behalf of people who didn't bother to come." },
      success: { text: "It takes most of a morning. When it is finished he sits against a wall holding his side and asks, with real interest, how you did the thing with your left hand. The {{houses}} find your room again. It's a bigger room.", effects: { stats: { renown: 8, vitality: -3, willpower: 2 }, flags: { add: ["beat_thale"] } } },
      failure: { text: "He could finish it. He looks at the people who came to watch, then at you, and says that he was paid for a lesson. You learn it for two months, lying down.", effects: { stats: { vitality: -7, renown: -3, willpower: 1 } } } },
    { label: "Send the card back with a list of everyone they have done this to.", hint: "Cunning. You'll need the list first.",
      check: { stat: "cunning", dc: 15, dcScale: 2 },
      success: { text: "Forty-one names, with dates. You send it to the {{houses}}, and by accident to everybody else. Corvin Thale turns out to be number twenty-nine. He doesn't come to the appointment, and after that he doesn't work for them.", effects: { stats: { cunning: 3, renown: 7 } } },
      failure: { text: "Nine of the names are wrong, and they publish the nine. For a season you're a funny story told at dinners you used to be invited to.", effects: { stats: { renown: -8, cunning: 1 } } } },
    { label: "Leave the {{fort}} and live where they don't send cards.", effects: { stats: { perception: 3, renown: -4, tether: 1 }, years: 6 },
      text: "A fishing town with one good road. Nobody in it can name a single {{house}}. You close its only {{rift}} every other autumn, and they pay you in smoked eel, and you stay for six years." },
  ],
}),
ev({
  id: "cq_quiet_friends",
  title: "The People Who Move Quietly",
  requires: { chapter: ["ascended", "transcendent"] },
  text: "You thought you had disappeared rather well. Then a librarian stamps your book, and there's a street name under the stamp.\n\nThere are six of them in the back of a shop that mends umbrellas, all {{r2s}}, all officially retired, or drowned. The one who speaks is Father Dunmore, who was never a priest. Each of them was once told, very politely, not to become {{a r3}}. They've been comparing notes for thirty years.",
  choices: [
    { label: "Give them my notes, and take a copy of theirs.", effects: { stats: { cunning: 4, perception: 2 }, flags: { add: ["umbrella_shop"] } },
      text: "Theirs run to four hundred pages. It's a map of every {{well}} in the last century, and who was told that it had already been taken. You read it in one night, with your coat on." },
    { label: "Ask them why they're hiding instead of climbing.", hint: "Willpower. You mean it, and they will hear that.",
      check: { stat: "willpower", dc: 17, dcScale: 2 },
      success: { text: "Nobody speaks for a while. Then a woman who drowned in the spring of a year before you were born says, \"Well, I'm not doing anything on Thursday.\" Two of them go for {{a well}} within the year. One comes back, and sends you an umbrella.", effects: { stats: { willpower: 4, renown: 2 }, flags: { add: ["umbrella_shop"] } } },
      failure: { text: "\"There were nine of us,\" says Father Dunmore, and goes on mending. You're shown out through the shop, and somebody presses a small black umbrella into your hand, because it's raining.", effects: { stats: { willpower: -1, tether: 1 } } } },
    { label: "Leave. Six people who know my name is five too many.", effects: { stats: { cunning: 2, perception: 2 } },
      text: "You burn the book and move that night. A week later the shop burns as well. You never find out whether you were careful, or whether you were followed there." },
  ],
}),
ev({
  id: "cq_empty_shelves",
  title: "The Price Of Your Own Name",
  text: "You kept your people independent, and the envoy who took that answer home was as polite as ever.\n\nThis winter {org} can't buy medicine. Nobody refuses. There's a shortage, a form, a flood on the road. {second} lays fifteen letters of regret on the table side by side, and every one of them has been folded by the same machine.",
  choices: [
    { label: "Run the medicine in ourselves, at night, past their checkpoints.", hint: "Cunning. Somebody in your company knows a road.",
      check: { stat: "cunning", dc: 14, dcScale: 2 },
      success: { text: "The road is a drain. You go through it nine times that winter, and not one of your people dies of anything with a cure. The envoy sends a box of oranges in the spring. It's as close as they come to applause.", effects: { stats: { cunning: 3, renown: 4 }, org: { grow: 2 } } },
      failure: { text: "They're waiting at the far end of the drain with lamps and a photographer. You get your people out. You don't get the medicine out, and it was a long winter.", effects: { stats: { vitality: -3, renown: -2 }, org: { grow: -2 } } } },
    { label: "Pay three times the price out of my own pocket.", effects: { stats: { essence: -4, tether: 1, renown: 2 }, org: { grow: 1 } },
      text: "It costs you most of what you had put aside for yourself. {second} enters it in the book as weather damage. Everybody knows, and nobody says anything, but your boots are always clean after that." },
    { label: "Swear to them after all.", effects: { stats: { essence: 4, renown: -3, willpower: -2 }, org: { sworn: true }, flags: { add: ["org_sworn"], remove: ["stayed_independent"] } },
      text: "The medicine arrives before the ink is dry. It had been in a warehouse two streets away since October. {second} takes down the old banner, and folds it, and you don't ask where it goes." },
  ],
}),
ev({
  id: "cq_the_archive",
  title: "The Ones You Left",
  text: "Everything you see in {{a trial}} really happened once, to somebody. The archive in the {{fort}} is where you go to find out who.\n\nThe archivist, a dry old man named Osric Pell, brings you a box. You aren't the first person to ask for it. In the box is a list, copied from a stone, of the people who were left behind there. You read the names, and you can put a voice to every one of them.",
  choices: [
    { label: "Copy it out by hand and take the copy with me.", effects: { stats: { willpower: 3, essence: 1 } },
      text: "It takes four days. Osric Pell brings you soup on the second, without comment. On the last page he has already ruled a line for you, at the bottom, for the date." },
    { label: "Ask whether anyone ever went back for them.", effects: { stats: { perception: 3, tether: 1 } },
      text: "\"The first time it happened? No,\" says Osric Pell. \"Of the people who go into that {{trial}} now, about one in five.\" He looks at you over his glasses until he has worked out which kind you are. \"It was a very hard {{trial}},\" he says, and takes the box away." },
    { label: "Close the box. They were dead before I was born.", effects: { stats: { cunning: 2, willpower: 1, tether: -1 } },
      text: "It's true, and you say it again on the way down the stairs. You hear one of the voices on the landing, asking whether you've seen the way out." },
  ],
}),
ev({
  id: "cq_the_song",
  title: "The One Who Stayed",
  text: "There's a song that children skip rope to in the lower {{fort}}. You've walked past it a hundred times. Today you hear the words.\n\nThe song is about the place in your {{trial}}. There's a stranger in it who could have got away, and who stays for somebody else. The girl holding the end of the rope is called Petra Nwosu, and she says that it's very old. Her grandmother's grandmother had it.\n\nIt can't be about you. In the real story, a thousand years ago, nobody stayed.",
  choices: [
    { label: "Ask her to sing it again, and learn it.", effects: { stats: { tether: 2, willpower: 2 } },
      text: "There's a verse about the stranger's face, which is wrong, and one about what the stranger said, which is right, to the word. You go home and don't tell anyone. You hum it on the way into {{rifts}} for the rest of your life." },
    { label: "Find out how old it really is.", hint: "Perception. Somebody must have written it down.",
      check: { stat: "perception", dc: 14, dcScale: 2 },
      success: { text: "The oldest copy is nine hundred years old. The ink is right, the paper is right. In the margin somebody has written: they could have gone, and they didn't. You sit in the reading room until they put the lamps out.", effects: { stats: { perception: 3, essence: 4 } } },
      failure: { text: "Everybody has it from somebody else. You get as far as a great-aunt in a home by the sea, who takes your hand and says, \"You took your time,\" and won't explain, and may only have meant lunch.", effects: { stats: { perception: 1, tether: 1 } } } },
    { label: "Take the other end of the rope.", effects: { stats: { vitality: 2, tether: 2 } },
      text: "You're asked to leave after ten minutes for being, in Petra Nwosu's professional opinion, far too good at it. It's the best afternoon of that year." },
  ],
}),
    ],
  });
})();
