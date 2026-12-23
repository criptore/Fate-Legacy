/* =============================================================
   ARCHON AND LUMINARY: A LIFE WORTH LIVING AT THE TOP
   Until v0.5.0 these two ranks had six events between them. This pack
   gives both recurring content.

   An Archon's Dominion counts Bastions: each adds +1 to dangerous checks
   (up to +3) and is shown on the roll line.
   See docs/content/high-rank-events.md.
   ============================================================= */
Pack.add({
  id: "high-rank-events",

  achievements: {
    held_the_line: { name:"Held the Line", desc:"You held one part of the front for forty years, and it didn't move." },
    great_citadel: { name:"Three Walls", desc:"You held three {{forts}} at once." },
  },

  events: [
/* ---------------------------------------------------- ARCHON ---- */
{
  id:"sv_citadel", chapter:"supreme", weight:26, cooldown:16, days:120,
  requires:{ flags:{ none:["domain_full"] } },
  title:"{{A fort}} With No Lord",
  text:"The lord of one of the {{forts}} is dead, and nobody has replaced him. Several thousand frightened people are still living behind the walls.\n\nWhoever takes it gets the walls, the {{crossing}} and the people. Two others are already on their way.",
  variants:[
    "Far out in the {{farside}}, off every map, somebody has found an old {{fort}} with {{a crossing}} that still works.\n\nIt doesn't belong to anyone yet. By the end of the year it will.",
    "You've had a message from {{a fort}} in the north. Their lord is dead, there are {{monsters}} at the walls, and they'd rather belong to you than to whoever else is coming.\n\nIt's signed by a cook.",
  ],
  choices:[
    { label:"Take it by force, before the others do.", hint:"Willpower",
      check:{ stat:"willpower", dc:24, dcScale:4, fatal:6, fatalKind:"war",
        fatalText:"Another {{r4}} got there first, with an army.",
        fatalCause:"Killed by another {{r4}}, fighting over {{a fort}}." },
      success:{ text:"It's yours by nightfall. The people watch you from the walls and don't cheer. They'd like to know what kind of lord you are first.", effects:{ stats:{ renown:8, vitality:-4 }, domain:1 } },
      failure:{ text:"You take it. It costs you ten years of healing, and the people inside don't like you.", effects:{ stats:{ vitality:-8, renown:2 }, domain:1 } } },
    { label:"Protect the people first, and let them decide.", hint:"Perception",
      check:{ stat:"perception", dc:22, dcScale:4, fatal:6, fatalKind:"gate",
        fatalText:"The thing outside was older than the walls. It was only waiting for somebody worth eating.",
        fatalCause:"Killed defending {{a fort}} that wasn't theirs yet." },
      success:{ text:"You stand on those walls for a year. Then the cook comes up with some soup, and tells you there's been a vote.", effects:{ stats:{ renown:10, willpower:3 }, domain:1, kill:{ rank:5, size:1 } } },
      failure:{ text:"You hold the walls. Half of them want you. The other half pack up and leave, and take the flag with them.", effects:{ stats:{ vitality:-6, renown:3 } } } },
    { label:"Leave it. You have enough to look after.", effects:{ stats:{ willpower:3, cunning:2 } },
      text:"One of the others takes it. You hear that he's strict, but the roofs don't leak." },
  ]
},
{
  id:"sv_fealty", chapter:"supreme", weight:20, cooldown:24, days:150,
  title:"Three {{r3s}} At Your Door",
  text:"{{A r4}} is supposed to have {{r3s}} who swear to obey. That's how the other three do it.\n\nThis morning three of them are waiting in your hall. Ilse is very young. Old Bram has lived longer than you have. The third one, Teodora, has already served two lords, and both of them are dead.",
  choices:[
    { label:"Accept, and give each of them {{a fort}} to defend.", effects:{ stats:{ renown:8, cunning:2 }, flags:{ add:["sworn_saints"] } },
      text:"They kneel, one at a time. Bram needs help getting up again. Nobody laughs." },
    { label:"Tell them to stand up. You want partners, not servants.", hint:"Cunning",
      check:{ stat:"cunning", dc:22, dcScale:4 },
      success:{ text:"Ilse and Bram stay. They argue with you all the time, and they're worth ten servants. Teodora leaves and tells everybody. Within ten years, {{r3s}} are coming to you from all over.", effects:{ stats:{ renown:12, willpower:2 }, flags:{ add:["free_saints"] } } },
      failure:{ text:"They think you're weak. All three of them leave, and one goes to work for somebody who wants your {{forts}}.", effects:{ stats:{ renown:-6 } } } },
    { label:"Ask Teodora what killed her first two lords.", hint:"Perception",
      check:{ stat:"perception", dc:22, dcScale:4 },
      success:{ text:"Nobody has ever asked her. She thinks about it. \"They stopped going out themselves,\" she says. \"They sent people. After a while, they didn't know what they were sending them to.\"", effects:{ stats:{ perception:4, willpower:4 }, flags:{ add:["knows_the_fall"] } } },
      failure:{ text:"She tells you a story, and most of it is true. It takes you three centuries to find out which part wasn't.", effects:{ stats:{ cunning:2 } } } },
  ]
},
{
  id:"sv_godgrave", chapter:"supreme", weight:18, cooldown:30, days:200,
  requires:{ flags:{ none:["neutral"] } },   // they said no to this war once already
  title:"{{Deadsun}}",
  text:"Long ago one of the old suns died and fell out of the sky. Its skeleton is still lying there, thousands of kilometres long, on a plain of ash. That's {{deadsun}}. It's always twilight there.\n\nThe {{houses}} are fighting a war across its shoulders. Under the ribs there are lost {{forts}}, and things that have been living in the dark since the day it fell.\n\nBoth sides want you to fight for them. They aren't asking nicely.",
  choices:[
    { label:"Go down under the ribs and look for a lost {{fort}}.", hint:"Willpower. Very few people come back up.",
      check:{ stat:"willpower", dc:26, dcScale:4, fatal:5, fatalKind:"war",
        fatalText:"Something from the {{dark6}} lives down there. You went alone.",
        fatalCause:"Killed under the ribs of {{deadsun}}." },
      success:{ text:"You find one beneath the seventh rib. Black walls, {{a crossing}} that still works, and dust on every table. You make it yours, and by the next morning both armies are looking over their shoulders.", effects:{ stats:{ renown:12, vitality:-6 }, domain:1, kill:{ rank:5, size:1 } } },
      failure:{ text:"You find one, but you can't hold it. You come back up with your life and a few new nightmares.", effects:{ stats:{ vitality:-10, willpower:3 } } } },
    { label:"Hold part of the front line.", hint:"Vitality. You'll be facing another {{r4}}.",
      check:{ stat:"vitality", dc:26, dcScale:4, fatal:5, fatalKind:"war",
        fatalText:"The other {{r4}} comes in person, and they've brought their whole {{realm}} with them.",
        fatalCause:"Killed by another {{r4}} on the shoulder of {{deadsun}}." },
      success:{ text:"You hold it for forty years. It doesn't move by a metre. The people behind you grow up, get married, and forget that there's a war on.", effects:{ years:40, stats:{ renown:14, vitality:-6 }, flags:{ add:["held_the_line"] } } },
      failure:{ text:"You hold it, only just. The ash is a different colour where you were standing.", effects:{ stats:{ vitality:-12, renown:6 } } } },
    { label:"Refuse both sides, and go and close {{rifts}} instead.", effects:{ stats:{ willpower:4, renown:-4 }, flags:{ add:["neutral"] } },
      text:"You close thirty-one of them while they fight over a dead thing's bones. Both sides send you angry letters." },
  ]
},
{
  id:"sv_waking", chapter:"supreme", weight:14, cooldown:40, days:60,
  title:"One Day At Home",
  text:"You can still visit the {{homeside}}, but it's getting harder. Street lights go out when you walk under them. People cross the road and don't know why.\n\nYou go back to the street where you grew up. There's a park there now, with a small statue of a seventeen-year-old. It's supposed to be you. It doesn't look like you at all.",
  choices:[
    { label:"Sit in the park all day.", effects:{ stats:{ tether:3, willpower:3 } },
      text:"A little girl sits down next to you and tells you about the statue. She gets most of it wrong. You don't correct her." },
    { label:"Find the families of the people who died next to you, and help them.", effects:{ stats:{ tether:2, renown:4, essence:-3 }, flags:{ add:["went_home"] } },
      text:"You still know all the names. There are nineteen families. That year they each have a piece of luck they can't explain." },
    { label:"Go back to the {{farside}}. Nothing here is yours any more.", effects:{ stats:{ tether:-2, essence:4 }, flags:{ add:["let_go"] } },
      text:"You're gone before the street lights come back on." },
  ]
},

/* ----------------------------- SACRED ------------------------------ */
{
  id:"sc_earth", chapter:"sacred", weight:22, cooldown:30, days:300,
  title:"The Window",
  text:"You can't go home any more. You tried it once, and the sea started to boil.\n\nBut at the edge of the {{farside}} there are places where the wall is so thin that you can see through it. You're watching a bus stop. There's a woman there with your grandmother's face, ten generations later. She's late for work.",
  choices:[
    { label:"Just watch.", effects:{ stats:{ willpower:6, tether:1 } },
      text:"Her bus comes. You're ridiculously happy about it." },
    { label:"Send a warning before the next {{rift}} opens.", hint:"Cunning",
      check:{ stat:"cunning", dc:30, dcScale:4 },
      success:{ text:"A hundred people have the same dream. In the morning they all take their children and leave, feeling silly.\n\nAt noon {{a rift}} opens on their street. Nobody's there.", effects:{ stats:{ renown:10, essence:-6 }, flags:{ add:["carried_them"] } } },
      failure:{ text:"The wall throws you out before you've finished. A hundred people wake up with a headache. The next day you feel the {{rift}} open, and you can't do anything.", effects:{ stats:{ essence:-8, willpower:-2 } } } },
    { label:"Stop looking. It only hurts.", effects:{ stats:{ essence:10, tether:-2 } },
      text:"You turn away. You come back a century later, just once, to check on the bus stop." },
  ]
},
{
  id:"sc_bones", chapter:"sacred", weight:18, cooldown:40, days:500,
  title:"The Dead Sun",
  text:"You go back to {{deadsun}}, and this time it's different. This skeleton used to be somebody like you.\n\nThey were a person first. They climbed all the way up, and became a sun, and then something killed them. Now people fight wars on their bones.\n\nThere's a place inside the skull where the bone is still warm.",
  choices:[
    { label:"Go there and listen.", hint:"Perception",
      check:{ stat:"perception", dc:30, dcScale:4, fatal:6, fatalKind:"war",
        fatalText:"It's been dead for a very long time. It still doesn't like visitors.",
        fatalCause:"Killed by what was left inside the skull of {{deadsun}}." },
      success:{ text:"One last thought is still going round in there. It isn't about power or about dying. It's a name, and then: did somebody lock the door?\n\nYou sit there for a long time.", effects:{ stats:{ perception:8, willpower:4 }, flags:{ add:["heard_the_bones"] } } },
      failure:{ text:"You only hear the wind. It's enough. You leave quickly.", effects:{ stats:{ willpower:-3 } } } },
    { label:"Leave them in peace.", effects:{ stats:{ willpower:5, tether:1 } },
      text:"You brush the ash off the forehead, as far as you can reach. Then you go." },
  ]
},
{
  id:"sc_worship", chapter:"sacred", weight:16, cooldown:40, days:400,
  title:"They're Praying To You",
  text:"In a small {{fort}} at the edge of the {{farside}}, a few people have started praying to you. They use a nickname you had when you were {{a r1}}. You'd forgotten it.\n\nYou can feel them every evening, like a draught under a door. There are more of them each year.",
  choices:[
    { label:"Answer them, once.", effects:{ stats:{ renown:16, essence:-6, tether:1 } },
      text:"You say good evening. Two of them faint. The third says good evening back." },
    { label:"Let them pray, and say nothing.", effects:{ stats:{ willpower:6 } },
      text:"They mostly ask for rain and good exam results. You start looking forward to it." },
    { label:"Tell them, in a dream, to look after each other instead.", hint:"Cunning",
      check:{ stat:"cunning", dc:30, dcScale:4 },
      success:{ text:"It takes a while, but it works. A hundred years later the chapel is a school, and nobody remembers what it used to be. It's a good school.", effects:{ stats:{ cunning:6, renown:6 } } },
      failure:{ text:"They wake up and tell everyone that you spoke to them. The next evening there are twice as many.", effects:{ stats:{ renown:8, essence:-4 } } } },
  ]
},
  ],

  patch() {
    /* The Dominion: Bastions held, as a number on the state. */
    Hooks.on("effects", (s, fx, deltas) => {
      if (!fx.domain) return;
      s.domain = Math.max(0, Math.min(3, (s.domain ?? 0) + fx.domain));
      if (s.domain >= 3) {
        for (const f of ["domain_full", "great_citadel"]) if (!s.flags.includes(f)) s.flags.push(f);
      }
    });
    /* +1 per Bastion on a dangerous check. */
    Hooks.on("checkMods", (s, c) =>
      s.rank >= 4 && s.domain > 0 && Engine.isCombat(c) ? { label:Lexicon.text("You're standing in your own {{realm}}"), value:s.domain } : null);
    /* What you have built is not offered again, and a choice marked `only` is
       hidden, not greyed out, until its flag is there. */
    Hooks.on("hideChoice", (s, c) => (!!c.effects?.flags?.add?.includes("built_refuge") && s.flags.includes("built_refuge"))
      || (!!c.only && !s.flags.includes(c.only)));
    Hooks.on("sheet", S => S.domain ? Lexicon.text(`<div class="sheet-section">{{Realm}}</div><div class="sheet-line"><span>{{Forts}}</span><span>${S.domain} · +${S.domain} in a fight</span></div>`) : null);
    Hooks.on("endTiles", S => S.domain ? [[Lexicon.text("{{Realm}}"), Lexicon.text(`${S.domain} {{${S.domain > 1 ? "forts" : "fort"}}}`)]] : null);
  },
});
