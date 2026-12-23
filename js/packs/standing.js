/* =============================================================
   THE PEOPLE UNDER YOUR BANNER
   Organizations used to be a size and a name. Now one can begin
   while you are only a Warden, it has a second in command with a
   name, and it chooses what it is for:
     Shield    fights cost you up to 2 Vitality less
     Archive   +1 on Perception and Cunning inside an Ordeal
     Workshop  Relics rest two decisions less
   State: s.org.craft, s.org.second   Text: {second}
   See docs/content/standing.md.
   ============================================================= */
(() => {
  const SECONDS = ["Hesper Lund", "Joachim Bray", "Nkechi Abara", "Silas Oram", "Tamar Weiss"];
  const CRAFT = { shield: "Shield: fights cost you up to 2 Vitality less", archive: Lexicon.text("Archive: +1 on Perception and Cunning inside {{a trial}}"), workshop: Lexicon.text("Workshop: {{relics}} rest two decisions less") };
  const org = s => s?.org && !s.org.gone ? s.org : null;
  const second = s => s.org ? (s.org.second ??= SECONDS[(s.org.name.length + (s.org.founded ?? 0)) % SECONDS.length]) : "your second";

  Hooks.on("text", (str, s) => str && s?.org ? str.replace(/\{second\}/g, second(s)) : str);
  Hooks.on("effects", (s, fx) => { if (fx.orgCraft && org(s)) s.org.craft = fx.orgCraft; });
  Hooks.on("cardNote", (s, c) => c.effects?.orgCraft ? CRAFT[c.effects.orgCraft] : null);
  Hooks.on("rollRules", (s, c) => org(s)?.craft === "shield" && Engine.isCombat(c) ? { label: org(s).name, soak: 2 } : null);
  Hooks.on("checkMods", (s, c) => org(s)?.craft === "archive" && s.currentTrial && ["perception", "cunning"].includes(c.check.stat) ? { label: "The archive", say: "There's a file on this in your archive", value: 1 } : null);
  Hooks.on("restTime", (n, s) => org(s)?.craft === "workshop" ? n - 2 : n);
  /* Who you send matters, not only how well you plan it. */
  const SENT = { org_gate: 0 };
  Hooks.on("checkMods", (s, c) => {
    const ev = org(s) && s.current in SENT && Engine.eventById(s.current);
    if (!ev || ev.choices[SENT[s.current]] !== c) return null;
    const v = Math.max(-2, Math.min(4, Math.floor(s.org.size / 2) - 2 + (s.org.craft === "shield" ? 1 : 0)));
    return v ? { label: v > 0 ? "Your people" : "Too few people", value: v, show: `${v > 0 ? "your people" : "too few people"} ${v > 0 ? "+" : "−"}${Math.abs(v)}` } : null;
  });
  Hooks.on("sheet", s => org(s)?.craft ? `<div class="sheet-line"><span>Known for</span><span>${CRAFT[s.org.craft]}. Second: ${second(s)}.</span></div>` : null);

  const LED = { chapter: ["awakened", "ascended", "transcendent", "supreme"] };
  Pack.add({ id: "standing", events: [
{
  id: "og_three", chapter: "awakened", once: true, weight: 11, days: 30,
  requires: { stats: { renown: { min: 8 } }, flags: { none: ["has_org", "org_gone"] } },
  title: "Three People And A Van",
  text: "They have been turning up at your {{rifts}} for months, always a little late, always useful. A driver, a medic, and a boy who carries things. Tonight the van is parked outside your building and somebody has painted over the name of the bakery on its side.\n\n\"We thought you might want to put something there,\" says the driver.",
  choices: [
    { label: "Put a name on the van.", effects: { org: { found: "company", grow: 1 }, stats: { renown: 3 }, later: { id: "og_craft", in: 4 } },
      text: "The boy does the lettering, because he has the steadiest hands. {org}. It drips a little at the end. You've been in stone halls that impressed you less." },
    { label: "Tell them to find somebody safer to follow.", effects: { stats: { tether: 1, willpower: 1 } },
      text: "\"We asked around,\" says the driver. \"You were the safe one.\" They still turn up, a little late. After the winter there are only two of them, and you don't ask." },
    { label: "Borrow the van.", effects: { stats: { cunning: 2, vitality: 1 } },
      text: "You bring it back with a full tank and one door missing. They're oddly proud of the door." },
  ],
},
{
  id: "og_craft", once: true, weight: 16, days: 40,
  requires: { ...LED, org: { min: 1 }, flags: { none: ["og_crafted"] } },
  title: "What We're For",
  text: "\"They keep asking me,\" says {second}, who has become your second by doing the work until nobody could remember a time before it. \"The new ones. What is {org} for? I have been telling them that you're thinking about it.\"\n\nYou weren't. But four people are sitting round a table, ready to risk their lives for you, and they'd like to know what for.",
  choices: [
    { label: "We stand in front of people.", effects: { orgCraft: "shield", org: { grow: 1 }, flags: { add: ["og_crafted"] }, later: { id: "og_seed", in: 4 } },
      text: "{second} writes it on the wall in chalk, those words, and nobody ever paints over it. The tall ones begin to walk on the outside, without being told." },
    { label: "We find out, and we write it down.", effects: { orgCraft: "archive", stats: { perception: 1 }, flags: { add: ["og_crafted"] }, later: { id: "og_seed", in: 4 } },
      text: "The first entry is about a stain. By the end of the year there are nine hundred entries, with an index, and people who have never held a sword are saving lives with it from a warm room." },
    { label: "We make things that last.", effects: { orgCraft: "workshop", stats: { essence: 1 }, flags: { add: ["og_crafted"] }, later: { id: "og_seed", in: 4 } },
      text: "It's loud and it smells, and there's always somebody asleep under a bench. Nothing you carry has been blunt since." },
  ],
},
{
  id: "og_seed", scripted: true, ambient: true, once: true, days: 60,
  requires: { ...LED, org: { min: 1 } },
  title: "{second} Asks For Leave",
  text: "It's the first time that {second} has ever asked you for anything. There's {{a well}} two days away, the kind that makes {{r2s}}. They've thought about it, and they say {org} needs another {{r2}} more than it needs somebody at a desk.\n\n\"I would have gone without telling you,\" says {second}. \"But I would have hated the note.\"",
  choices: [
    { label: "Go. Come back.", hint: "Perception. Is this the right year for it?",
      check: { stat: "perception", dc: 14, dcScale: 2 },
      success: { text: "You've watched people walk toward {{wells}} for a long time, and this one walks well. Five weeks later {second} is back at the desk, {{a r2}}, doing the same work with better handwriting.", effects: { stats: { perception: 1, renown: 4 }, org: { grow: 2 }, flags: { add: ["second_master"] } } },
      failure: { text: "The desk is empty for five weeks. Then somebody else sits down at it, because the work is there. In the drawer there's a note after all. It's mostly about where things are kept.", effects: { stats: { tether: -2, willpower: 1 }, org: { grow: -1 }, orgSecond: true } } },
    { label: "No. I need you here.", effects: { stats: { cunning: 1, tether: -1 }, org: { grow: 1 } },
      text: "\"Yes,\" says {second}. That's all, and the reports are on time the next morning, and they're on time every morning after that, for years. You never quite forgive yourself for how much easier it made things." },
    { label: "Then I will train you for it myself.", effects: { stats: { vitality: -1, tether: 2, willpower: 1 }, days: 200, org: { grow: 1 }, flags: { add: ["second_master"] } },
      text: "It takes the best part of a year. You find out that {second} hums when frightened. They come out of the {{well}} in the spring, humming, and you're standing right outside it with a coat." },
  ],
},
{
  id: "og_empty_chair", once: true, weight: 8, days: 60,
  requires: { chapter: ["ascended", "transcendent", "supreme"], org: { min: 3 } },
  title: "An Argument In The Hall",
  text: "You come home early and {org} is arguing about you. You can hear it from the yard. Half of them say that you would want the old {{rift}} district taken back. Half say that you would never spend people on buildings.\n\nThey are quoting you at each other. Both sides are quoting correctly.",
  choices: [
    { label: "Walk in and settle it.", effects: { stats: { renown: 3, willpower: 1 } },
      text: "It goes quiet. You choose, and everybody agrees at once, including the ones who were right. {second} catches your eye across the room. You both know what just got a little smaller." },
    { label: "Stay outside and listen to how it ends.", effects: { stats: { perception: 2, tether: 1 }, org: { grow: 1 } },
      text: "It takes them three hours. What they settle on is better than either of the things you said. You go round by the front and make a great deal of noise with your keys." },
    { label: "Go in, and take it back myself, tonight.", hint: "Vitality. It's forty buildings.",
      check: { stat: "vitality", dc: 14, dcScale: 2, fatal: 5, fatalKind: "gate",
        fatalText: "It's forty buildings. You get to thirty-one.",
        fatalCause: "Killed retaking a district nobody lived in, to end an argument." },
      success: { text: "They catch you up at the twelfth building, half dressed, still arguing. By morning it is yours, all forty, and somebody has already hung out washing.", effects: { stats: { renown: 6, vitality: -3 }, org: { grow: 1 }, kill: { rank: 3, size: 2 } } },
      failure: { text: "They carry you out of the ninth building on a door. Nobody ever quotes you on the subject again.", effects: { stats: { vitality: -7 }, kill: { rank: 2, size: 1 } } } },
  ],
},
  ] });
  Hooks.on("effects", (s, fx) => { if (fx.orgSecond && s.org) s.org.second = SECONDS[(SECONDS.indexOf(second(s)) + 1) % SECONDS.length]; });
})();
