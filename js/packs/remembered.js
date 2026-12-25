/* =============================================================
   REMEMBERED
   Scenes that must not contradict the life they fall in, and the first
   week told another way to somebody who has already lived one.

   - The first week. From a second life on, "Seven Days" is replaced
     by one of WEEKS, in turn. Each does what the original does: learn
     something, say goodbye, or refuse to sleep.
     Storage: localStorage "fatelegacy.weeks" = the next one's index
   - The numbers. Once a player has given the map of the Breaches to the
     newspapers (`tc_public`, js/packs/threads.js) nobody can treat
     them as a secret: "They're Lying About The Numbers" is not dealt
     any more, and "Medium" is dealt instead.
   - The Fourth and Fifth Ordeals are offered in new words in later lives.
   See docs/content/remembered.md.
   ============================================================= */
(() => {
  const KEY = "fatelegacy.weeks";
  const WEEKS = ["wk7_list", "wk7_visit", "wk7_yard"];
  const beenHere = () => (globalThis.LegacyHall?.read() ?? []).length > 0;

  function nextWeek() {
    let n = 0;
    try { n = parseInt(localStorage.getItem(KEY), 10) || 0; } catch {}
    try { localStorage.setItem(KEY, String((n + 1) % WEEKS.length)); } catch {}
    return WEEKS[n % WEEKS.length];
  }
  Hooks.on("freshEvents", (list, s) => {
    if (s.seed != null || !list.some(e => e.id === "as_opening") || !beenHere()) return list;
    s.seen.as_opening = 1;
    return [Engine.eventById(nextWeek())];
  });

  const week = (id, title, text, choices) => ({ id, title, text, choices, scripted: true, once: true, days: 0, fixedTime: true });
  const ask = (label, hint, win, lose) => ({ label, hint: `Perception. ${hint}`, check: { stat: "perception", dc: 7 },
    success: { text: win, effects: { stats: { perception: 2, willpower: 2 }, flags: { add: ["forewarned"] } } },
    failure: { text: lose, effects: { stats: { perception: 1 } } },
    effects: { goto: "as_lastnight" } });
  const farewell = (label, text) => ({ label, text, effects: { stats: { willpower: 2, vitality: 1 }, flags: { add: ["said_goodbye"] }, goto: "as_lastnight" } });
  const awake = (label, text) => ({ label, text, hint: "Nobody has ever managed it.", effects: { stats: { vitality: -2, willpower: 3 }, flags: { add: ["fought_sleep"] }, goto: "as_lastnight" } });

  const self = (stat, need, more) => ({ stat, dc: need, dcSelf: true, ...more });

  Pack.add({
    id: "remembered",
    events: [
week("wk7_list", "Things To Do", "{opening}\n\nYou've got a few days. You find an old envelope and a pencil, and you write THINGS TO DO on it, and you underline that. Then you sit there.", [
  ask("Learn one useful thing, from somebody who's good at it.", "There's a locksmith who came back from his.",
    "His shop's on Canal Street. He makes you open the same padlock for two days. \"There's always something broken in there,\" he says, \"and it's never the thing that's making the noise.\"\n\nOn the third day you do it with your eyes shut. He gives you the padlock.",
    "He's got a queue. He says to come back on Friday. On Friday he shows you how to hold the pick, and then his lunch comes."),
  farewell("Cook for everybody. Use every pan.",
    "You make far too much. People you hardly know come up the stairs with bowls. Somebody's uncle sings.\n\nNobody asks what it's for. By the end there are four people washing up, and they won't let you help."),
  awake("Cross out THINGS TO DO. Write STAY AWAKE.",
    "You clean the oven. You learn the names of all the night buses. On the fifth night you're standing on one leg in the kitchen, because somebody told you that it helps, and you're winning."),
]),
week("wk7_visit", "One Thing, Not Money", "{opening}\n\nOn the second day there's a woman at the door with a clipboard and very wet shoes. The city sends somebody to everyone who gets marked. Her name's Imelda Strand, and she has got nine of you to see before dark.\n\n\"I'm allowed to do one thing for you,\" she says. \"It can't be money.\"", [
  ask("\"Tell me about one that came back.\"", "She isn't supposed to.",
    "She looks at the clipboard for a long time. Then she puts it down on the floor.\n\n\"He'd spent the whole time fighting the monster,\" she says. \"Then he saw that it was standing in front of something. He said that he wished he'd looked at the room first.\" She picks the clipboard up. \"That isn't on the form.\"",
    "She tells you about three of them. She can't remember which one came back. You write down all three."),
  farewell("\"Take a letter. Only if I don't.\"",
    "It takes you until dark to write half a page. She waits on the stairs. She reads the address, and says that she won't post it, she'll take it there herself. Is there a dog?"),
  awake("\"Keep me awake.\"",
    "She does her other eight and comes back at nine o'clock with a trumpet. She can't play it.\n\nYou last three nights longer than the doctor said. So does the whole street."),
]),
week("wk7_yard", "Everybody's An Expert", "{opening}\n\nBy the evening there are five people in the yard who all know exactly what you should do about it. One of them has brought a mattress, so that you can practise falling.", [
  ask("Ask the one at the back who hasn't said anything.", "He's got two fingers on that hand.",
    "\"Walk round it first,\" he says. \"Whatever it is. All the way round, before you touch anything. I didn't.\"\n\nHe makes you do it with the mattress. He makes you do it nineteen times.",
    "He goes bright red. He only came for the mattress, he says. It's his."),
  farewell("Send them home. There are people you'd rather see.", "{goodbye}"),
  awake("Practise falling until you're too sore to sleep.",
    "You fall off a chair, a table and a shed. Every time you lie down, something hurts too much, and you get up again. The doctor's date goes by. You're still here. You're on the shed."),
]),
{
  id: "rm_medium", weight: 60, once: true, days: 90,
  requires: { chapter: ["ascended", "transcendent"], flags: { all: ["tc_public"] } },
  title: "Medium",
  text: "Everybody knows how many there are now. You saw to that. So these days they lie about the size.\n\nTonight's is \"medium\". It says so on the sheet, and somebody has gone over the word twice in biro. There are nine {{r1s}} in the van with you. The youngest is called Cass Idley, and she's the one holding the sheet.\n\n\"My mum lived in a medium,\" she says.",
  choices: [
    { label: "Tell the van to wait. Ring the office, and ask who wrote it.", hint: "Cunning",
      check: self("cunning", 5, { fatal: 5, fatalKind: "gate", fatalText: "You're still on hold when it comes through the side of the van.", fatalCause: "Killed on the phone, outside {{a rift}} that was graded medium." }),
      success: { text: "You get passed on six times. The sixth is a man called Desmond Ash, and he's quiet for a bit, and then he says, \"Don't go in there. Oh God. Is she in the van? Cass? She's my sister's girl.\"\n\nThey send forty people. It takes all forty. After that the word on the sheets is in type, and it's the right one, for nearly ten years.", effects: { stats: { cunning: 4, renown: 5 }, flags: { add: ["carried_them"] } } },
      failure: { text: "You're on hold for twenty minutes. It's a waltz. Then the street lights go out, one after the other, coming towards you, and nobody needs to ask any more.\n\nSeven of you get home. Cass Idley does.", effects: { stats: { vitality: -6, renown: -2 }, kill: { rank: 3, size: 1 } } } },
    { label: "Send the nine of them home, and go in.", hint: "Vitality",
      check: self("vitality", 6, { fatal: 4, fatalKind: "gate", fatalText: "It wasn't a medium. It wasn't even a large.", fatalCause: "Killed alone in {{a rift}} that was graded medium." }),
      success: { text: "It's as big as a cathedral in there, and there's one of it, and it's old. You come out on your hands and knees at about six.\n\nThe van's still there. None of them went home. They've got a blanket, and Cass Idley has crossed out the word, and written something shorter.", effects: { stats: { vitality: -5, renown: 7, willpower: 2 }, kill: { rank: 3, size: 2 } } },
      failure: { text: "You close it. You can't stand up afterwards. Nine people who'd been told to go home come in and get you, and one of them loses a foot doing it.", effects: { stats: { vitality: -8, tether: 2 }, kill: { rank: 3, size: 1 } } } },
    { label: "Go in together. They were going to have to learn.", hint: "Willpower",
      check: self("willpower", 6, { fatal: 4, fatalKind: "gate", fatalText: "You tell them to stay behind you. There isn't a behind.", fatalCause: "Killed with nine others in {{a rift}} that was graded medium." }),
      success: { text: "You go in as ten, and you make them count out loud. Ten, says the last one, every time. Ten. Ten.\n\nTen, when you come out.", effects: { stats: { vitality: -3, willpower: 3, renown: 4 }, kill: { rank: 3, size: 2 } } },
      failure: { text: "You make them count out loud. For a long time it's ten. Then it's eight. Nobody stops counting.", effects: { stats: { vitality: -6, willpower: -2 }, kill: { rank: 3, size: 1 } } } },
  ],
},
    ],
    patch() {
      const get = id => Pack.byId(id);
      const none = (id, ...flags) => { const ev = get(id); ((ev.requires ??= {}).flags ??= {}).none = [...(ev.requires.flags.none ?? []), ...flags]; };
      none("ms_worse", "tc_public");
      none("st_lineage_end", "heir");
      get("st_lineage_end").requires.house = false;

      get("st_fourth").variants = [
        "A hole has opened under the old observatory, and nobody can hear the bottom. They've dropped a piano down it.\n\nIt's {{a well}}, and there's a Fourth {{trial}} in it. {{archon1}}, {{archon2}} and {{archon3}} came up out of one of those, and they rule the {{houses}}, and if you ask them what's down there they change the subject. You'd live for six thousand years. You could only come home for short visits.\n\nThe man who dropped the piano wants to know if he should put a fence round it.",
        "{{archon1}} has sent a car for you. There are two cups of tea on the table, and only yours has got any tea in it.\n\n\"There's {{a well}} open,\" you're told. \"It's deep enough for a Fourth. I'm supposed to talk you out of it.\"\n\nIt's quiet for a while. \"You'd live for six thousand years. You wouldn't be able to stay at home for more than a day or two at a time. Nobody ever asks about that part.\"",
      ];
      get("sv_fifth").variants = [
        "You find this one by how quiet it is. There hasn't been a bird within two hundred miles of it since the spring.\n\nNobody has ever come back from a Fifth {{trial}}. In the ruins of the older worlds there's a wall with instructions on it, and half of the wall has fallen down. One part you do alone, and it's about you. The other part you do with everybody else who got that far. Win them both, and you become a kind of sun.\n\nSomebody has scratched something underneath, with a nail. THEN BE CAREFUL.",
      ];

      /* The page that ends the longest lives was two lines about nobody. */
      const last = get("sv_gate");
      last.text = "They ring you last. It's a man called Osric Penn, who runs the emergency desk for a whole continent, and he's reading from a card. It's the kind of thing that you only get to say once.\n\n\"It's four hundred miles across,\" he says. \"You can see it from orbit. I did try the other {{r4s}}. They send their apologies.\" You hear him turn the card over, in case there's anything on the back.";
      last.variants = [
        "On the south coast the sea went out on Monday, and it hasn't come back. People walked out to look at the shipwrecks. Then the thing that had drunk it turned over.\n\nThe {{rift}}'s the whole length of the beach, and the beach is nine hundred miles long. There are ten thousand people out there on the sand with buckets, and they all look up as you come over.",
        "This one's as long as a range of mountains, and it's opening from the north, like a zip. A girl on a signal tower has been calling out the miles on the radio since four this morning. Nobody has told her to stop.\n\n\"Two hundred and six,\" she says. \"Two hundred and seven. Is there anybody there?\"\n\nYou're there.",
      ];

      /* It used to talk about a kill that some lives never made. */
      get("aw_echo_bind").text = "You get to this one late. The thing that came out of the {{rift}} is already dead, and two men are hosing down the road. But its shape hasn't gone. It's hanging in the air like smoke, about as high as your chest, and it has turned to look at you.\n\nYou could bind it. It would become your {{thrall}}: an empty copy with no mind of its own, that follows you, fights for you, and can die in your place. It would be made out of your own Essence, and you won't get that Essence back while you keep it.";
    },
  });
})();
