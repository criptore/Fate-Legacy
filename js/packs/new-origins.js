/* =============================================================
   NEW ORIGINS — A SWORN HOUSE, THE EVACUATION CAMPS
   Two more places to be born, each with its own difficulty and its own
   events. See docs/content/new-origins.md.
   ============================================================= */
Pack.add({
  id: "new-origins",

  origins: [
    { id:"sworn_house", name:"A Sworn House",
      desc:"Your family serves one of the {{houses}}. You have {{a trait}}, a sword and a bit of training. You also have an oath that somebody signed before you were born.",
      stats:{ willpower:2, essence:2, vitality:1, perception:1, renown:2 }, flags:["sworn_house", "obligated"],
      deviation:0 },
    { id:"evacuee", name:"The Evacuation Camps",
      desc:"{{A rift}} swallowed the place where you were born. You grew up afterwards in a row of identical tents. It was hard, but nobody there ever lied to you about the {{caller}}.",
      stats:{ willpower:3, perception:2, cunning:2, vitality:-1, renown:-2 }, flags:["evacuee"],
      deviation:1 },
  ],

  achievements: {
    kept_the_oath: { name:"Kept the Oath", desc:"You went to war for the {{house}} your family serves, and you came home." },
    went_back_to_camp: { name:"Back to the Camps", desc:"You went back to the camp you grew up in, to teach." },
  },

  events: [
/* ---------- A Sworn House ---------- */
{
  id:"or_oath", chapter:"awakened", weight:16, once:true, days:60,
  requires:{ flags:{ all:["sworn_house"] } },
  title:"The Oath Is Called",
  text:"A rider comes to your family's house before dawn. He has a letter for you, with a seal that your great-grandfather swore to obey.\n\nYour {{house}} is fighting over {{a fort}} in the {{farside}}, and it's calling in the oath. Every {{r1}} in your family has to go. The letter doesn't say anything about coming back.",
  choices:[
    { label:"Go. Your family keeps its word.", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:1, fatal:5, fatalKind:"war",
        fatalText:"The {{house}}'s {{r3s}} break through the enemy line. Before that, somebody had to stand in front of it.",
        fatalCause:"Killed in {{a house}}'s war, keeping someone else's oath." },
      success:{ text:"You come home a year later with a scar and a medal. The lord who pinned it on you had to ask for your name.", effects:{ stats:{ renown:6, willpower:2, vitality:-3 }, kill:{ rank:1, size:2 }, flags:{ add:["kept_the_oath"] } } },
      failure:{ text:"You come home. Some of your cousins don't. Your mother doesn't ask you about them.", effects:{ stats:{ vitality:-6, willpower:1 }, flags:{ add:["kept_the_oath"] } } } },
    { label:"Send a younger cousin in your place.", effects:{ stats:{ cunning:2, renown:-3 }, flags:{ add:["shirked"] } },
      text:"He goes, and he comes back. You never stop thinking about what you'd have done if he hadn't." },
    { label:"Refuse. You never signed anything.", hint:"Cunning. Your family won't like it.",
      check:{ stat:"cunning", dc:15, dcScale:2 },
      success:{ text:"You read the oath for three nights and find the way out your great-grandfather left in it. The {{house}} accepts. Your family doesn't speak to you for ten years.", effects:{ stats:{ cunning:3, renown:-2 }, flags:{ add:["broke_the_oath"] } } },
      failure:{ text:"There's no way out. Your family has to pay a fine, in public.", effects:{ stats:{ renown:-6, willpower:-1 }, flags:{ add:["broke_the_oath"] } } } },
  ]
},
{
  id:"or_heirloom", chapter:"sleeper", weight:160, once:true, days:20, fixedTime:true,
  requires:{ flags:{ all:["sworn_house"] } },
  title:"Your Grandmother's {{relic}}",
  text:"It's the week before {{noon}}, and your grandmother wants to see you.\n\nAll your life she has carried {{a relic}} and never let you touch it. Now she's holding it out to you. When she dies it will disappear with her, unless she gives it away first.\n\n\"Take it,\" she says. \"I'm not going anywhere dangerous any more.\"",
  choices:[
    { label:"Take it, and thank her.", effects:{ memory:"clan_signet", stats:{ willpower:1 } },
      text:"Her hand is warm and dry. Afterwards she looks smaller, and very pleased with herself." },
    { label:"Refuse. You want her to keep it.", effects:{ stats:{ willpower:3 } },
      text:"She's angry for an hour, and then she isn't. When she dies, years later, it goes with her. You find that you don't regret it." },
  ]
},

/* ---------- The Evacuation Camps ---------- */
{
  id:"or_camp_letter", chapter:"sleeper", weight:160, once:true, days:20, fixedTime:true,
  requires:{ flags:{ all:["evacuee"] } },
  title:"Letters From The Camp",
  text:"The camp you grew up in has written you letters. There's one from each family in your row, a whole bag of them.\n\nThey mostly say the same thing. Come back. Be careful. Don't be brave.\n\nOne is signed by the boy who used to share your tent. He was {{chosen}} two years ago and never came home. His mother has written it for him.",
  choices:[
    { label:"Read them all tonight.", effects:{ stats:{ willpower:3, tether:2 } },
      text:"You read by torchlight until morning. There are more people waiting for you than you thought." },
    { label:"Keep them closed until you come back.", effects:{ stats:{ willpower:2, cunning:1 }, flags:{ add:["sealed_letters"] } },
      text:"You put them inside your shirt. It's a promise, though you're not sure who to." },
  ]
},
{
  id:"or_army", chapter:"awakened", weight:18, once:true, days:80,
  requires:{ flags:{ all:["evacuee"] } },
  title:"Going Back",
  text:"You've just closed {{a rift}} when an officer walks up to you. She's from the Relief Army, and she's read your file.\n\nShe knows which camp you grew up in. She knows which region they moved you out of, and that it's still full of {{rifts}} and nobody lives there.\n\n\"We're going back in,\" she says. \"I thought you'd want to come.\"",
  choices:[
    { label:"Join them, and go back to where you were born.", hint:"Perception",
      check:{ stat:"perception", dc:15, dcScale:2, dcEra:1, fatal:5, fatalKind:"gate",
        fatalText:"{{A rift}} opens under your camp while everyone's asleep.",
        fatalCause:"Killed trying to take back the region they were born in." },
      success:{ text:"It takes three years. You find your town, and the street, and then the place where the house was. There's nothing left of it. You put up a flag anyway.", effects:{ stats:{ renown:8, willpower:3, vitality:-3 }, kill:{ rank:2, size:2 }, flags:{ add:["carried_them"] }, years:3 } },
      failure:{ text:"The Army takes back a part of it, and loses a lot of people. It nearly loses you.", effects:{ stats:{ vitality:-7, willpower:2 } } } },
    { label:"Go back to the camp, and teach the children.", effects:{ stats:{ renown:4, tether:3 }, flags:{ add:["went_back_to_camp"] } },
      text:"It's bigger now. You spend a year teaching anyone who will listen how to survive a First {{trial}}. Some of them do." },
    { label:"Say no. You've left all that behind.", effects:{ stats:{ cunning:2, tether:-1 } },
      text:"She gives you her card anyway. You keep it in a drawer." },
  ]
},
  ],

  patch() {
    /* Lineage: a Sworn House is a lesser Legacy Clan, so its own Attribute
       is the common case and a High House's blood is rare; the camps are like
       the outskirts. Without these weights the draw would fall back to 1 for
       every lineage, and divine blood would be common. */
    const W = {
      none:{ sworn_house:10, evacuee:74 }, thin:{ sworn_house:24, evacuee:24 }, legacy:{ sworn_house:58, evacuee:1 },
      valor:{ sworn_house:2, evacuee:0.2 }, song:{ sworn_house:2, evacuee:0.2 }, night:{ sworn_house:2, evacuee:0.2 },
      sun:{ sworn_house:0.3, evacuee:0.15 }, heart:{ sworn_house:0.2, evacuee:0.08 }, shadow:{ sworn_house:0.12, evacuee:0.12 },
    };
    for (const l of LINEAGES) {
      if (l.eventOnly) continue;
      l.weight = l.weight ?? {};
      const w = W[l.id] ?? { sworn_house:1, evacuee:1 };
      Object.assign(l.weight, w);
    }
    /* Gifts: the camps lean like the Ash Wards, a Sworn House like a High House. */
    for (const a of ASPECTS) {
      if ((a.origins ?? []).includes("outskirts")) a.origins.push("evacuee");
      if ((a.origins ?? []).includes("clan")) a.origins.push("sworn_house");
    }
    /* Origin is the difficulty setting, so the list reads hardest to easiest. */
    const order = ["outskirts", "evacuee", "citadel", "sworn_house", "clan"];
    ORIGINS.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
    /* A Sworn House gets the clan's preparation offer before the solstice. */
    const prep = Pack.byId("sl_after")?.choices.find(c => c.requires?.flags?.all?.includes("clan"));
    if (prep) prep.requires = { flags:{ any:["clan", "sworn_house"] } };
  },
});
