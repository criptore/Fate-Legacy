/* =============================================================
   FATE LEGACY — CONTENT
   Data only. No logic. The world is described in docs/universe.md.
   Its names are never written out here: texts use {{tokens}}, filled
   in from js/lexicon.js.
   ============================================================= */

/* -------------------------------------------------------------
   RANKS
   Ids are internal and never change (saves use them); the names come
   from the lexicon. How a life climbs:
     the mark      -> First Ordeal   -> dormant
     dormant       -> Black Noon, the Underday, and back -> awakened
     awakened      -> Second Ordeal  -> ascended
     ascended      -> Third Ordeal   -> transcendent
     transcendent  -> Fourth Ordeal  -> supreme
     supreme       -> Fifth Ordeal   -> sacred
     sacred        -> Sixth Ordeal   -> divine

   lifespan  : years.
   timeScale : how far apart decisions sit at this rank.
   tetherLoss: each rank belongs a little less to the sunlit world.
------------------------------------------------------------- */
const RANKS = [
  { id:"dormant",      name:"{{R0}}", common:"{{R0}}", lifespan:85,    timeScale:1,    tetherLoss:0 },
  { id:"awakened",     name:"{{R1}}", common:"{{R1}}", lifespan:140,   timeScale:12,    tetherLoss:1 },
  { id:"ascended",     name:"{{R2}}", common:"{{R2}}", lifespan:320,   timeScale:34,   tetherLoss:2 },
  { id:"transcendent", name:"{{R3}}", common:"{{R3}}", lifespan:900,   timeScale:90,   tetherLoss:3 },
  { id:"supreme",      name:"{{R4}}", common:"{{R4}}", lifespan:6000,  timeScale:520,  tetherLoss:4 },
  { id:"sacred",       name:"{{R5}}", common:"{{R5}}", lifespan:40000, timeScale:1200, tetherLoss:0 },
  { id:"divine",       name:"{{R6}}", common:"{{R6}}", lifespan:null,  timeScale:6000, tetherLoss:0 },
];

const STATS = [
  { id:"vitality",   name:"Vitality",     short:"VIT", hud:true,  min:0, max:99, desc:"Your body. At zero you die." },
  { id:"willpower",  name:"Willpower",    short:"WIL", hud:true,  min:0, max:99, desc:"How much you can take before you give up." },
  { id:"perception", name:"Perception",   short:"PER", hud:true,  min:0, max:99, desc:"What you notice, and how early." },
  { id:"cunning",    name:"Cunning",      short:"CUN", hud:false, min:0, max:99, desc:"Tricks, plans, and getting people to agree." },
  { id:"essence",    name:"Essence", short:"ESS", hud:true,  min:0, max:99, desc:"The fuel in your {{core}}. Your {{powers}} burn it." },
  { id:"renown",     name:"Renown",       short:"REN", hud:false, min:0, max:99, desc:"How many people know your name." },
  { id:"tether",     name:"Tether",       short:"TET", hud:false, min:0, max:20, desc:"What still ties you to the {{homeside}}. It gets thinner as you climb." },
];

/* -------------------------------------------------------------
   ORIGINS
   Where you were born is the difficulty setting.
------------------------------------------------------------- */
const ORIGINS = [
  /* Underfed, untrained, uninformed: the three things a First Ordeal
     punishes. Hard living buys willpower and cunning and nothing else, and it
     does not come close to covering the difference. */
  { id:"outskirts", name:"The {{slums}}",
    desc:"No money, no training, and never quite enough food. Very few people from here survive their First {{trial}}.",
    stats:{ cunning:3, willpower:2, perception:1, vitality:-2, renown:-3 }, flags:["outskirts"] },
  { id:"citadel", name:"{{A fort}} Town",
    desc:"You grew up behind walls. You had meals, school, and lessons about the {{caller}} before it came for you. This is the normal way to start.",
    stats:{ vitality:1, willpower:1, perception:1, renown:1 }, flags:["citadel"] },
  /* The High Houses let their children ask for the mark, and prepare them for
     it. This is what that support is worth. */
  { id:"clan", name:"{{A house}}",
    desc:"Your family is one of the three that run the world. You asked for the mark yourself. You have old blood, good teachers, and a lot of relatives with opinions.",
    stats:{ willpower:3, essence:3, vitality:2, perception:2, renown:5, cunning:-1 }, flags:["clan","obligated"] },
];

/* -------------------------------------------------------------
   ASPECTS (shown as "Gift")
   One power per person. Rolled at birth, revealed after the First
   Ordeal. `origins` biases the draw.
------------------------------------------------------------- */
const ASPECTS = [
  { id:"shadow",   name:"Shadow",   desc:"You can step into any patch of darkness and out of another one.",       stats:{ perception:2, cunning:2 }, origins:["outskirts"] },
  { id:"ember",    name:"Ember",    desc:"You carry fire inside you. It doesn't always wait for permission.",    stats:{ vitality:2, essence:2 }, origins:["clan"] },
  { id:"thorn",    name:"Thorn",    desc:"When something cuts you, the wound grows back sharp.",                     stats:{ vitality:3, willpower:1 }, origins:["outskirts"] },
  { id:"echo",     name:"Echo",     desc:"You hear things a moment before they happen.", stats:{ perception:3, willpower:1 }, origins:["citadel"] },
  { id:"tide",     name:"Tide",     desc:"You give ground, then take it all back at once.",        stats:{ willpower:2, essence:2 }, origins:["citadel"] },
  { id:"iron",     name:"Iron",     desc:"Nothing can knock you down or push you back.",             stats:{ vitality:3, essence:1 }, origins:["clan"] },
  { id:"lantern",  name:"Lantern",  desc:"You can light up anything, including what people would rather hide.", stats:{ perception:2, renown:2 }, origins:["citadel"] },
  { id:"quarry",   name:"Quarry",   desc:"Things hunt you. You always know exactly where they are.", stats:{ cunning:3, vitality:1 }, origins:["outskirts"] },
  { id:"salt",     name:"Salt",     desc:"What you protect doesn't rot, break or get taken.",  stats:{ vitality:2, willpower:2 }, origins:["outskirts"] },
  { id:"ledger",   name:"Ledger",   desc:"You remember everything you see, down to the last number.",             stats:{ cunning:2, perception:2 }, origins:["citadel"] },
  { id:"hearth",   name:"Hearth",   desc:"People calm down when you're near. It costs you something each time.",   stats:{ willpower:2, renown:2 }, origins:["citadel"] },
  { id:"gate",     name:"Door",     desc:"You can open and close passages between places, just a little.",  stats:{ essence:3 }, origins:["clan"] },
  { id:"harrow",   name:"Harrow",   desc:"The ground moves when you tell it to.",   stats:{ vitality:2, cunning:2 }, origins:["outskirts"] },
  { id:"verdict",  name:"Verdict",  desc:"When you say that something is over, it usually is.", stats:{ willpower:3, renown:1 }, origins:["clan"] },
];

/* -------------------------------------------------------------
   FLAWS (shown as "Price")
   Never random: `affinity` lists the flags, the things you actually
   did in the First Ordeal, that make a Price more likely to be yours.
------------------------------------------------------------- */
const FLAWS = [
  { id:"sleepless", name:"The Sleepless", desc:"You never really rest. You wake up tired every single day.",
    stats:{ vitality:-2 }, affinity:["fought_sleep","ran_first"] },
  { id:"tether",    name:"The Tether",    desc:"Someone from your old life still has a hold on you. When they hurt, you hurt.",
    stats:{ willpower:-2 }, affinity:["said_goodbye","came_back_for_them"] },
  { id:"hunger",    name:"The Hunger",    desc:"Your {{core}} burns more than it should, and it's always hungry.",
    stats:{ essence:-3 }, affinity:["greedy","took_the_spoil"] },
  { id:"debt",      name:"The Debt",      desc:"You took something in there and never paid for it. It's being taken out of you, bit by bit.",
    stats:{ renown:-2, essence:-1 }, affinity:["greedy","struck_first"] },
  { id:"silence",   name:"The Silence",   desc:"Your {{gift}} is slow to answer. Sometimes it doesn't answer at all.",
    stats:{ essence:-2 }, affinity:["hid","outsmarted_it"] },
  { id:"mark",      name:"The Scent",      desc:"{{Monsters}} can smell you from streets away.",
    stats:{ perception:-1, vitality:-2 }, affinity:["walked_toward","faced_it"] },
  { id:"witness",   name:"The Witness",   desc:"You can't look away when someone is about to die. You have to watch, or step in.",
    stats:{ willpower:-1, vitality:-2 }, affinity:["left_them","abandoned"] },
  { id:"echoing",   name:"The Homing",   desc:"Every place where you've bled keeps calling you back.",
    stats:{ perception:-2 }, affinity:["cracked","broke"] },
  { id:"unasked",   name:"The Unasked",   desc:"You can't ask for help. You open your mouth, and the words won't come.",
    stats:{ renown:-3 }, affinity:["ran_first","hid"] },
  { id:"ledgered",  name:"The Counter",  desc:"You can't stop counting what everybody owes you, and what you owe them.",
    stats:{ willpower:-2, cunning:-1 }, affinity:["took_the_spoil","asked"] },
  { id:"forewarned",name:"The Forewarned",desc:"You've seen how you're going to die. You see it a bit too often.",
    stats:{ perception:-1, willpower:-2 }, affinity:["forewarned","noticed"] },
  { id:"unhoused",  name:"The Unhoused",  desc:"You can't sleep two nights in the same place.",
    stats:{ vitality:-1, essence:-2 }, affinity:["said_goodbye","abandoned"] },
  { id:"first",     name:"The First",     desc:"Your body moves before you've decided to. It's often wrong.",
    stats:{ perception:-3 }, affinity:["struck_first","walked_toward"] },
  { id:"unspent",   name:"The Unspent",   desc:"Your {{gift}} always keeps a part of its strength back, and won't tell you why.",
    stats:{ essence:-2, willpower:-1 }, affinity:["faced_it","came_back_for_them"] },
];

/* -------------------------------------------------------------
   LINEAGE (shown as "Bloodline")
   Before today's sun there were six others, and each was once a person.
   Some of them had descendants. A Bloodline is what is left of that.

   It is a THIRD INDEPENDENT AXIS: it biases nothing about your Gift and
   your Gift biases nothing about it (`awardAspect` and `awardLineage`
   in engine.js deliberately do not consult one another).

   The three High Houses each carry the blood of one old sun. Three more
   bloods are hidden: whoever has one keeps quiet about it. The last, the
   Hand's, is never inherited (`eventOnly`): it arrives by the event
   `ev_weave` and eats the blood you were born with.

   Weights are out of roughly 100 per origin; measured rates are in
   docs/balance.md.
------------------------------------------------------------- */
const LINEAGES = [
  { id:"none",   name:"No {{Blood}}", short:"—",
    desc:"There's nothing special in your blood, like almost everybody.",
    stats:{}, flags:["no_lineage"], weight:{ outskirts:72, citadel:62, clan:6 } },
  { id:"thin",   name:"A Thin {{Blood}}", short:"Thin",
    desc:"Someone in your family carried something, four generations ago. There's a little of it left.",
    stats:{ willpower:1, perception:1 }, weight:{ outskirts:26, citadel:30, clan:12 } },
  /* A Lesser House, sworn to one of the High Houses. Which one is left open. */
  { id:"legacy", name:"{{A lesser}}", short:"{{Lesser}}",
    desc:"Your family is one of the {{lessers}}, and it serves a bigger one. The {{trait}} is real, and so is the oath that came with it.",
    stats:{ vitality:1, willpower:1, perception:1 }, flags:["legacy_clan"], weight:{ outskirts:1, citadel:5, clan:24 } },
  { id:"valor",  name:"{{House1}}, blood of the Red Sun", short:"{{House1}}", divine:true,
    desc:"One of the three {{houses}}. The Red Sun has been dead for ages, but its blood still makes you very hard to stop.",
    stats:{ vitality:3, willpower:2, essence:1 }, flags:["divine_lineage", "clan_lineage"], weight:{ outskirts:0.2, citadel:1, clan:20 } },
  { id:"song",   name:"{{House2}}, blood of the Howling Sun", short:"{{House2}}", divine:true,
    desc:"One of the three {{houses}}. People in your family hear a room before they walk into it. They're never surprised, and they never let you forget it.",
    stats:{ perception:3, willpower:1, essence:1, renown:1 }, flags:["divine_lineage", "clan_lineage"], weight:{ outskirts:0.2, citadel:1, clan:20 } },
  { id:"night",  name:"{{House3}}, blood of the Drowned Sun", short:"{{House3}}", divine:true,
    desc:"One of the three {{houses}}. The founders stole this blood out of the sea. Not all of them survived the theft.",
    stats:{ cunning:3, perception:1, essence:1, willpower:1 }, flags:["divine_lineage", "clan_lineage"], weight:{ outskirts:0.2, citadel:1, clan:18 } },
  { id:"sun",    name:"Blood of the First Sun", short:"Sun", divine:true,
    desc:"The family that carried this blood was wiped out. Yours is a branch that got away and changed its name. You've been told since you were little never to talk about it.",
    stats:{ essence:3, willpower:2, vitality:1 }, flags:["divine_lineage", "hidden_lineage"], weight:{ outskirts:0.15, citadel:0.2, clan:0.6 } },
  { id:"heart",  name:"Blood of the Kind Sun", short:"Heart", divine:true,
    desc:"There's only supposed to be one heir left, and it isn't you. Your family would very much like to keep it that way.",
    stats:{ cunning:2, willpower:2, renown:1, essence:1 }, flags:["divine_lineage", "hidden_lineage"], weight:{ outskirts:0.08, citadel:0.15, clan:0.3 } },
  { id:"shadow", name:"Blood of the Hidden Sun", short:"Shadow", divine:true,
    desc:"Nobody knows how this got into your family. Since you were small, shadows have been standing a little closer to you than to other people.",
    stats:{ perception:3, cunning:2, essence:1 }, flags:["divine_lineage", "hidden_lineage"], weight:{ outskirts:0.12, citadel:0.12, clan:0.12 } },
  { id:"weaver", name:"Blood of the Hand", short:"The Hand", divine:true, eventOnly:true,
    desc:"The Hand is the one that puts the marks on people. Nobody was ever supposed to carry its blood. You weren't born with it: it ate the blood you had, and took its place.",
    stats:{ essence:4, cunning:3, perception:2, willpower:2 }, flags:["divine_lineage", "weaver"] },
];

/* -------------------------------------------------------------
   ASPECT RANK (shown as the "grade" of a Gift)
   The same ladder as people, relics and thralls. Set once, by how the
   First Ordeal went. The top grade comes from an extraordinary result
   plus a rare draw (`awardFlaw` in engine.js). It gives the most, allows
   more than two Sparks, and drains Essence all the time. It is not
   linked to Bloodlines.
------------------------------------------------------------- */
const ASPECT_RANKS = [
  { id:"Dormant",      bonus:{},                                 note:"Where everybody starts." },
  { id:"Awakened",     bonus:{ essence:1, willpower:1 },          note:"A normal result." },
  { id:"Ascended",     bonus:{ essence:3, willpower:2 },          note:"Better than most." },
  { id:"Transcendent", bonus:{ essence:6, willpower:3 },          note:"Rare. You surprised everyone, including the {{caller}}." },
  { id:"Supreme",      bonus:{ essence:9, willpower:4, perception:2 }, note:"Very rare. People will want to meet you." },
  { id:"Sacred",       bonus:{ essence:12, willpower:5, perception:3 }, note:"Only a handful of people in history." },
  { id:"Divine",       bonus:{ essence:16, willpower:6, perception:4, cunning:2 },
    note:"Three people, ever. It gives you more power than any other, and it drains your Essence as fast as you can fill it." },
];

/* -------------------------------------------------------------
   CLASSES: how many Sparks you carry
   A separate axis from rank. People are born to carry one. A second is
   rare and painful; more than two needs a Gift of the top grade.
------------------------------------------------------------- */
/* Calibrated against tools/sim.js: a whole skilled life banks roughly 40
   fragments, 130 at the extreme, because most kills are at or below your own
   rank. Thresholds in the thousands would make every rung unreachable. */
const CLASSES = [
  { id:"beast",   name:"Single",   cores:1, fragments:0 },
  { id:"monster", name:"Twin", cores:2, fragments:70 },
  { id:"demon",   name:"Threefold",   cores:3, fragments:110 },
  { id:"devil",   name:"Fourfold",   cores:4, fragments:160 },
  { id:"tyrant",  name:"Fivefold",  cores:5, fragments:220 },
  { id:"terror",  name:"Sixfold",  cores:6, fragments:290 },
  { id:"titan",   name:"Sevenfold",   cores:7, fragments:370 },
];

/* -------------------------------------------------------------
   NIGHTMARES (shown as "Ordeals")

   Rules every scenario below follows:
   - A First Ordeal is faced alone, with one creature in it. The later
     ones are shared with everybody else who came down the same Well.
   - Something in the place is broken. Work out what and end it, and the
     Ordeal ends. The text says plainly what that is before the last choice.
   - There is no way out except ending it. Failure is death.
   - One per rank: you never face two of the same tier.
------------------------------------------------------------- */
const NIGHTMARES = {
  first: [
    { id:"fn_choir",   name:"The Hollow Choir",    entry:"fnc_1", creature:"Monster" },
    { id:"fn_tide",    name:"The Nine-Tenths Tide",entry:"fnt_1", creature:"Beast" },
    { id:"fn_debt",    name:"The Debt Collector",  entry:"fnd_1", creature:"Demon" },
    { id:"fn_ward",    name:"The Quiet Ward",      entry:"fnm_1", creature:"Monster" },
    { id:"fn_leash",   name:"The Long Leash",      entry:"fnk_1", creature:"Beast" },
  ],
  second: [
    { id:"sn_lantern", name:"The Lantern March",   entry:"sn1_1" },
    { id:"sn_orchard", name:"The Iron Orchard",    entry:"sn2_1" },
    { id:"sn_court",   name:"The Court of Debts", entry:"sn3_1" },
  ],
  third:  [ { id:"tn_assembly",  name:"The Assembly of Mouths", entry:"tn1_1" },
            { id:"tn_continent", name:"The Sleeping Country",    entry:"tn2_1" } ],
  fourth: [ { id:"qn_quiet",    name:"The Dark Between", entry:"qn1_1" } ],
};

/* -------------------------------------------------------------
   SOLSTICE: where Black Noon takes you
   One landscape, one main danger, and a Crossing a long way from where
   you land. Walking through it alive is what makes you the next rank.
------------------------------------------------------------- */
const SOLSTICE = [
  { id:"sol_saltglass", name:"The Saltglass Flats", entry:"sg_1",
    blurb:"A sea that turned into green glass, with things still swimming underneath." },
  { id:"sol_ledger",    name:"The Ledger",          entry:"lg_1",
    blurb:"A city made of shelves, where something writes down how everybody died." },
  { id:"sol_belfry",    name:"The Ruined Belfry",   entry:"rb_1",
    blurb:"A city of bell towers in the snow. Something nests at the top, and it comes when a bell rings." },
  { id:"sol_vaults",    name:"The Harvest Vaults",  entry:"hv_1",
    blurb:"A warehouse with no end, where hooks come down from the ceiling and put things away. Including people." },
];

/* -------------------------------------------------------------
   MEMORIES (shown as "Relics")
   Objects brought back from an Ordeal or the Underday. `rank` uses the
   ladder's internal ids and `type` is read by the fight rules in
   engine.js (Weapon, Armor, Garment); ui.js translates both for display.
------------------------------------------------------------- */
const MEMORIES = {
  choir_bell:  { name:"Cracked Bell",       type:"Utility", rank:"Dormant",
    desc:"It doesn't ring, it screams. {{Monsters}} stop for a second when they hear it.", stats:{ perception:2, willpower:1 } },
  tide_scale:  { name:"Scale of the Ninth", type:"Armor",   rank:"Dormant",
    desc:"A scale as big as your hand. It's cold, and heavier than it looks.",                   stats:{ vitality:3 } },
  debt_coin:   { name:"Settled Coin",       type:"Charm",   rank:"Dormant",
    desc:"You were paid with this. You try not to think about what for.",           stats:{ cunning:2, essence:2 } },
  salt_lens:   { name:"Saltglass Lens",     type:"Utility", rank:"Dormant",
    desc:"Look through it, and you see a place the way it used to be.",           stats:{ perception:3 } },
  ledger_page: { name:"Torn Page",   type:"Charm",   rank:"Dormant",
    desc:"The page about you, torn out of the Ledger. Something has to write it all again.",             stats:{ willpower:2, essence:1 } },
  orchard_shears:{ name:"Orchard Shears",   type:"Weapon",  rank:"Awakened",
    desc:"The gardeners' own shears. They cut wood that breaks swords.",       stats:{ vitality:2, cunning:2 } },
  lantern_wick: { name:"Unburnt Wick",      type:"Charm",   rank:"Awakened",
    desc:"From the Lantern March. It's the only one that was never lit.", stats:{ willpower:3, essence:1 } },
  assembly_tooth:{ name:"Tooth of the Assembly", type:"Weapon", rank:"Ascended",
    desc:"One tooth out of eleven thousand mouths. Hold it to your ear, and it's still arguing.", stats:{ essence:4, willpower:2 } },
  interval_glass:{ name:"Glass From the Dark",   type:"Utility", rank:"Transcendent",
    desc:"A piece of the dark you crossed, cut into a lens. You can see very far through it.", stats:{ perception:5, essence:3 } },
  /* Handed over by the family, not found. */
  clan_signet:  { name:"Family Signet",       type:"Lineage", rank:"Awakened",
    desc:"Your family's ring. Everyone who sees it knows who your relatives are.",  stats:{ renown:4, willpower:1 } },
  frost_rope:   { name:"Frozen Rope",  type:"Utility", rank:"Dormant",
    desc:"Cut from the bridges of the Belfry. It doesn't fray, and it never quite thaws.", stats:{ vitality:3 } },
  cold_manifest:{ name:"Delivery List", type:"Charm",   rank:"Dormant",
    desc:"A page from the Harvest Vaults. New names still appear on it.",                        stats:{ cunning:2, perception:1 } },
  ward_needle:  { name:"Empty Vial",  type:"Charm",  rank:"Dormant",
    desc:"From the Quiet Ward. It's always warm, as if somebody had just used it.",                  stats:{ willpower:2 } },
  leash_link:   { name:"Rusted Link",       type:"Charm",  rank:"Dormant",
    desc:"The weak link of the Long Leash, broken clean through.",     stats:{ vitality:2, willpower:1 } },
  struck_the_ledger:{ name:"The First Page", type:"Lineage", rank:"Ascended",
    desc:"\"Lent: one chair.\" Six hundred years of debt came out of this.", stats:{ cunning:3, renown:2 } },
  /* Given to you by your own company (issue #10): they pay to have it made. */
  order_seal:   { name:"Your People's Seal",  type:"Charm",  rank:"Ascended",
    desc:"They saved for years to have it made for you. Your name is on it, spelled right.", stats:{ willpower:2, renown:2 } },
  core_shard:   { name:"Broken {{Core}}", type:"Charm", rank:"Ascended",
    desc:"A piece of somebody else's {{core}}. There's still some of their strength in it.", stats:{ essence:5 } },
};

/* -------------------------------------------------------------
   ECHOES (shown as "Thralls")
   A copy of something you killed, with no mind of its own. It is made out
   of your Essence, so binding one ties some up for good (`bound`). That
   upkeep is what stops a long run from hoarding them.
------------------------------------------------------------- */
const ECHOES = {
  choir_voice:  { name:"One More Voice", rank:"Dormant", bound:1,
    desc:"A voice from the Hollow Choir. It hums when it thinks you're asleep.",
    stats:{ willpower:2, perception:1 } },
  tide_swimmer: { name:"The Swimmer",     rank:"Dormant", bound:2,
    desc:"A small copy of the thing in the wall of water. It swims through the air around you, always in the same circle.",
    stats:{ vitality:3, perception:1 } },
  collector:    { name:"The Collector's Clerk",       rank:"Awakened", bound:2,
    desc:"It carries a little book and writes down everything people owe you.",
    stats:{ cunning:3, renown:1 } },
  tender:       { name:"An Orchard Gardener",           rank:"Awakened", bound:2,
    desc:"It prunes things. If there's nothing to prune, it stands where you left it and waits.",
    stats:{ vitality:2, cunning:2 } },
  /* Issue #46: the generic post-Gate binding used to hand out the Orchard
     Tender, a creature from the Iron Orchard, to players who had never been
     there. This is what actually comes through a Gate. */
  gate_hound:   { name:"{{Rift}} Hound",       rank:"Awakened", bound:2,
    desc:"It was the first thing to come through. Now it walks one step behind you and checks every doorway.",
    stats:{ vitality:2, perception:2 } },
  fallen_shade: { name:"The Walker in the Dark",           rank:"Ascended", bound:4,
    desc:"It walked beside the Lantern March for centuries. Now it walks beside you, and it still doesn't hurry.",
    stats:{ vitality:4, willpower:3 } },
  ward_listener:{ name:"The Listener",  rank:"Dormant", bound:2,
    desc:"It has no eyes. It turns its head whenever you speak.",
    stats:{ perception:3, willpower:1 } },
  leash_beast:  { name:"The Beast Off Its Chain",      rank:"Dormant", bound:2,
    desc:"It spent forty years holding itself back. For you, it doesn't have to.",
    stats:{ vitality:3, willpower:1 } },
  bailiff:      { name:"A Bailiff",      rank:"Ascended", bound:4,
    desc:"It wears a robe made of old court files. Point at something, and it will go and collect it.",
    stats:{ vitality:3, cunning:2 } },
  keeper:       { name:"The Keeper", rank:"Transcendent", bound:7,
    desc:"It looked after a sleeping country for a thousand years. It tucks you in, if you let it.",
    stats:{ willpower:6, essence:2, perception:2 } },
  mouth:        { name:"One Mouth",   rank:"Transcendent", bound:6,
    desc:"It answers questions. It's always right, and it's never polite.",
    stats:{ perception:5, essence:3, willpower:2 } },
};

/* -------------------------------------------------------------
   ACHIEVEMENTS
   Purely presentational: a curated subset of flags worth showing
   on the end screen as a feat, rather than every flag a run can
   pick up. Keyed by the flag that unlocks it. Ordered roughly by
   how dramatic the feat is — the end screen shows them in this
   order, most impressive first.
------------------------------------------------------------- */
const ACHIEVEMENTS = {
  apotheosis:        { name:"A Small Sun",         desc:"You won the Fifth {{trial}} and came back. Nobody had ever done that." },
  fourth:             { name:"Number Four",         desc:"You survived a Fourth {{trial}} and became {{a r4}}." },
  ancient_path:       { name:"The Slow Way",       desc:"You became {{a r3}} without a Third {{trial}}, by two hundred years of patient work." },
  war_saint:          { name:"Broke the Line",      desc:"At {{deadsun}}, you broke through a front that a hundred thousand {{r1s}} couldn't move." },
  built_refuge:       { name:"Room for Everyone",       desc:"You built a refuge for two hundred million people." },
  answered:           { name:"Had the Last Word", desc:"You gave the Assembly of Mouths an answer that nobody could argue with." },
  stopped_the_march:  { name:"Stopped the March",  desc:"You stood in the road until forty thousand people stopped walking." },
  saw_the_interval:   { name:"Got Back Up",   desc:"You failed to cross the Dark Between, kept walking, and crossed it on the second try." },
  great_order:        { name:"Founder",            desc:"You built a company so big that the {{houses}} had to take notice." },
  weaver:             { name:"The Black Thread", desc:"The Hand's own blood ate yours and took its place. You weren't supposed to exist." },
  went_quiet:         { name:"Nothing to See Here",         desc:"You pretended to be ordinary for forty years, and the {{r4s}} believed it." },
  neutral:            { name:"Neither of You",     desc:"You refused both sides in the war of the {{houses}}, and lived." },
  killed_awakened:    { name:"Blood on Your Hands",        desc:"You killed another {{r1}} and took the strength in their {{core}}." },
  carried_them:       { name:"Carried Them Out",   desc:"You brought people out of {{a rift}} that should have killed everyone in it." },
  held_the_sea:       { name:"Nine Seconds",  desc:"Something tried to pull your {{core}} out, and you didn't let it." },
  came_back_for_them: { name:"Went Back",          desc:"In the middle of {{a trial}}, you turned round for someone you could have left behind." },
  faced_it:           { name:"Looked It in the Eye",           desc:"You faced the worst of your First {{trial}} head-on." },
  outsmarted_it:      { name:"Too Clever", desc:"You won your First {{trial}} by thinking." },
  walked_toward:      { name:"Walked Towards It",   desc:"Everyone else kept away from the thing in the dark. You went to have a look." },
  blooded:            { name:"Above Your Weight",          desc:"You helped to kill something far stronger than you." },
  went_first:         { name:"First Across",       desc:"You ran across the Saltglass Flats while everybody else was still thinking about it." },
  led:                { name:"Talked Them Down",           desc:"You kept seven people out of a fight that would have killed them." },
  declined_fifth:     { name:"Stayed Behind",     desc:"You turned down the Fifth {{trial}}, because people needed you." },
  seeking_sixth:      { name:"One More",  desc:"You're already {{a r5}}, and you're still looking for the next one." },
};

const EVENTS = [

/* ===================================================================
   ACT I — THE MARK
   You do not choose to go in. You only choose how you arrive.
   {opening}, {explain} and {goodbye} are filled by js/modules/openings.js.
=================================================================== */
{
  id:"as_opening", chapter:"aspirant", once:true, weight:100, days:0, fixedTime:true,
  title:"Seven Days",
  text:"{opening}\n\n{explain}You have a few days left. What do you do with them?",
  choices:[
    { label:"Find a survivor and ask what to expect.", hint:"Perception",
      check:{ stat:"perception", dc:7 },
      success:{ text:"You find a woman who came back eleven years ago. She doesn't want to talk, then she talks for an hour.\n\n\"There's one creature in there with you,\" she says. \"And something in that place is broken. Work out what, and you can end it. Anything you win in there, you keep.\"", effects:{ stats:{ perception:2, willpower:2 }, flags:{ add:["forewarned"] } } },
      failure:{ text:"Everyone has a story and no two of them agree. You write it all down anyway. About half of it is wrong.", effects:{ stats:{ perception:1 } } },
      effects:{ goto:"as_lastnight" } },
    { label:"Say goodbye to the people you love.",
      effects:{ stats:{ willpower:2, vitality:1 }, flags:{ add:["said_goodbye"] }, goto:"as_lastnight" },
      text:"{goodbye}" },
    { label:"Fight it. Refuse to sleep.", hint:"Nobody has ever managed it.",
      effects:{ stats:{ vitality:-2, willpower:3 }, flags:{ add:["fought_sleep"] }, goto:"as_lastnight" },
      text:"Cold showers, coffee, walking the streets at four in the morning. You last three days longer than the doctor said you would." },
  ]
},
{
  id:"as_lastnight", chapter:"aspirant", scripted:true, once:true, days:3, fixedTime:true,
  title:"The Last Hour Awake",
  text:"It happens in the middle of an ordinary afternoon. You are sitting at a table, halfway through a sentence, and your eyes close.\n\nYou have just enough time to feel afraid.",
  choices:[
    { label:"Let go, and enter your First {{trial}}.", effects:{ nightmare:"first" } },
  ]
},

/* ===================================================================
   FIRST ORDEAL — THE HOLLOW CHOIR
   One creature. The choir cannot stop singing, and something in the dark
   is counting the voices.
=================================================================== */
{
  id:"fnc_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The Hollow Choir",
  text:"You are standing in a church as big as a city, in a crowd of eight hundred people, and all of them are singing.\n\nThey look exhausted. Some have blood on their lips. None of them stops, because something is standing in the dark behind the last row, counting the voices out loud. If the number is ever wrong, it comes forward to find out why.\n\nIt is expecting eight hundred. You make eight hundred and one, and you haven't made a sound yet.",
  choices:[
    { label:"Sing with them and blend in.", hint:"Willpower",
      check:{ stat:"willpower", dc:9, fatal:2, fatalKind:"nightmare",
        fatalText:"The song gets inside you. After three hours you can't remember your name. After nine you don't mind. You are one of the voices now, and you will be singing until this place falls down.",
        fatalCause:"Sang with the Hollow Choir and never stopped." },
      success:{ text:"You pick up the tune and hold it. The counting goes on, calm and steady.\n\nAs long as you keep singing, nobody looks at you, so you start walking between the rows.", effects:{ stats:{ willpower:2, perception:1 }, flags:{ add:["hid"] }, appraisal:1 } },
      failure:{ text:"You come in half a beat late. Behind you, the counting stops for a moment. Then it starts again from one.", effects:{ stats:{ willpower:-1 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnc_2" } },
    { label:"Stay silent, and walk up the aisle to look around.", hint:"Perception. You will be the only quiet one.",
      check:{ stat:"perception", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"You are the only silent thing in a building full of noise. It finds you in under a minute.",
        fatalCause:"Caught walking in silence through the Hollow Choir." },
      success:{ text:"None of the singers is breathing. You look up. The ceiling is wet and pink and it moves. The church is the inside of a throat.", effects:{ stats:{ perception:3, willpower:1 }, flags:{ add:["outsmarted_it"] }, appraisal:2 } },
      failure:{ text:"You learn that the floor is sticky. You also learn that the counting stops when you walk too fast.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnc_2" } },
  ]
},
{
  id:"fnc_2", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Hollow Choir",
  text:"A woman in the fourth row is only pretending. Her lips move with the words and no sound comes out. She has been fooling the thing in the dark for years.\n\nWhen you reach her, she mouths a message without turning her head:\n\n\"It counts voices, not people. Give it one voice too many and it will waste an hour looking for it.\"",
  choices:[
    { label:"Make an extra voice, to keep it busy.", hint:"Cunning",
      check:{ stat:"cunning", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"The bell sounds like a trick, and the thing in the dark has heard tricks before. It stops counting. It is already right behind you.",
        fatalCause:"Tried to fool the thing that counts the Hollow Choir." },
      success:{ text:"There is a cracked bell in the side chapel. When you strike it, it doesn't ring. It screams, exactly like a person.\n\nBehind you, the counting stops at eight hundred and two, and starts again from one.", effects:{ stats:{ cunning:3 }, memory:"choir_bell", flags:{ add:["outsmarted_it","took_the_spoil"] }, appraisal:3 } },
      failure:{ text:"The bell gives one thin clink. It sounds like a bell. Nobody is fooled.", effects:{ stats:{ vitality:-2, cunning:1 } } },
      effects:{ goto:"fnc_3" } },
    { label:"Take her with you.",
      effects:{ stats:{ willpower:2, vitality:-2 }, flags:{ add:["came_back_for_them"] }, appraisal:2, goto:"fnc_3" },
      text:"She looks at your hand for a long time. Then she takes it, and steps out of the fourth row for the first time in years." },
    { label:"Leave her there and keep moving.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["left_them","abandoned"] }, goto:"fnc_3" },
      text:"She doesn't look surprised. She goes back to mouthing the words." },
  ]
},
{
  id:"fnc_3", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Hollow Choir",
  text:"Now you see how it works. The creature feeds on the song. The singers keep singing because each of them is too scared to be the first to stop.\n\nIf the song ends, the {{trial}} ends.\n\nThe whole choir follows the great organ, up in the loft. Cut its bellows and the music dies. But the stairs are forty feet high, and everything in the church can see them.",
  choices:[
    { label:"Climb up and cut the bellows.", hint:"Vitality. It will see you, so be fast.",
      check:{ stat:"vitality", dc:11, fatal:1, fatalKind:"nightmare",
        fatalText:"You are three steps from the top when it catches your ankle.",
        fatalCause:"Pulled off the organ stairs of the Hollow Choir." },
      success:{ text:"You slash the leather open and the organ dies with a groan. Eight hundred mouths close.\n\nIn the silence you hear the thing at the back take one step, then fall. The church comes down around you, and you are still standing.", effects:{ stats:{ willpower:3, renown:1 }, echo:"choir_voice", flags:{ add:["faced_it"] }, appraisal:4, goto:"fn_resolve" } },
      failure:{ text:"The bellows tear, but half the choir keeps going for a few seconds more. That is long enough for it to reach you. It is dying when it does, and it hurts you anyway.", effects:{ stats:{ vitality:-4, willpower:2 }, appraisal:2, goto:"fn_resolve" } } },
    { label:"Leave the choir singing and look for a way out.", hint:"You only have to survive.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["hid"] }, appraisal:0, goto:"fn_resolve" },
      text:"You find a small door behind the altar. The singing follows you through it, and for a long way after." },
  ]
},

/* ===================================================================
   FIRST ORDEAL — THE NINE-TENTHS TIDE
   One creature. The sea has been standing up for a hundred years, and a
   town pays to keep it there.
=================================================================== */
{
  id:"fnt_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The Nine-Tenths Tide",
  text:"It is night in a fishing town, and the sea is standing up.\n\nA wall of water rises at the end of the street, almost as high as the roofs, and it just stays there. It has been there so long that people have built stairs against it and hung lamps on it.\n\nSomething huge is swimming inside the wall, in slow circles. Everyone in town can tell you how long one circle takes.",
  choices:[
    { label:"Ask people how long the sea has been like this.", hint:"They seem happy to talk.",
      effects:{ stats:{ perception:2 }, flags:{ add:["asked"] }, appraisal:1, goto:"fnt_2" },
      text:"\"Since my grandmother's time,\" says a man mending a net. \"It stays up as long as we pay.\" He won't say what they pay with." },
    { label:"Climb the stairs and look into the water.", hint:"Willpower",
      check:{ stat:"willpower", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"It has swum the same circle for a hundred years. Tonight it turns, very slightly, toward you.",
        fatalCause:"Taken from the sea wall of the Nine-Tenths Tide." },
      success:{ text:"It passes right in front of you, long and pale and very old. It pays you no attention.\n\nNear the bottom you notice something else: a pocket of still water, shaped like a bell. The creature is swimming around it.", effects:{ stats:{ willpower:2, perception:2 }, flags:{ add:["walked_toward"] }, appraisal:3 } },
      failure:{ text:"You stare for too long. The salt gets into your head, and you spend a day in bed, dreaming in circles.", effects:{ stats:{ vitality:-2, perception:1 } } },
      effects:{ goto:"fnt_2" } },
  ]
},
{
  id:"fnt_2", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Nine-Tenths Tide",
  text:"You find out what the town pays with.\n\nEvery few years, one person walks down the last stair into the water and doesn't come back. In exchange the wall stays up, and everybody else keeps their home.\n\nTonight it is a girl's turn. She is fourteen. Her parents are standing next to her, very calm, holding her hands too tightly.",
  choices:[
    { label:"Go in her place.", hint:"Willpower. You will really be going down there.",
      check:{ stat:"willpower", dc:12, fatal:2, fatalKind:"nightmare",
        fatalText:"The water is as cold as you expected. The thing in it is much faster than you expected.",
        fatalCause:"Took a stranger's place in the Nine-Tenths Tide." },
      success:{ text:"You walk down into the dark water. Something enormous rushes at you, and stops.\n\nYou are not the one it was promised. For the first time in a hundred years the bargain has gone wrong, and the whole wall starts to shake. Up in the street, people are screaming.", effects:{ stats:{ willpower:4, vitality:-3 }, flags:{ add:["came_back_for_them"] }, appraisal:5 } },
      failure:{ text:"You go down, and something throws you back out. You are missing an hour, and there are tooth marks on your arm. The girl is still standing there.", effects:{ stats:{ vitality:-3, willpower:1 }, flags:{ add:["cracked","broke"] } } },
      effects:{ goto:"fnt_3" } },
    { label:"Let her go, and watch how it works.", hint:"Perception. You will have to live with it.",
      check:{ stat:"perception", dc:9 },
      success:{ text:"She walks in, and the water takes her. It lasts four seconds. In those four seconds you see the whole wall pull on one point: a bell-shaped hollow near the seabed, where the water never moves.", effects:{ stats:{ perception:3, cunning:2 }, flags:{ add:["left_them"] }, appraisal:2 } },
      failure:{ text:"She walks in, and the water takes her. You learn nothing. Her mother says \"thank you\" to the sea.", effects:{ stats:{ willpower:-2 }, flags:{ add:["left_them","abandoned","cracked"] } } },
      effects:{ goto:"fnt_3" } },
  ]
},
{
  id:"fnt_3", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Nine-Tenths Tide",
  text:"The creature isn't holding the sea up. The bargain is. As long as the town keeps paying, the wall stands.\n\nThe bargain is tied to that hollow near the seabed, like a boat to an anchor. Cut it, and the {{trial}} is over. The sea will also fall on the town, and on you.",
  choices:[
    { label:"Dive down and cut the anchor.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:1, fatalKind:"nightmare",
        fatalText:"You have one hand on the anchor when you notice that the creature has stopped swimming in circles.",
        fatalCause:"Drowned at the anchor of the Nine-Tenths Tide." },
      success:{ text:"A hundred years of water comes down at once.\n\nYou come to on a rooftop, coughing. The town is under water. In your fist there is a cold scale, as big as your hand, and everything around you is starting to fade.", effects:{ stats:{ vitality:-3, willpower:3 }, memory:"tide_scale", echo:"tide_swimmer", flags:{ add:["faced_it","took_the_spoil"] }, appraisal:4, goto:"fn_resolve" } },
      failure:{ text:"You cut it, and you are still underwater when the sea falls. You get out with one last breath and a lot of luck.", effects:{ stats:{ vitality:-5 }, appraisal:2, goto:"fn_resolve" } } },
    { label:"Leave the bargain alone. Walk inland until it's over.",
      effects:{ stats:{ cunning:1, willpower:-1 }, flags:{ add:["left_them"] }, appraisal:0, goto:"fn_resolve" },
      text:"You walk all night. Behind you the lamps on the wall get smaller. Nobody asks you to stay." },
  ]
},

/* ===================================================================
   FIRST ORDEAL — THE DEBT COLLECTOR
   One creature, and a strong one. The accounts of a town must balance.
=================================================================== */
{
  id:"fnd_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The Debt Collector",
  text:"A market town on a hot afternoon. In the middle of the square stands a well-dressed man with a big book, and everybody is trying not to look at him.\n\nHe opens the book and reads a name. A woman walks up to him, saying she's sorry. He closes the book on her, and she is gone.\n\nYou are new here, so you are not in the book yet. He has just noticed that.",
  choices:[
    { label:"Get out of the square before he reads another name.", hint:"Cunning",
      check:{ stat:"cunning", dc:9, fatal:2, fatalKind:"nightmare",
        fatalText:"He reads out a name. It isn't quite yours, but it is close, and your feet turn round and walk you back to him.",
        fatalCause:"Called by name in the Debt Collector's square." },
      success:{ text:"You are three streets away when he turns the page. Behind you, somebody starts to apologise.", effects:{ stats:{ cunning:2 }, flags:{ add:["ran_first","hid"] }, appraisal:1 } },
      failure:{ text:"You make it as far as the arch. He doesn't look up, but he writes something down.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnd_2" } },
    { label:"Walk up to him and ask what you owe.", hint:"Willpower. Nobody ever does this.",
      check:{ stat:"willpower", dc:11, fatal:2, fatalKind:"nightmare",
        fatalText:"He is delighted that you asked. He starts to tell you, and with each line you are a little less there.",
        fatalCause:"Asked the Debt Collector for the bill." },
      success:{ text:"He looks up for the first time.\n\n\"Nothing,\" he says, a little annoyed. \"You are not from here. Nobody has given you anything yet.\"\n\nHe turns the book so you can see it. Every page is a list of kindnesses: meals, favours, a hand up out of the river. This town has to pay for them.", effects:{ stats:{ willpower:3, perception:2 }, flags:{ add:["walked_toward"] }, appraisal:4 } },
      failure:{ text:"He writes a small note in the margin and goes back to work. You have a feeling it was about you.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnd_2" } },
  ]
},
{
  id:"fnd_2", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Debt Collector",
  text:"A boy at the inn gives you soup and explains.\n\nThe man is called the Collector. Any time somebody here does you a kindness, he writes it down, and one day you have to pay it back. When your page is full, he comes for you.\n\nThe boy grins and shows you his own page. It is nearly full. He got most of it by feeding strangers.",
  choices:[
    { label:"Offer to pay the boy's debt yourself.", hint:"Willpower. You have no idea what it will cost.",
      check:{ stat:"willpower", dc:12, fatal:2, fatalKind:"nightmare",
        fatalText:"He accepts. You did have something worth taking after all, and he takes all of it.",
        fatalCause:"Paid a stranger's debt to the Collector, in full." },
      success:{ text:"The Collector looks at you for a long moment, then crosses out the boy's page.\n\n\"Now somebody owes you,\" he says. \"I hate it when that happens.\"", effects:{ stats:{ willpower:3, renown:1 }, memory:"debt_coin", flags:{ add:["came_back_for_them"] }, appraisal:4 } },
      failure:{ text:"He listens politely and says no. In the morning the boy's bed is empty.", effects:{ stats:{ willpower:-1 }, flags:{ add:["left_them"] } } },
      effects:{ goto:"fnd_3" } },
    { label:"Steal the book.", hint:"Cunning",
      check:{ stat:"cunning", dc:12, fatal:2, fatalKind:"nightmare",
        fatalText:"You get both hands on the book, and it bites. The man was only the part that did the talking.",
        fatalCause:"Killed trying to steal the Collector's book." },
      success:{ text:"You get it from under his arm while he is counting. It is lighter than it looks. When you open it, every page is in your own handwriting.", effects:{ stats:{ cunning:4 }, memory:"debt_coin", flags:{ add:["struck_first","greedy"] }, appraisal:3 } },
      failure:{ text:"You tear out one page before he turns around. It costs you a lot of blood.", effects:{ stats:{ vitality:-3, cunning:2 }, flags:{ add:["greedy"] } } },
      effects:{ goto:"fnd_3" } },
    { label:"Stay out of it. This is not your town.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["left_them"] }, goto:"fnd_3" },
      text:"You finish your soup. The boy won't let you pay for it. You see the pen move, across the street." },
  ]
},
{
  id:"fnd_3", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Debt Collector",
  text:"The Collector can't be killed. He exists because the town's accounts don't add up, and he will be here until they do.\n\nOn the first page of the book is the oldest debt of all. Four hundred years ago, somebody gave these people the land the town stands on, and nobody ever paid for it.\n\nIf someone signs for that one, the book is balanced, and the {{trial}} ends.",
  choices:[
    { label:"Sign for the first page.", hint:"Willpower. You are promising to pay for a whole town.",
      check:{ stat:"willpower", dc:13, fatal:2, fatalKind:"nightmare",
        fatalText:"The page takes your name, then your hand, then the rest.",
        fatalCause:"Signed the first page of the Collector's book." },
      success:{ text:"You sign. The Collector reads it twice, closes the book, and looks like a man at the end of a long shift. He tips his hat to you and he isn't there any more.\n\nNobody in the square notices. The light starts to go.", effects:{ stats:{ willpower:4, cunning:1 }, echo:"collector", flags:{ add:["faced_it"] }, appraisal:5, goto:"fn_resolve" } },
      failure:{ text:"You sign, and the page pulls something out of you along with the ink. You are still on your feet when it ends, but you feel lighter, and not in a good way.", effects:{ stats:{ vitality:-5, willpower:2 }, flags:{ add:["cracked"] }, appraisal:3, goto:"fn_resolve" } } },
    { label:"Hide, and wait until it's over.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["hid"] }, appraisal:0, goto:"fn_resolve" },
      text:"You lie in a cellar for two days, listening to him read names. He never reads yours." },
  ]
},

/* ===================================================================
   THE FIRST ORDEAL IS OVER
   You get your Gift, its grade, and its Price.
=================================================================== */
{
  id:"fn_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"What You Came Back With",
  text:"You wake up on a cold floor, back in the {{homeside}}. Your heart is hammering. You're alive, and most people who go in there aren't.\n\nSomething new is sitting under your ribs, small and cold and turning slowly. It's a power, and nobody else has got the same one. That's your {{gift}}. It wasn't free. Something has been taken for it, or it's going to be. That's your {{price}}, and you'll find out soon enough what it is.",
  choices:[
    { label:"Find out what your {{price}} is.",
      effects:{ awardFlaw:true, flags:{ add:["sleeper"] }, chapter:"sleeper", conquered:true },
      text:"You'll notice it slowly, over the next few days. By the end of the week you're sure." },
  ]
},

/* ===================================================================
   ACT II — WAITING FOR BLACK NOON
   A few months to prepare, then the Underday, for everybody of this rank at
   once. This whole act is a second death gate.
=================================================================== */
{
  id:"sl_after", chapter:"sleeper", once:true, weight:100, days:20, fixedTime:true,
  title:"Room Six, Tuesdays",
  text:"It's an evening class. There's a kettle, and twenty chairs, and on every chair there's somebody who woke up with a mark on their wrist and lived. The word for you is {{r0}}. \"Like kindling,\" says the teacher. Her name's Mrs. Ottoway. She's got one arm.\n\nShe draws a line across the board. \"This is us,\" she says, above it, \"and this is underneath.\" She writes {{farside}}. \"One day this winter the sun will go out at lunchtime. That's {{noon}}. You'll be down there before you've put your fork down. There's a door home. It's called {{a crossing}}, and it's always a long way off. You find it, and you walk through.\"\n\nSomebody asks how many do. She's looking at the register. \"I do like to keep the class small,\" says Mrs. Ottoway.",
  choices:[
    { label:"Train hard, every single day.", effects:{ stats:{ vitality:3, willpower:2 }, flags:{ add:["trained"] } },
      text:"You run up and down the stairs of Room Six with somebody else on your back. You throw up in a fire bucket. By the autumn you can carry two of them." },
    { label:"Stay behind, and ask her how she lost the arm.", hint:"Cunning",
      check:{ stat:"cunning", dc:9 },
      success:{ text:"\"Holding the door,\" she says. She washes up the cups while she tells you, and you dry. Don't be alone at night. Don't take the straight road. And when you see the {{crossing}}, don't wait for anybody.\n\nShe's quiet for a while after the last one. She's washing the same cup.", effects:{ stats:{ perception:3, cunning:2 }, flags:{ add:["forewarned"] } } },
      failure:{ text:"\"Bus,\" says Mrs. Ottoway. She hands you your coat.\n\nAt the door she says, \"Wear two pairs of socks.\" You think about it all week. It's either a joke, or it's the only thing that she's sure of.", effects:{ stats:{ perception:1 } } } },
    { label:"Accept the training {{a house}} is offering you.", requires:{ flags:{ all:["clan"] } },
      hint:"They will expect something in return.",
      effects:{ stats:{ essence:3, willpower:2, vitality:2 }, flags:{ add:["indebted"] } },
      text:"Good teachers, good food, a real sword. At the end they shake your hand, and somebody writes your name in a book." },
  ]
},
{
  id:"sl_solstice", chapter:"sleeper", once:true, weight:200, days:180, fixedTime:true,
  requires:{ flags:{ none:["went_solstice"] } },
  title:"{{Noon}}",
  text:"It takes every {{r0}} in the world on the same day, at the same moment.\n\nYou're dressed and packed, sitting on the edge of your bed, watching the clock. At midday the light in the window turns grey, then brown, then goes out. The street is silent. The mark on your wrist is burning.",
  choices:[
    { label:"Close your eyes and go to the {{farside}}.", effects:{ flags:{ add:["went_solstice"] }, solstice:true },
      text:"For a moment you're nowhere at all. Then there's ground under your feet, and it isn't your bedroom floor." },
  ]
},

/* -------------------------------------------------------------------
   SOLSTICE REGION A — THE SALTGLASS FLATS
------------------------------------------------------------------- */
{
  id:"sg_1", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Saltglass Flats",
  text:"You arrive on your feet, which is lucky.\n\nIn front of you is a sea that has turned into green glass. The waves are frozen where they stood. Your boots make it ring softly, and far below the surface, big shapes are still swimming.\n\nFour other {{r0s}} have landed nearby. They're strangers. Everybody is looking at everybody else and wondering who will slow them down.",
  choices:[
    { label:"Suggest that you all stay together.",
      effects:{ stats:{ willpower:1, renown:1 }, flags:{ add:["banded"] }, goto:"sg_2" },
      text:"Nobody has a better idea. You share out the water and start walking, five in a line." },
    { label:"Leave on your own before anyone speaks to you.",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["solo_shore"] }, goto:"sg_2" },
      text:"Somebody calls after you. You don't turn round." },
    { label:"Follow one of them from a distance, and learn.", hint:"Perception",
      check:{ stat:"perception", dc:9 },
      success:{ text:"She only walks on the ridges, and she keeps changing direction. By evening you understand why. The things under the glass feel footsteps, and a steady walk in a straight line is like ringing a dinner bell.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["learned_the_walk"] } } },
      failure:{ text:"You lose sight of her within an hour. You spend the rest of the day finding your own footprints.", effects:{ stats:{ vitality:-2 } } },
      effects:{ goto:"sg_2" } },
  ]
},
{
  id:"sg_2", scripted:true, once:true, days:6, fixedTime:true,
  title:"The Saltglass Flats",
  text:"By the third day the glass is getting thin.\n\nYou can see the swimmers clearly now. They glide along under your feet, longer than buses, in no hurry.\n\nOne of the other {{r0s}} has found a hammer. He wants to know how thick the glass is, and he's going to hit it to find out.",
  choices:[
    { label:"Stop him.", hint:"Willpower",
      check:{ stat:"willpower", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"He swings while you're pulling at his arm, and the glass opens under both of you.",
        fatalCause:"Fell through the Saltglass Flats, arguing over a hammer." },
      success:{ text:"You take the hammer away from him. He calls you a coward. Two days later, a mile to the east, you both hear the glass break under another group, and he doesn't say it again.", effects:{ stats:{ willpower:2, renown:2 } } },
      failure:{ text:"He swings before you can grab his arm. A crack runs out for forty feet, and stops. Nobody breathes for a minute. Then everyone walks away from everyone else.", effects:{ stats:{ vitality:-2 }, flags:{ add:["scattered"] } } },
      effects:{ goto:"sg_3" } },
    { label:"Let him do it, and be far away when he does.", hint:"Cunning",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["left_them"] }, goto:"sg_3" },
      text:"You're two ridges away when you hear the crack. You don't hear anything after that." },
    { label:"Take the hammer and break off a piece yourself, carefully.", hint:"Perception. You have seen something in the glass.",
      check:{ stat:"perception", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"You were right about the glass. You weren't fast enough for what was under it.",
        fatalCause:"Killed cutting a lens out of the Saltglass Flats." },
      success:{ text:"You cut a clean piece, as wide as your hand, and polish it on your sleeve. When you look through it, you see this place as it used to be: a coast, a harbour, ships. And at the mouth of the harbour, {{a crossing}}. You know which way to go.", effects:{ stats:{ perception:2 }, memory:"salt_lens", flags:{ add:["greedy","knows_the_way"] } } },
      failure:{ text:"You get a splinter of glass and a deep cut on your palm. You don't see anything special in it.", effects:{ stats:{ vitality:-3 } } },
      effects:{ goto:"sg_3" } },
  ]
},
{
  id:"sg_3", scripted:true, once:true, days:9, fixedTime:true,
  title:"The {{crossing}}",
  text:"The {{crossing}} stands alone in the middle of the flats, humming. That's the way home.\n\nAbout twenty {{r0s}} got here before you, and nobody is moving. It only takes one person at a time, the last stretch is thin glass, and the swimmers have started to gather underneath.",
  choices:[
    { label:"Run for it, straight across, before anyone else.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:1, fatalKind:"dream_realm",
        fatalText:"You're eleven steps away when the glass goes soft.",
        fatalCause:"Eleven steps from the {{crossing}} of the Saltglass Flats." },
      success:{ text:"The whole plain rings under your feet. Something enormous breaks through the glass right behind you, and its jaws close on air.\n\nYou go through the {{crossing}} at a dead run.", effects:{ stats:{ vitality:-2, renown:3, willpower:2 }, flags:{ add:["went_first"] }, kill:{ rank:0, size:1 }, goto:"sl_return" } },
      failure:{ text:"You're too slow. Two strangers drag you over the last twenty feet. You never learn their names.", effects:{ stats:{ vitality:-5 }, flags:{ add:["owed"] }, goto:"sl_return" } } },
    { label:"Wait, and let the others test the ice first.", hint:"Cunning. It's cold, but it works.",
      check:{ stat:"cunning", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"When it's finally your turn, there isn't enough glass left to walk on.",
        fatalCause:"Waited too long on the Saltglass Flats." },
      success:{ text:"Four people go before you. Two of them make it. You walk exactly where those two walked, slowly, while the swimmers are busy.", effects:{ stats:{ cunning:3, perception:1 }, flags:{ add:["left_them"] }, goto:"sl_return" } },
      failure:{ text:"You wait too long, and you have to cross over cracked glass with something following you the whole way.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
    { label:"Cross all together, as a group, and hold the line.", requires:{ flags:{ all:["banded"] } },
      hint:"Willpower. Somebody will want to run.",
      check:{ stat:"willpower", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"Twenty people make a lot more noise than one.",
        fatalCause:"Killed in the group that rushed the Saltglass {{crossing}}." },
      success:{ text:"Twenty people cross at once, and the swimmers can't decide who to follow. Fourteen of you make it. On a day like this, that's a very good number.", effects:{ stats:{ renown:4, willpower:2 }, flags:{ add:["crew_bond"] }, goto:"sl_return" } },
      failure:{ text:"Somebody panics and the line breaks. Nine of you make it. You'll be counting the others for the rest of your life.", effects:{ stats:{ vitality:-3, willpower:-1 }, flags:{ add:["cracked"] }, goto:"sl_return" } } },
  ]
},

/* -------------------------------------------------------------------
   SOLSTICE REGION B — THE LEDGER
------------------------------------------------------------------- */
{
  id:"lg_1", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Ledger",
  text:"You're in a city made of shelves.\n\nThey're four floors high and they line every street, packed with books, all in the same handwriting. There is no sky, only a ceiling a very long way up. The light comes from the ink.\n\nTwo streets away you can hear a pen scratching. Something is still writing.",
  choices:[
    { label:"Open a book and read it.", hint:"Perception",
      check:{ stat:"perception", dc:9, fatal:2, fatalKind:"dream_realm",
        fatalText:"It's about someone who opens a book in this city and dies four hours later. The name is yours. It wasn't written yet until you read it.",
        fatalCause:"Read their own death in the Ledger." },
      success:{ text:"It describes how somebody died, in every detail, down to the colour of the light. The next book describes the same death. So does the next.\n\nEach shelf is one person. The whole city is a record of everyone who has died here.", effects:{ stats:{ perception:3, willpower:1 }, flags:{ add:["read_it"] } } },
      failure:{ text:"The letters move while you're reading them. You put the book back with shaking hands.", effects:{ stats:{ willpower:-1 } } },
      effects:{ goto:"lg_2" } },
    { label:"Don't touch the books. Climb up and map the streets.",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["mapped"] }, goto:"lg_2" },
      text:"From the top of a shelf you can see for miles. You draw what you can. One street in the middle is brighter than the rest." },
  ]
},
{
  id:"lg_2", scripted:true, once:true, days:7, fixedTime:true,
  title:"The Ledger",
  text:"The thing that's writing is called the Scribe. It has been three streets behind you for four days, whatever you do.\n\nYou saw it once from the back, tall and bent over its book. It doesn't hunt. It writes down what happens. But in this city, what it writes is also what happens, and right now it is writing about you.",
  choices:[
    { label:"Get ahead of it and steal the next page.", hint:"Cunning",
      check:{ stat:"cunning", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"You find the page. It's about someone who tears out a page, and what happens to them next.",
        fatalCause:"Written into the Ledger." },
      success:{ text:"You reach the shelf first. The page is there, still blank, and you tear it out. Three streets away, the scratching stops.\n\nIt has to start your chapter again. That buys you some time.", effects:{ stats:{ cunning:3 }, memory:"ledger_page", flags:{ add:["greedy","bought_time"] } } },
      failure:{ text:"You're too late, the page is already written. You read about your next four days. You survive them, only just, and knowing it doesn't make them any easier.", effects:{ stats:{ vitality:-3, willpower:1 } } },
      effects:{ goto:"lg_3" } },
    { label:"Be boring. Sit still until it loses interest.", hint:"Willpower. This will take days.",
      check:{ stat:"willpower", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"On the fifth day you can't stand it any more, and you run. The Scribe loves it when they run.",
        fatalCause:"Ran from the Scribe, and gave it something to write." },
      success:{ text:"You sit in a doorway for six days and do nothing at all. The scratching comes closer, passes the end of your street, and moves on to somebody more interesting.", effects:{ stats:{ willpower:4, vitality:-2 }, flags:{ add:["hid","unremarkable"] } } },
      failure:{ text:"You manage four days. On the fourth night you start talking to yourself, and you hear the pen speed up.", effects:{ stats:{ vitality:-3, willpower:1 } } },
      effects:{ goto:"lg_3" } },
  ]
},
{
  id:"lg_3", scripted:true, once:true, days:8, fixedTime:true,
  title:"The {{crossing}}",
  text:"The {{crossing}} is in a round hall at the centre of the city. The Scribe keeps its finished books here, thousands of them, stacked up to the ceiling. Each one is {{a r0}} who got this far and no further.\n\nThe {{crossing}} is on the other side of the hall. So is the Scribe, and it's writing.",
  choices:[
    { label:"Walk across calmly, as if nothing was happening.", hint:"Willpower. It writes what it sees.",
      check:{ stat:"willpower", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"It looks up at you. Behind you, a book closes by itself.",
        fatalCause:"Finished, and put on a shelf in the Ledger." },
      success:{ text:"You cross the hall at the speed of someone going to fetch a glass of water. The Scribe is as tall as a house. It looks at you and writes down: \"Someone crossed the room.\"\n\nSo that's what happens.", effects:{ stats:{ willpower:4, renown:2 }, flags:{ add:["walked_toward"] }, goto:"sl_return" } },
      failure:{ text:"Halfway across, your nerve goes, and you sprint. It writes that down too, and it hurts.", effects:{ stats:{ vitality:-4, willpower:1 }, flags:{ add:["cracked"] }, goto:"sl_return" } } },
    { label:"Set fire to a shelf and give it something bigger to write about.", hint:"Cunning",
      check:{ stat:"cunning", dc:13, fatal:2, fatalKind:"dream_realm",
        fatalText:"The Scribe doesn't mind the fire. It minds you.",
        fatalCause:"Killed trying to burn down the Ledger." },
      success:{ text:"Four hundred books go up at once. The Scribe crosses the hall faster than anything that size should, and it doesn't even look at you. You're gone before the second shelf catches.", effects:{ stats:{ cunning:4, renown:1 }, flags:{ add:["struck_first"] }, goto:"sl_return" } },
      failure:{ text:"The fire is slow, and then suddenly it's everywhere, including where you're standing. You go through the {{crossing}} with your coat burning.", effects:{ stats:{ vitality:-4, cunning:2 }, goto:"sl_return" } } },
    { label:"Hide, and wait for it to leave the hall.", hint:"Perception. It has to go some time.",
      check:{ stat:"perception", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"It never leaves. You find a whole shelf of people who thought it would.",
        fatalCause:"Starved in the Ledger, waiting." },
      success:{ text:"It leaves on the ninth day through a door you hadn't noticed. It's gone for eleven hours. You only need one.", effects:{ stats:{ perception:3, cunning:1 }, goto:"sl_return" } },
      failure:{ text:"It leaves on the fourteenth day. By then you're so weak that you have to crawl.", effects:{ stats:{ vitality:-5 }, goto:"sl_return" } } },
  ]
},

/* ===================================================================
   RETURN — walking out of a Crossing alive makes you the next rank.
=================================================================== */
{
  id:"sl_return", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{R1}}",
  text:"You fall out of the {{crossing}} onto your hands and knees, on wet concrete, in the {{homeside}}. The sun is back, and it's snowing. Someone puts a blanket on your shoulders.\n\nSomething finishes turning under your ribs. You're not {{a r0}} any more. You can feel the Essence in you like a second heartbeat, and your {{gift}} has grown a new power.\n\nYou'll live to about a hundred and forty now, if nothing kills you. There's a lot that will try.",
  choices:[
    { label:"Stand up. You are {{a r1}} now.",
      effects:{ rank:1, chapter:"awakened", stats:{ essence:4, renown:2 } },
      text:"Your legs hold. A man with a clipboard asks for your name, your {{gift}}, and a phone number where you can be reached at night." },
  ]
},

/* ===================================================================
   ACT III — WARDEN
   You get a flat, a doctor and an allowance. In exchange, when a Breach opens
   near you, you go. It never stops, and it is where most of them die.
=================================================================== */
{
  id:"aw_gate", chapter:"awakened", weight:46, cooldown:30, days:45,
  title:"The Call",
  text:"Your phone rings at four in the morning.\n\n{{A rift}} has opened eleven miles away, and something has come out of it. You're the nearest {{r1}}. That's how it works: the nearest one goes, and tonight it's you.",
  variants:[
    "Your phone buzzes in the middle of dinner.\n\n{{A rift}} has opened by the old rail yards, and you're the closest {{r1}} on the list. Everyone at the table has already stopped eating.",
    "{{A rift}} has torn open in a car park across the city. The police have cleared the street. Now they're standing behind their tape, waiting for {{a r1}} to show up.\n\nThe dispatcher reads out your name.",
    "The call comes on a sunny afternoon. It's a small {{rift}}, two districts away, and they say it isn't dangerous.\n\nThey're usually right. Usually.",
    "It's your third call this month. The {{rift}} is on the coast road, near a school they emptied an hour ago.\n\nNobody asks if you're tired.",
  ],
  choices:[
    { label:"Go in carefully, and find it before it finds you.", hint:"Perception",
      check:{ stat:"perception", dc:10, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"They told you it was a small one. They get it wrong about one time in forty.",
        fatalCause:"Killed answering a call. The report said it was a small one." },
      success:{ text:"It's {{a monster}} of the {{dark1}}, lost and half blind in the daylight. You take your time. You're home before the sun comes up.", effects:{ stats:{ renown:1 }, kill:{ rank:0, size:2 } } },
      failure:{ text:"You find it when it's already behind you. The fight is short, and you don't enjoy it.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Go in fast and hit it hard.", hint:"Vitality. More risk, and more to win.",
      check:{ stat:"vitality", dc:12, dcScale:2, dcEra:2, fatal:4, fatalKind:"gate",
        fatalText:"You charge. You were sure you'd be the faster one.",
        fatalCause:"Killed charging something faster than they were." },
      success:{ text:"It's bigger than you and faster than you, and you put it down anyway. The {{cinders}} you take from it are worth a month of quiet nights.", effects:{ stats:{ vitality:-2, renown:3 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You kill it. It does a lot of damage first.", effects:{ stats:{ vitality:-5, renown:1 }, kill:{ rank:1, size:1 } } } },
    /* One choice per Gift, shown only to its holder (issue #3). */
    { label:"Stay in the shadows and reach it before it sees you.", requires:{ aspect:["shadow"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You step out of the dark behind it. It's already facing you.",
        fatalCause:"Killed by something that could see in the dark." },
      success:{ text:"It never sees you. The fight is over in one step.", effects:{ stats:{ renown:2, perception:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"It turns its head at the last second. You win, and you bleed for it.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Set it on fire before it's ready.", requires:{ aspect:["ember"] }, hint:"Essence. Your {{gift}}.",
      check:{ stat:"essence", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It walks out of the fire. It seems to like the warmth.",
        fatalCause:"Killed by something that fire couldn't hurt." },
      success:{ text:"It burns. You go on burning for a little longer than you meant to.", effects:{ stats:{ renown:2, essence:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"The fire catches, but not all of it. It gets to you while it's still alight.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Let it wound you. Your {{gift}} gets sharper every time.", requires:{ aspect:["thorn"] }, hint:"Vitality. Your {{gift}}.",
      check:{ stat:"vitality", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The first blow is the only one it needs.",
        fatalCause:"Let it hit first. It only had to hit once." },
      success:{ text:"It cuts you, and the cuts close over with thorns. By the end it's the one that's bleeding.", effects:{ stats:{ renown:2, vitality:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"It hits harder than you heal. You win by a few seconds.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Listen for its next move before it makes it.", requires:{ aspect:["echo"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You hear the blow coming, and there's nowhere to go.",
        fatalCause:"Heard the blow coming, and couldn't get out of its way." },
      success:{ text:"You hear every attack a heartbeat early, so you're never standing where it lands.", effects:{ stats:{ renown:2, perception:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You hear it coming. Your body is just a little too slow to use that.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Back away until it overreaches, then hit it all at once.", requires:{ aspect:["tide"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You keep backing away, and then there's a wall behind you.",
        fatalCause:"Backed away from {{a monster}}, right up to a wall." },
      success:{ text:"You give up half a street. When it's stretched thin and tired, you take the street back in one go.", effects:{ stats:{ renown:2, willpower:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You give up more ground than you wanted, and take it back slowly.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Stand in front of the {{rift}} and let it break itself on you.", requires:{ aspect:["iron"] }, hint:"Vitality. Your {{gift}}.",
      check:{ stat:"vitality", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't stop when it hits you.",
        fatalCause:"Stood in the way of something that didn't stop." },
      success:{ text:"It runs into you like a car into a bridge. You're the bridge.", effects:{ stats:{ renown:2, vitality:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You hold. You can hear some of your ribs, though.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Light up the whole street so that everyone can see it.", requires:{ aspect:["lantern"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The light shows you the one you came for, and the four behind it.",
        fatalCause:"Lit up a street, and there were five of them in it." },
      success:{ text:"In the light, it's just an animal with nowhere to hide. The police have shot it twice before you even get there.", effects:{ stats:{ renown:2, perception:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"Everyone can see it. It can see you, too.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Let it hunt you, and lead it into a trap.", requires:{ aspect:["quarry"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It has done this before too. You're not the one with the trap.",
        fatalCause:"Led {{a monster}} into a trap. It was the wrong trap." },
      success:{ text:"It chases you for an hour, right into the place you picked.", effects:{ stats:{ renown:2, cunning:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"It catches up with you one street too early.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Pick your ground, and don't let it have an inch.", requires:{ aspect:["salt"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You don't move, and that makes you very easy to hit.",
        fatalCause:"Wouldn't give up an inch of ground." },
      success:{ text:"Whatever you stand on is yours. It tries for twenty minutes to change that, then it runs out of strength.", effects:{ stats:{ renown:2, willpower:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You keep your ground. It takes a piece of you as a souvenir.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Work out exactly what it can do before you fight it.", requires:{ aspect:["ledger"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You get one number wrong.",
        fatalCause:"Made one mistake in the plan." },
      success:{ text:"You count its steps, its breaths, its blind spots. Then you do exactly what's needed and no more.", effects:{ stats:{ renown:2, cunning:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"Your numbers were nearly right.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Calm everyone down and get them out, then face it.", requires:{ aspect:["hearth"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The last family is safe. You turned your back for them, just for a moment.",
        fatalCause:"Killed getting the last family off the street." },
      success:{ text:"Nobody screams and nobody gets trampled. When it comes round the corner, there's only you.", effects:{ stats:{ renown:2, willpower:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You get everyone out. That leaves you tired, and late, and it notices.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Grab the edges of the {{rift}} itself and pull it shut.", requires:{ aspect:["gate"] }, hint:"Essence. Your {{gift}}.",
      check:{ stat:"essence", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You pull it closed from the wrong side.",
        fatalCause:"Closed {{a rift}} from the wrong side." },
      success:{ text:"It fights you, and then it slams shut, with half of the thing still on the other side.", effects:{ stats:{ renown:2, essence:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You get it closed. Your hands won't stop shaking for a month.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Tear up the ground and make it fight on your terms.", requires:{ aspect:["harrow"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It turns out that it's better at digging than you are.",
        fatalCause:"Fought a digging thing on broken ground." },
      success:{ text:"It has to climb over broken road to reach you, and it falls into the hole you left for it.", effects:{ stats:{ renown:2, cunning:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"It falls in the hole. So do you.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Tell it, out loud, that it ends here.", requires:{ aspect:["verdict"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:9, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You say it ends here. You never said for whom.",
        fatalCause:"Said \"it ends here,\" and was right." },
      success:{ text:"You say it, and it does.", effects:{ stats:{ renown:2, willpower:1 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You have to say it three times.", effects:{ stats:{ vitality:-3 } } } },
    { label:"Turn the phone off.", hint:"People will find out.",
      effects:{ stats:{ renown:-5, willpower:-1 }, flags:{ add:["shirked"] } },
      text:"You lie awake and listen to the sirens. In the morning you read who went instead of you." },
  ]
},
{
  id:"aw_bad_gate", chapter:"awakened", weight:14, cooldown:180, days:60,
  title:"Three Went In",
  text:"Three of them have gone in, and only one of the radios still works. It belongs to somebody called Posy Keane. She's twenty, and she's describing the wallpaper.\n\n\"There's a hall,\" she says. \"There's another hall. Tom's sitting down. He won't get up, and he's got ever so cold.\" She doesn't ask if anybody's coming. The {{rift}} had been open for six hours before anyone noticed it, and there are ninety thousand people living round it. The sergeant's holding the radio out to you as if it was hot.",
  choices:[
    { label:"Go in after them.", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:4, fatalKind:"gate",
        fatalText:"You find the second one's body. Then you find what killed him. It isn't tired.",
        fatalCause:"Went in after three {{r1s}} who were already dead." },
      success:{ text:"You go by the wallpaper. Roses, then stripes, then roses. She's in a cupboard with the radio against her chest, and she's still telling it about the shelves.\n\nYou carry her out on your back. Something from the {{dark3}} walks behind you all the way, quite politely, and stops where the light starts. \"It's still there,\" says Posy Keane in your ear. \"It's waving.\"", effects:{ stats:{ renown:6, vitality:-4, willpower:2 }, kill:{ rank:2, size:1 }, flags:{ add:["went_back_in"] } } },
      failure:{ text:"There are a great many halls. You can hear her on the radio the whole time, and once, you're almost sure, through a wall. Then she says, \"Oh, *there* you are,\" and it isn't to you.\n\nYou only just find the way out. They burn the street for a week.", effects:{ stats:{ vitality:-6, willpower:1, renown:-1 }, flags:{ add:["cracked"] } } } },
    { label:"Close off the streets and wait for {{a r2}}.", hint:"It's the right decision. Nobody will thank you.",
      effects:{ stats:{ perception:2, renown:-2 }, flags:{ add:["held_back"] } },
      text:"It takes {{a r2}} four hours to get there. You stay on the radio. She does the skirting boards, and the lamps, and what she had for breakfast. You say \"yes\" and \"go on\".\n\nIn the third hour she says that she's just going to rest her voice for a minute. You say, \"Go on.\"" },
  ]
},
{
  id:"aw_hollow", chapter:"awakened", weight:9, cooldown:200, days:40,
  requires:{ rank:{ max:1 }, stats:{ essence:{ min:4 } } },
  title:"The Thing That Wanted Your Soul",
  text:"Most monsters go for your throat. This one doesn't.\n\nYou meet it in an ordinary ruin in the {{farside}}. It has no claws and no teeth. It walks right through your guard, puts something like a hand inside your chest, and takes hold of your {{core}}.\n\nIf it takes everything, your body will go on walking around without you. They call those people {{husks}}.",
  choices:[
    { label:"Shut it out with willpower alone.", hint:"Willpower",
      check:{ stat:"willpower", dc:13, dcScale:2, dcEra:2, fatal:3, fatalKind:"hollow",
        fatalText:"It takes everything. Your body walks home, says hello to the neighbours, and sits down. It's three days before anyone notices.",
        fatalCause:"{{Husk}}. The body was found sitting at home, with nobody inside." },
      success:{ text:"It lasts nine seconds. They're the hardest nine seconds of your life. Then the hand lets go.", effects:{ stats:{ willpower:4, essence:-3 }, flags:{ add:["held_the_sea"] } } },
      failure:{ text:"You keep most of yourself. Something small is missing, and you don't know what it is yet.", effects:{ stats:{ willpower:-2, perception:-1 }, flags:{ add:["cracked"] } } } },
    { label:"Cut off the part it's holding, and run.", hint:"Willpower. You will lose that part for good.",
      check:{ stat:"willpower", dc:12, dcScale:2, dcEra:2, fatal:3, fatalKind:"lost",
        fatalText:"You cut too much. Your body dies at home, in bed, and you're still standing in the {{farside}}.",
        fatalCause:"{{Stranded}}. Their body died at home while they were still in the {{farside}}." },
      success:{ text:"You cut it away like a rope, and you run until you fall out of {{a crossing}} onto concrete.\n\nYou're safe. There is a little less of you than there was this morning.", effects:{ stats:{ willpower:2, essence:-2, tether:-1 } } },
      failure:{ text:"You cut badly. It keeps a whole handful.", effects:{ stats:{ vitality:-3, essence:-3 } } } },
  ]
},
{
  id:"aw_work", chapter:"awakened", weight:20, cooldown:50, days:120,
  title:"A Quiet Month",
  text:"No calls this month. You have time, and you're not used to it.\n\nMost {{r1s}} die before they're sixty. The ones who live longer all say the same thing: use the quiet months.",
  choices:[
    { label:"Train your body.", effects:{ stats:{ vitality:3, essence:1 } },
      text:"You run the river path every morning until the dogs along it stop barking at you." },
    { label:"Meditate, and strengthen your {{core}}.", effects:{ stats:{ essence:3, willpower:1 } },
      text:"You sit on the floor with your eyes closed until you can feel it turning. By the end of the month it turns a little faster." },
    { label:"Get to know people in the city.", hint:"You have {{a price}} to hide. Friends help.", effects:{ stats:{ cunning:3, renown:1 } },
      text:"A baker, a nurse, a police sergeant. You learn who talks and who doesn't." },
  ]
},
{
  id:"aw_flaw", chapter:"awakened", weight:16, cooldown:150, days:60,
  requires:{ flags:{ none:["flaw_worked"] } },
  title:"Your {{price}} Catches Up",
  text:"It's the winter dinner for the {{r1s}} of this city. There are speeches, and a cake in the shape of {{a rift}}, and they've put you next to the mayor.\n\n{price moment}\n\nNobody has noticed yet. The mayor is turning round to ask you something.",
  choices:[
    { label:"Hide it. Nobody needs to know.", hint:"Cunning",
      check:{ stat:"cunning", dc:11, dcScale:2, dcEra:2 },
      success:{ text:"You knock your wine into the mayor's lap. In the confusion that follows nobody looks at your face. You even get an apology from the waiter.\n\nYou stand in the car park afterwards with your hands on your knees, laughing, until you can breathe.", effects:{ stats:{ cunning:2, willpower:1 } } },
      failure:{ text:"The mayor notices. She's very kind about it, and very loud. By the time the cake comes round the whole table knows, and two of them are writing it down.", effects:{ stats:{ renown:-4 }, flags:{ add:["flaw_known"] } } } },
    { label:"Spend years building your life around it.", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2 },
      success:{ text:"You tell the mayor, because she asked, and you find that it can be said out loud. So you start to arrange things around it: where you sit, when you sleep, who has your key.\n\nIt's still as big as ever. But you know where it is now, like a table in a dark room.", effects:{ stats:{ willpower:4, essence:2 }, flags:{ add:["flaw_worked"] }, years:10 } },
      failure:{ text:"You make lists. You make rules. By the summer you've got forty rules, and it has found its way round thirty-nine of them.", effects:{ stats:{ willpower:-1, vitality:-2 } } } },
    /* One choice per Price, shown only to its holder (issue #3): the Price
       becomes something you can work with, not only a penalty. */
    { label:"Take the night watches that nobody wants.", requires:{ flaw:["sleepless"] },
      effects:{ stats:{ renown:3, vitality:-2 }, flags:{ add:["flaw_used"] }, years:3 }, text:"You never sleep properly anyway. After three years of night watches, half the district knows your name." },
    { label:"Visit the person who still has a hold on you.", requires:{ flaw:["tether"] },
      effects:{ stats:{ willpower:3, tether:2, essence:-1 }, flags:{ add:["flaw_used"] } }, text:"You sit in their kitchen all afternoon. You will never be free of each other. You notice that you've stopped minding." },
    { label:"Go hunting until your {{core}} is full, for once.", requires:{ flaw:["hunger"] },
      effects:{ stats:{ essence:4, vitality:-3 }, flags:{ add:["flaw_used"] } }, text:"It takes a month. For a few days the hunger goes quiet. You come home a lot thinner." },
    { label:"Pay something back before it's taken from you.", requires:{ flaw:["debt"] },
      effects:{ stats:{ renown:3, essence:-2 }, flags:{ add:["flaw_used"] } }, text:"You give away something you wanted to keep. The debt gets a little smaller." },
    { label:"Train without your {{gift}}, so that its silences stop mattering.", requires:{ flaw:["silence"] },
      effects:{ stats:{ cunning:2, willpower:2, essence:-1 }, flags:{ add:["flaw_used"] } }, text:"A year of fighting with only your hands and your head. When your {{gift}} doesn't answer now, you hardly notice." },
    { label:"Use it as bait. Let the monsters come to you.", requires:{ flaw:["mark"] }, hint:"Perception",
      check:{ stat:"perception", dc:12, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"They come. There are a lot more of them than you planned for.",
        fatalCause:"Used themselves as bait, and it worked too well." },
      success:{ text:"They come, as they always do. This time you chose the place.", effects:{ stats:{ renown:2 }, kill:{ rank:1, size:2 }, flags:{ add:["flaw_used"] } } },
      failure:{ text:"They come from the wrong side.", effects:{ stats:{ vitality:-2, willpower:-1 } } } },
    { label:"Volunteer in a ward where people are dying.", requires:{ flaw:["witness"] },
      effects:{ stats:{ willpower:3, renown:2, vitality:-2 }, flags:{ add:["flaw_used"] } }, text:"You can't look away from a death you could have stopped. So you stop eleven of them." },
    { label:"Go back to the place where you were first wounded.", requires:{ flaw:["echoing"] }, hint:"Willpower",
      check:{ stat:"willpower", dc:13, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It wanted you to come back. Now you know why.",
        fatalCause:"Went back to the place that kept calling." },
      success:{ text:"It has been calling you for years. You stand there until it stops. It's quieter afterwards.", effects:{ stats:{ renown:2 }, kill:{ rank:1, size:2 }, flags:{ add:["flaw_used"] } } },
      failure:{ text:"You get as far as the corner, and you turn back.", effects:{ stats:{ vitality:-2, willpower:-1 } } } },
    { label:"Do a three-person job alone.", requires:{ flaw:["unasked"] }, hint:"Cunning",
      check:{ stat:"cunning", dc:13, dcScale:2, dcEra:2 },
      success:{ text:"You can't ask for help, so you don't. It takes three times as long, and it gets done.", effects:{ stats:{ cunning:3, willpower:1 }, flags:{ add:["flaw_used"] } } },
      failure:{ text:"It was a three-person job.", effects:{ stats:{ vitality:-2, willpower:-1 } } } },
    { label:"Collect every debt people owe you, all at once.", requires:{ flaw:["ledgered"] },
      effects:{ stats:{ renown:2, cunning:2, tether:-1 }, flags:{ add:["flaw_used"] } }, text:"Every name and every favour, in a single month. People are very polite to you now." },
    { label:"Change your life to avoid the death you keep seeing.", requires:{ flaw:["forewarned"] },
      effects:{ stats:{ perception:3, willpower:-1 }, flags:{ add:["flaw_used"] } }, text:"New street, new habits, new friends. You still see it. It's a bit further away." },
    { label:"Stop trying to settle down. Take calls anywhere.", requires:{ flaw:["unhoused"] },
      effects:{ stats:{ renown:3, tether:-2 }, flags:{ add:["flaw_used"] } }, text:"You can't stay in one place, so you don't. Every district on the coast has met you once." },
    { label:"Train your reflexes until they make good choices.", requires:{ flaw:["first"] },
      effects:{ stats:{ perception:2, vitality:1, willpower:1 }, flags:{ add:["flaw_used"] }, years:2 }, text:"You'll always move before you think. After two years of drills, you usually move the right way." },
    { label:"Push your {{gift}} as far as it goes, and see what it's hiding.", requires:{ flaw:["unspent"] }, hint:"Essence",
      check:{ stat:"essence", dc:13, dcScale:2, dcEra:2 },
      success:{ text:"It's still holding something back. But you've seen how much, and that's a comfort.", effects:{ stats:{ essence:3, willpower:1 }, flags:{ add:["flaw_used"] } } },
      failure:{ text:"You push. It doesn't move at all.", effects:{ stats:{ vitality:-2, willpower:-1 } } } },
  ]
},
{
  id:"aw_duel", chapter:"awakened", weight:11, cooldown:220, days:80,
  requires:{ stats:{ renown:{ min:8 } } },
  title:"Someone Wants Your {{core}}",
  text:"When you kill {{a monster}}, you take some of its strength. It also works with people. It works better with people.\n\nNobody likes to say that out loud. But there's {{a r1}} in your city who has been thinking about it, and has decided that you'd be the easiest one.",
  choices:[
    { label:"Accept the fight.", hint:"Cunning. Choose the place before they do.",
      check:{ stat:"cunning", dc:13, dcScale:2, dcEra:2, fatal:4, fatalKind:"murdered",
        fatalText:"They chose the place, the time and the witnesses. All you did was turn up.",
        fatalCause:"Killed by another {{r1}}, for the strength in their {{core}}." },
      success:{ text:"You pick the place and you get there first. It lasts four seconds. You walk away with twice the strength you came with, and you don't tell anyone how it felt.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:1, cores:1, size:4 }, memory:"core_shard", flags:{ add:["killed_awakened"] } } },
      failure:{ text:"You both live. Friends carry you home. The story people tell about it isn't kind to you.", effects:{ stats:{ vitality:-5, renown:-2 } } } },
    { label:"Leave the city tonight, and start again somewhere else.",
      effects:{ stats:{ renown:-6, cunning:2, perception:1 }, flags:{ add:["ghosted"] } },
      text:"One bag, one train ticket. You send a message to the baker, so that someone knows you're alive." },
  ]
},
{
  /* Not `once`: "Wait for the next one" has to be true, or a player who waits
     is stranded at this rank with only Breaches left (a tester reported exactly
     that as an endless loop). The cooldown spaces the Wells out; "Never" is
     the only permanent refusal. */
  id:"aw_second", chapter:"awakened", weight:26, cooldown:150, days:90,
  requires:{ stats:{ willpower:{ min:14 }, essence:{ min:10 } }, flags:{ none:["declined_second"] } },
  title:"A Second {{trial}}",
  text:"Everyone's talking about it: {{a well}} has opened in the {{farside}}. At the bottom of it is a Second {{trial}}, and any {{r1}} can go down.\n\nIt won't be like your first. It's bigger and it lasts longer, and there will be other people in there with you. Whoever ends it becomes {{a r2}}: three hundred years of life, a new power, a different kind of person. Whoever fails dies in there.\n\nYou only get one of these. Do you go?",
  variants:[
    "Another {{well}} has opened in the {{farside}}. There's already a queue, and somebody's selling soup.\n\nThe woman in front of you has made up her mind and changed it four times since you got here. She has let nine people go past her. \"What do you think?\" she says. At the bottom of that hole there's a Second {{trial}}. You win it, or you don't come out.",
    "They ring you this time. It's a small {{well}}, says the voice, only room for ten, and they've got nine.\n\nYou can hear the nine of them behind him, laughing too loudly. {{R2s}} live for three hundred years. You think about who'd still be there. There's a Second {{trial}} at the bottom, and only one way out of it.",
    "You find this one yourself. It's in the middle of an empty plain in the {{farside}}, with no guards and no queue, only an old rope. The edge is worn smooth, as if a lot of people had sat there.\n\nYou sit down, and let your legs hang over. It's warm. Far down, something's giving off a bit of light. It's a Second {{trial}}, and nobody would ever know if you'd been here.",
  ],
  choices:[
    { label:"Climb down into the {{well}}.", hint:"This is dangerous. There's no way out except winning.", effects:{ nightmare:"second" },
      text:"The rope burns your hands. At the bottom there's a light, and you let go." },
    { label:"Not this time. Wait for the next one.", effects:{ stats:{ willpower:1 }, days:200 },
      text:"You watch the others go down. You recognise a few of them. You don't see all of them again." },
    { label:"Never. You'll stay {{a r1}} for life.", hint:"They won't ask you again.", effects:{ stats:{ willpower:2, tether:2 }, flags:{ add:["declined_second"] } },
      text:"Some people call it cowardice. Some of them are dead by spring." },
  ]
},

/* ===================================================================
   SECOND ORDEAL — THE LANTERN MARCH
=================================================================== */
{
  id:"sn1_1", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Lantern March",
  text:"You're in the middle of a crowd. Forty thousand people are walking down a dark road, and each of them is carrying a lit lantern. Someone puts one in your hand.\n\nBefore they even ask your name, they tell you the rule: never let a lantern go out. Something walks beside the column, just outside the light. When a lantern dies, it comes in and takes whoever was holding it. Then the others close the gap and keep walking.\n\nNine other {{r1s}} came down the {{well}} with you. They're easy to spot. They're the ones looking around.",
  choices:[
    { label:"Find the other nine. Ten of you can fight.",
      effects:{ stats:{ renown:2, willpower:1 }, flags:{ add:["warband"] }, goto:"sn1_2" },
      text:"You find them one by one, by their boots and their questions. By the next rest stop you're a group." },
    { label:"Walk with the crowd and learn how the lanterns work.", hint:"Perception",
      check:{ stat:"perception", dc:12, fatal:4, fatalKind:"nightmare",
        fatalText:"You're looking so closely at the lantern that you don't notice it's going out.",
        fatalCause:"Taken from the Lantern March when their lantern went out." },
      success:{ text:"There's no oil in the lanterns. Each one burns the life of the person who carries it. That's why nobody talks. They're saving their breath for the light.", effects:{ stats:{ perception:4, willpower:1 }, flags:{ add:["knows_the_rule"] } } },
      failure:{ text:"You learn the rule the way most people do. You hear it happen, one row behind you.", effects:{ stats:{ vitality:-3 } } },
      effects:{ goto:"sn1_2" } },
  ]
},
{
  id:"sn1_2", scripted:true, once:true, days:5, fixedTime:true,
  title:"The Lantern March",
  text:"You've seen the thing beside the road. It's from the {{dark3}}, far stronger than you, and it walks exactly as fast as the column does. It isn't in a hurry. Every lantern goes out in the end.\n\nTwo of the other {{r1s}} want to kill it. They're asking who's coming.",
  choices:[
    { label:"Go with them.", hint:"Vitality. Ten {{r1s}} against one creature of the {{dark3}}.",
      check:{ stat:"vitality", dc:15, fatal:4, fatalKind:"nightmare",
        fatalText:"Ten of you walk out of the light. It takes about a minute.",
        fatalCause:"Killed attacking the thing beside the Lantern March." },
      success:{ text:"Six of the ten come back, and it doesn't. You share out what was in its body. It's more strength than you've ever held at once.", effects:{ stats:{ vitality:-5, renown:5 }, kill:{ rank:2, size:2 }, echo:"fallen_shade", flags:{ add:["blooded"] } } },
      failure:{ text:"Three of you come back. You don't know why you're one of them.", effects:{ stats:{ vitality:-6, willpower:1 }, flags:{ add:["cracked"] } } },
      effects:{ goto:"sn1_3" } },
    { label:"Let them try, and use the noise to scout ahead.", hint:"Cunning",
      effects:{ stats:{ cunning:3, perception:1 }, flags:{ add:["left_them"] }, goto:"sn1_3" },
      text:"While everyone is watching the fight, you run up the road to the very front. There's nobody leading the column. There's no town, no gate, only more road." },
    { label:"Convince them not to. Killing it won't end the {{trial}}.", hint:"Cunning",
      check:{ stat:"cunning", dc:13 },
      success:{ text:"Seven of the nine listen. Two go anyway, and they don't come back. After that, the seven listen to everything you say.", effects:{ stats:{ renown:4, willpower:2 }, flags:{ add:["led"] } } },
      failure:{ text:"They go. Most of them die, and the ones who come back say you slowed them down.", effects:{ stats:{ renown:-3 } } },
      effects:{ goto:"sn1_3" } },
  ]
},
{
  id:"sn1_3", scripted:true, once:true, days:6, fixedTime:true,
  title:"The Lantern March",
  text:"Now you understand. The road doesn't go anywhere, and it never did. Forty thousand people are burning up their lives to light a march to nowhere, because they're afraid of what happens if they stop.\n\nSo that's how the {{trial}} ends: somebody has to stop the march. All the lanterns will go out at once, right in front of the thing that eats people in the dark.",
  choices:[
    { label:"Stand in the middle of the road and make them stop.", hint:"Willpower. Forty thousand people will be walking at you.",
      check:{ stat:"willpower", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You stand in the road. They walk into you, and then over you, and they don't stop.",
        fatalCause:"Trampled by the Lantern March." },
      success:{ text:"You stand still. The first row stops because there's nowhere to put their feet, and then the row behind them. It takes eleven minutes.\n\nOne after another, forty thousand lanterns go out. The thing comes in from the dark to eat, and finds nothing. It could only take people who were burning, and nobody is burning any more.\n\nThe road breaks up under you like ice.", effects:{ stats:{ willpower:5, renown:8 }, flags:{ add:["stopped_the_march"] }, goto:"sn_resolve" } },
      failure:{ text:"You stop about nine hundred of them. It's enough to break the march apart, and the {{trial}} with it. But the thing gets to those nine hundred first.", effects:{ stats:{ vitality:-6, willpower:2, renown:2 }, goto:"sn_resolve" } } },
    { label:"Blow out your own lantern, and wait for it to come.", hint:"Cunning. Nobody has ever done it on purpose.",
      check:{ stat:"cunning", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"It comes for you, and it takes you like all the others.",
        fatalCause:"Blew out their own lantern in the Lantern March." },
      success:{ text:"It comes for you. It finds somebody who isn't burning and isn't afraid, and it doesn't know what to do with that. It has only ever taken people who ran.\n\nIt stops. The whole column sees it stop. One by one, they start to blow out their lanterns.", effects:{ stats:{ cunning:5, willpower:3, renown:5 }, kill:{ rank:2, size:1 }, memory:"lantern_wick", goto:"sn_resolve" } },
      failure:{ text:"It comes for you. By the time it works out that you're not what it eats, it has taken a lot of you.", effects:{ stats:{ vitality:-8 }, goto:"sn_resolve" } } },
  ]
},

/* ===================================================================
   SECOND ORDEAL — THE IRON ORCHARD
=================================================================== */
{
  id:"sn2_1", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Iron Orchard",
  text:"You're standing in an orchard. Twelve thousand trees, in straight rows, and weapons grow on them instead of fruit. Swords, spears, things you can't name. They ripen, fall and rust, and the rust feeds the next crop.\n\nTall grey gardeners are working in the far rows. They aren't human.\n\nSeven other {{r1s}} came through with you. Two of them are already picking a sword.",
  choices:[
    { label:"Pick a weapon too.", hint:"Perception. Choose carefully.",
      check:{ stat:"perception", dc:12, fatal:4, fatalKind:"nightmare",
        fatalText:"The sword you pick is ripe. Here, ripe means it wants something.",
        fatalCause:"Killed by a ripe sword in the Iron Orchard." },
      success:{ text:"You take a small one that isn't ripe yet, soft and useless. The two who took ripe swords are dead before the second morning. The ripe ones are alive.", effects:{ stats:{ perception:3, cunning:2 }, flags:{ add:["unripe_blade"] } } },
      failure:{ text:"You take a good one. It's a very good one, and it's awake. For three days the two of you argue about who's holding who.", effects:{ stats:{ vitality:-4, willpower:2 } } },
      effects:{ goto:"sn2_2" } },
    { label:"Don't touch anything. Watch the gardeners.",
      effects:{ stats:{ perception:2, willpower:2 }, flags:{ add:["watched"] }, goto:"sn2_2" },
      text:"You follow them for three days from behind the trunks. They never look at you. They don't seem to mind visitors who keep their hands to themselves." },
  ]
},
{
  id:"sn2_2", scripted:true, once:true, days:6, fixedTime:true,
  title:"The Iron Orchard",
  text:"The gardeners leave you alone as long as you don't pick anything. They cut branches, and they bury things at the foot of the trees.\n\nOn the fourth day you get close enough to see what they're burying. It's people. They came here before you, to win this {{trial}}, and they took a sword.",
  choices:[
    { label:"Dig up a grave, and find out how long this has been going on.", hint:"Perception. Pick one the gardeners have finished with.",
      check:{ stat:"perception", dc:14, fatal:4, fatalKind:"nightmare",
        fatalText:"The gardeners see you digging. There are a lot of them.",
        fatalCause:"Buried at the foot of a tree in the Iron Orchard." },
      success:{ text:"You find armour that nobody has worn for six hundred years. Under it there's an older one, and another under that. At the very bottom, a stone marker says: the first tree feeds all the others.", effects:{ stats:{ perception:3, cunning:2 }, flags:{ add:["knows_the_orchard"] }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You're halfway down when they find you. You have to fight your way out of your own hole.", effects:{ stats:{ vitality:-5 } } },
      effects:{ goto:"sn2_3" } },
    { label:"Kill a gardener and take its tools.", hint:"Vitality",
      check:{ stat:"vitality", dc:14, fatal:4, fatalKind:"nightmare",
        fatalText:"You could have beaten one of them. They don't come one at a time.",
        fatalCause:"Killed by the gardeners of the Iron Orchard." },
      success:{ text:"It doesn't know how to fight. Maybe nobody ever tried. You take its shears. They cut the black wood like butter, and nothing else here even scratches it.", effects:{ stats:{ vitality:-3, renown:2 }, kill:{ rank:1, size:3 }, memory:"orchard_shears", echo:"tender", flags:{ add:["has_shears"] } } },
      failure:{ text:"You kill it. Four more arrive while you're still catching your breath.", effects:{ stats:{ vitality:-6 }, kill:{ rank:1, size:1 } } },
      effects:{ goto:"sn2_3" } },
  ]
},
{
  id:"sn2_3", scripted:true, once:true, days:7, fixedTime:true,
  title:"The Iron Orchard",
  text:"At the centre of the orchard stands the first tree. All the others were cut from it. It keeps making weapons for a war that ended so long ago that nobody remembers who won.\n\nDestroy the first tree and the {{trial}} ends. But it will take hours, and you'll be surrounded by twelve thousand trees covered in blades.",
  choices:[
    { label:"Cut it down with the shears.", requires:{ flags:{ all:["has_shears"] } }, hint:"Willpower. You have the right tool.",
      check:{ stat:"willpower", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"The shears work. You just can't last as long as the tree does.",
        fatalCause:"Killed at the foot of the first tree in the Iron Orchard." },
      success:{ text:"It takes six hours and all the strength you have. When the first tree falls, the other twelve thousand fall with it, all at once. Then it's quiet.", effects:{ stats:{ willpower:4, renown:6, vitality:-3 }, kill:{ rank:2, size:2 }, goto:"sn_resolve" } },
      failure:{ text:"You cut it. It falls the wrong way, most of the orchard comes down on top of it, and you're somewhere underneath.", effects:{ stats:{ vitality:-7, willpower:2 }, goto:"sn_resolve" } } },
    { label:"Burn it down.", hint:"Vitality. It will be slow, and much worse.",
      check:{ stat:"vitality", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"Iron doesn't burn well. You find that out slowly.",
        fatalCause:"Killed trying to burn the Iron Orchard." },
      success:{ text:"It takes eleven days. You carry wood, you feed the fire, and you don't sleep. On the eleventh day the first tree splits down the middle.", effects:{ stats:{ vitality:-6, willpower:4, renown:4 }, kill:{ rank:2, size:1 }, goto:"sn_resolve" } },
      failure:{ text:"Only half of it burns. That's enough to end the {{trial}}. But you've been in the smoke for eleven days. Your lungs are ruined, and one of your hands will never close properly again.", effects:{ stats:{ vitality:-8 }, goto:"sn_resolve" } } },
    { label:"Walk in with empty hands, and pick the smallest knife on the first tree.", hint:"Perception. Somebody planted this tree, so somebody must have used it.",
      check:{ stat:"perception", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You pick the wrong one. It was awake, and so were the ones next to it.",
        fatalCause:"Killed under the first tree of the Iron Orchard, reaching for a knife." },
      success:{ text:"It's a kitchen knife, a small one, for cutting apples. It comes off in your hand with one turn.\n\nThe tree has been growing weapons for so long that it forgot people could need one for something else. It lets go of everything it's holding. For a whole minute it rains iron, and nothing touches you.", effects:{ stats:{ perception:4, renown:5 }, kill:{ rank:2, size:1 }, goto:"sn_resolve" } },
      failure:{ text:"The one you take isn't ripe, and the whole row swings round to look at you. You run, with the knife in your hand and the blades coming down behind you. When you carry it out past the last tree, the {{trial}} ends. You're bleeding from everywhere.", effects:{ stats:{ vitality:-7, perception:1 }, goto:"sn_resolve" } } },
  ]
},
{
  id:"sn_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{A r2}}",
  text:"It's over. The {{well}} pushes you back out into the {{farside}}, and the mark on your wrist burns while a second ring grows around the first.\n\nYou're {{a r2}} now. You have a new power and a stronger {{core}}, and if nothing kills you, you'll live to be three hundred and twenty.\n\nThere's one more change. Until now you had to be asleep to visit the {{farside}}. Now you can just walk in, awake, and walk out again.",
  choices:[
    { label:"Go home, and tell the person who's waiting there.", effects:{ rank:1, chapter:"ascended", stats:{ essence:5, renown:6, tether:2 }, conquered:true },
      text:"{home} is in the middle of cooking. She makes you turn round, twice, with the spoon in her hand.\n\n\"You don't look any different,\" she says. Then she sees the clock in the hall. It has stopped, and so has the one in the kitchen, and so has her watch." },
    { label:"Go back to work, and don't tell anybody.", effects:{ rank:1, chapter:"ascended", stats:{ essence:5, renown:3, perception:3 }, conquered:true },
      text:"It takes them nine days to notice. A child's ball has gone under a parked car, and you pick the car up to have a look." },
    { label:"Stay where you are, and find out what your hands can do.", effects:{ rank:1, chapter:"ascended", stats:{ essence:7, renown:6, willpower:1 }, conquered:true },
      text:"They feel like somebody else's. You close them round a rock as big as a pram, and it comes apart like bread.\n\nYou're there until it gets dark. Then you have to work out how to do up your buttons." },
  ]
},

/* ===================================================================
   ACT IV — CHAMPION
   The three Archons have kept the number of Paragons low for decades. A
   Champion who gets close to that rank becomes a political problem.
=================================================================== */
{
  id:"ms_long", chapter:"ascended", weight:30, cooldown:12, days:40,
  title:"Where Did The Time Go",
  text:"The older {{r2s}} had warned you about this. You sit down to work on a problem, and when you stand up, years have gone by.\n\nYou can live for three centuries, so a single year doesn't weigh much any more. The people you grew up with are getting old. What will you do with the next ten years?",
  choices:[
    { label:"Make your {{core}} stronger.", effects:{ stats:{ essence:4, willpower:2 } },
      text:"You train the way other people breathe. When you look up, there are new buildings on the skyline." },
    { label:"Build a company of {{r1s}}, or grow the one you have.", effects:{ stats:{ renown:5, cunning:3 }, org:{ found:"company", grow:1 } },
      text:"You find them a building, a cook, and somebody who's good with money. The rest is training." },
    { label:"Go home to the {{homeside}}, and remember why you started.", effects:{ stats:{ vitality:2, willpower:2, tether:2 } },
      text:"You take a small flat over a bakery. You pay your bills, you learn the neighbours' names, and you get a cold." },
  ]
},
{
  id:"ms_gate", chapter:"ascended", weight:26, cooldown:20, days:50,
  title:"The Bad Ones",
  text:"When {{a rift}} is too dangerous for {{r1s}}, they call {{a r2}}. That's you now.\n\nThe radio next to your bed only rings for the bad ones. It's ringing.",
  variants:[
    "Two teams went into this {{rift}} yesterday. One came back.\n\nNow they're asking for {{a r2}}, and you're the one on call.",
    "{{A rift}} has opened in the basement of a hospital, and it's so strong that no {{r1}} is allowed near it.\n\nYour radio lights up with one word: \"Yours.\"",
  ],
  choices:[
    { label:"Go in and close it yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:15, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"What comes out is from the {{dark4}}. Nothing that strong should fit through {{a rift}} this size. It happens about twice in a century.",
        fatalCause:"Killed by something much too strong for the {{rift}} it came through." },
      success:{ text:"What you find in there is from the {{dark3}}, and it has had time to dig in. It takes you three days. People in that part of town never learn how close it was.", effects:{ stats:{ vitality:-3, renown:4 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You close it. It costs you a year in bed, and your left side never feels right again.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    /* One choice per Gift, shown only to its holder (issue #3). */
    { label:"Go in through its own shadow.", requires:{ aspect:["shadow"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"Something in there was waiting in the same shadow.",
        fatalCause:"Killed in {{a rift}}, by something waiting in the shadows." },
      success:{ text:"It never sees you. The fight is one step long.", effects:{ stats:{ vitality:-2, renown:4, perception:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"It feels you coming at the last moment. You close the {{rift}} and spend a year getting better.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Burn out the whole nest.", requires:{ aspect:["ember"] }, hint:"Essence. Your {{gift}}.",
      check:{ stat:"essence", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The fire uses up the air. You notice too late.",
        fatalCause:"Killed by their own fire, inside {{a rift}}." },
      success:{ text:"You fill the place with fire and stand in the doorway until nothing moves.", effects:{ stats:{ vitality:-2, renown:4, essence:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You burn the nest, and a good part of yourself. You spend a year healing.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Let it wound you until you're sharper than it is.", requires:{ aspect:["thorn"] }, hint:"Vitality. Your {{gift}}.",
      check:{ stat:"vitality", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't give you time to heal.",
        fatalCause:"Took one wound too many inside {{a rift}}." },
      success:{ text:"Every time it opens you up, you close again harder. It runs out of claws before you run out of skin.", effects:{ stats:{ vitality:-1, renown:4 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"It works, slowly. You need a year to grow back what it took.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Listen ahead, and never be where it strikes.", requires:{ aspect:["echo"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It has learned to attack without a sound.",
        fatalCause:"Killed inside {{a rift}} by something they couldn't hear." },
      success:{ text:"You hear each attack before it starts. It hits the walls for twenty minutes, and then you finish it.", effects:{ stats:{ vitality:-2, renown:4, perception:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"There are two of them. You were only listening to one. It takes you a year to recover.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Fall back across the district, then hit it all at once.", requires:{ aspect:["tide"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't follow you. It goes round and waits.",
        fatalCause:"Fell back from {{a rift}}, right into what came out of it." },
      success:{ text:"You let it follow you for six streets. Then you turn around, and it goes back all six much faster.", effects:{ stats:{ vitality:-2, renown:4, willpower:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You turn around one street too late. You win. The street doesn't, and neither do your ribs.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Block the opening, whatever comes out.", requires:{ aspect:["iron"] }, hint:"Vitality. Your {{gift}}.",
      check:{ stat:"vitality", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The twelfth hit is the one that matters.",
        fatalCause:"Held the opening of {{a rift}} for eleven blows out of twelve." },
      success:{ text:"It hits you eleven times. You don't move, and the eleventh time it breaks something of its own.", effects:{ stats:{ vitality:-1, renown:4 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You hold until they close it behind you. Then you fall over, and you stay in bed for a year.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Light up the inside, so the whole team can see it.", requires:{ aspect:["lantern"] }, hint:"Perception. Your {{gift}}.",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It goes straight for the light, and the light is you.",
        fatalCause:"Killed carrying the light into {{a rift}}." },
      success:{ text:"Once everybody can see it, it's just a big animal in a small room.", effects:{ stats:{ vitality:-2, renown:4, perception:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"They can see it. It goes straight for the light. You spend a year healing.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Be the bait, and lead it into a trap.", requires:{ aspect:["quarry"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It stops one step short of your trap, and looks at you.",
        fatalCause:"Killed as the bait in their own trap." },
      success:{ text:"It chases you through four cellars and into the fifth one, the one you got ready an hour ago.", effects:{ stats:{ vitality:-2, renown:4, cunning:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"It takes the trap with it, and you as well. You're a year in bed.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Hold the ground in front of it, every inch.", requires:{ aspect:["salt"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't cross the line. It comes up through the floor.",
        fatalCause:"Held the line in front of {{a rift}}. It came from below." },
      success:{ text:"You draw a line on the floor. At the end of the third day, nothing has crossed it.", effects:{ stats:{ vitality:-2, renown:4, willpower:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"Nothing crosses the line. You pay for that with a year of your life.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Read every old report, and plan it to the minute.", requires:{ aspect:["ledger"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"This one has never been in any report.",
        fatalCause:"Killed by something that wasn't in the reports." },
      success:{ text:"It does what the last three did, in the same order. You're standing in the right place each time.", effects:{ stats:{ vitality:-2, renown:4, cunning:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"It does what the last three did, and then something new. That something costs you a year.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Keep the district calm while the team works, then go in last.", requires:{ aspect:["hearth"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"You go in last, and alone, and it has already killed the team.",
        fatalCause:"Went into {{a rift}} last, after the whole team had died in it." },
      success:{ text:"Eleven streets are emptied without anybody running. When it breaks out, there's nobody there but you.", effects:{ stats:{ vitality:-2, renown:4, willpower:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"Everybody gets out. You go in tired, and you spend a year paying for it.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Take hold of the {{rift}} and squeeze it shut.", requires:{ aspect:["gate"] }, hint:"Essence. Your {{gift}}.",
      check:{ stat:"essence", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It pushes back harder than you can push.",
        fatalCause:"Crushed trying to force {{a rift}} shut." },
      success:{ text:"It closes on the thing's neck.", effects:{ stats:{ vitality:-2, renown:4, essence:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You get it closed. The strain puts you in bed for a year.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Tear up the whole district, and fight it on broken ground.", requires:{ aspect:["harrow"] }, hint:"Cunning. Your {{gift}}.",
      check:{ stat:"cunning", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"The ground gives way under you first.",
        fatalCause:"Buried by the ground they had broken themselves." },
      success:{ text:"It's fast on a flat road. There are no flat roads left.", effects:{ stats:{ vitality:-2, renown:4, cunning:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You win. The city sends you a bill, and the hospital keeps you for a year.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Tell it that it ends here.", requires:{ aspect:["verdict"] }, hint:"Willpower. Your {{gift}}.",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't understand words.",
        fatalCause:"Gave an order to something that didn't understand words." },
      success:{ text:"You say it once. The thing lies down.", effects:{ stats:{ vitality:-2, renown:4, willpower:1 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You say it until your throat bleeds. It works in the end. You can't speak for a year.", effects:{ stats:{ vitality:-6, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Send a team of {{r1s}}, and stay home.",
      effects:{ stats:{ renown:-2, cunning:2 }, flags:{ add:["sent_others"] } },
      text:"You listen to it on the radio. They close it. There are fewer voices at the end than there were at the start." },
  ]
},
{
  id:"ms_suppression", chapter:"ascended", weight:22, once:true, days:200,
  requires:{ stats:{ renown:{ min:14 } }, flags:{ none:["clan"] } },
  title:"An Offer From Above",
  text:"A man called Edwin Sorley has come about your future. He's got a very good coat, and he keeps it on.\n\nHe'd like you to stop, he says. You're nearly strong enough for the next {{well}}, and three people would prefer it if you didn't go down it. They run everything, and they got there first, and they don't want company. So there's a house for you, by the sea, with soldiers round it, and more money than you could count. All you have to do is wait until they tell you to go.\n\n\"And when will that be?\" you say. Edwin Sorley looks out of the window. \"It's a lovely house,\" he says.",
  choices:[
    { label:"Accept. You could use the help.",
      effects:{ stats:{ renown:8, essence:4 }, flags:{ add:["clan_owned"] } },
      text:"You shake his hand. It's damp. The money comes the same day, in a van.\n\nThere are six bedrooms. In a drawer in the smallest one there's a note from whoever was here before you. It says: *They never ring.*" },
    { label:"Say no politely, and prepare in secret.", hint:"Cunning",
      check:{ stat:"cunning", dc:16, fatal:5, fatalKind:"murdered",
        fatalText:"You thought you were hiding it well. They've been watching people hide things since before you were born.",
        fatalCause:"Killed on the orders of the three {{r4s}}. The papers blamed {{a rift}}." },
      success:{ text:"You let a door beat you, in front of witnesses. You ask for help with jars. You keep it up for forty years.\n\nEdwin Sorley comes every spring to have a look at you, and every spring he goes home happier. He retires. The new one doesn't bother to come at all.", effects:{ stats:{ cunning:5, renown:-6 }, flags:{ add:["went_quiet"] }, years:40 } },
      failure:{ text:"For ten years nothing happens. Then in one month your bank shuts, your street's bought, and everybody you've ever worked with gets a visit.\n\nEdwin Sorley sends flowers. You've lost your house and a good deal of blood, and you have to start again from a rented room.", effects:{ stats:{ renown:-10, vitality:-4 }, years:11 } } },
    { label:"Say no in public, so everyone hears it.",
      effects:{ stats:{ renown:6, willpower:3 }, flags:{ add:["defiant","watched"] } },
      text:"You read his offer out loud in the square, with all the noughts. You read out his name. He's standing at the front.\n\n\"They'll have my pension for this,\" says Edwin Sorley afterwards. He isn't cross. He asks if you've got a spare room." },
  ]
},
{
  id:"ms_ancient", chapter:"ascended", weight:5, once:true, days:300,
  requires:{ stats:{ essence:{ min:34 }, willpower:{ min:30 } } },
  title:"The Slow Way",
  text:"Before the {{caller}}, people had another way to climb. It took centuries of patient work on your own {{core}}, and no {{trials}} at all. Almost everything about it has been lost.\n\nYou've found part of an old book that explains it. If it works, you'd become {{a r3}} without ever facing a Third {{trial}}. It will take around two hundred years.",
  choices:[
    { label:"Try the slow way.", hint:"Willpower. Two hundred years of it.",
      check:{ stat:"willpower", dc:28, fatal:7, fatalKind:"ascension",
        fatalText:"Something goes wrong in the second century. There's no accident and no pain. One day you just don't finish the exercise.",
        fatalCause:"Died alone in the second century of the slow way." },
      success:{ text:"Two hundred and ten years, alone, a little every day.\n\nOne morning you open your eyes and you're {{a r3}}. The {{caller}} had nothing to do with it. There may be four people alive who can say that.", effects:{ rank:1, years:182, chapter:"transcendent", stats:{ essence:8, willpower:6, renown:2 }, flags:{ add:["ancient_path"] } } },
      failure:{ text:"After a hundred and forty years you reach the last page you have. The rest of the book is gone. You're stronger than you were, but you're still {{a r2}}.", effects:{ stats:{ essence:6, willpower:4 }, years:112 } } },
    { label:"Leave it. Two hundred years is too long.", effects:{ stats:{ cunning:2 } },
      text:"You give the pages to a library. Somebody else can have two hundred spare years." },
  ]
},
{
  /* Same reasoning as aw_second: "Wait for the next" must lead to one. */
  /* Issue #7: Paragons are rare, so a Third Ordeal is not offered to anyone
     who merely survived: it takes a name (Renown) as well as strength, and
     comes round more slowly. */
  id:"ms_third", chapter:"ascended", weight:18, cooldown:220, days:250,
  requires:{ stats:{ willpower:{ min:26 }, essence:{ min:22 }, renown:{ min:16 } }, flags:{ none:["clan_owned"] } },
  title:"A Third {{well}}",
  text:"There are only six {{r3s}} in the whole world. Each of them can change the outcome of a war by turning up.\n\n{{A well}} is opening, deep enough to hold a Third {{trial}}. If you win it you become one of them: nine hundred years of life, and a new body you can change into at will.\n\nMost people who try are the best {{r2}} anybody has ever met. Most of them don't come back.",
  choices:[
    { label:"Go down into the {{well}}.", hint:"This is very dangerous. There's no way out except winning.", effects:{ nightmare:"third" },
      text:"You leave your keys with a neighbour and tell them it might be a while." },
    { label:"Not this one. Wait for the next.", effects:{ stats:{ willpower:2 }, days:400 },
      text:"It closes again in the spring, with four people still inside." },
  ]
},
{
  id:"tn1_1", scripted:true, once:true, days:4, fixedTime:true,
  title:"The Assembly of Mouths",
  text:"You're in a hall so big that it has its own clouds. There are eleven thousand seats, and in each one sits something that is mostly a mouth.\n\nThey're arguing, and they've been at it for thousands of years. The question is: what is the {{farside}} for? Whatever they agree on becomes true. Through the windows you can see the land outside changing every few minutes, whenever one side starts to win.\n\nThree others came in with you. Two were trained by {{r3s}}. You can't tell anything about the third.",
  choices:[
    { label:"Stand up and speak without being invited.", hint:"Willpower",
      check:{ stat:"willpower", dc:4, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"There's a rule about speaking out of turn. The nearest mouths carry it out.",
        fatalCause:"Eaten by the Assembly of Mouths for speaking out of turn." },
      success:{ text:"Eleven thousand mouths stop at once. That has never happened before. For the length of one sentence, the land outside stays perfectly still.\n\nNow you know they can hear you.", effects:{ stats:{ willpower:5, renown:6 }, flags:{ add:["spoke"] } } },
      failure:{ text:"They shout you down. Somebody takes one of your arms, and the debate moves on.", effects:{ stats:{ vitality:-6, willpower:2 } } },
      effects:{ goto:"tn1_2" } },
    { label:"Find out who asked the question in the first place.", hint:"Perception",
      check:{ stat:"perception", dc:4, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You find the seat where the question was first asked. Somebody is sitting in it, and they've been waiting for company.",
        fatalCause:"Killed in the back rows of the Assembly of Mouths." },
      success:{ text:"Nobody did. The question was there first, and the hall grew around it. Every mouth in here used to be a person like you, who came in and tried to answer.", effects:{ stats:{ perception:5, cunning:3 }, flags:{ add:["knows_the_motion"] } } },
      failure:{ text:"You spend four months going through the records, and all you learn is the rules of procedure.", effects:{ stats:{ vitality:-4, perception:2 } } },
      effects:{ goto:"tn1_2" } },
  ]
},
{
  id:"tn1_2", scripted:true, once:true, days:9, fixedTime:true,
  title:"The Assembly of Mouths",
  text:"Winning the argument won't help you. Whoever wins gets a seat, and then somebody else stands up to disagree. That's how the hall got so full.\n\nTo end this {{trial}} you need an answer that leaves them nothing to argue about. They're all listening. You get one try.",
  choices:[
    { label:"Give them your answer.", hint:"Willpower. There is no second try.",
      check:{ stat:"willpower", dc:7, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"They like your answer. They'd like to discuss it. Somebody shows you to an empty seat.",
        fatalCause:"Took a seat in the Assembly of Mouths. Still arguing." },
      success:{ text:"\"It isn't for anything,\" you say. \"It's just a place. People live there.\"\n\nYou wait for somebody to disagree. Nobody does. One after another, eleven thousand mouths close, and they stay closed.\n\nOutside the windows, the land stops changing.", effects:{ stats:{ willpower:6, renown:12 }, memory:"assembly_tooth", echo:"mouth", flags:{ add:["answered"] }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"They took your answer seriously for fifteen minutes. Then somebody disagreed. You have a seat in the Assembly of Mouths now, and you're still arguing." } } } },
    { label:"Sit in the chairman's empty seat and refuse to hold a vote.", hint:"Cunning. A meeting needs somebody to run it.",
      check:{ stat:"cunning", dc:7, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"There was a reason nobody sat there. It's under the cushion, and it has teeth.",
        fatalCause:"Eaten by the chairman's seat, in the Assembly of Mouths." },
      success:{ text:"Nobody has sat there for centuries. You ring the little bell, thank the last speaker, and say the meeting is over until a date you've just made up.\n\nEleven thousand mouths look for the rule that says you can't. There isn't one. They leave row by row, still arguing, and the last one holds the door for you.", effects:{ stats:{ cunning:6, renown:10 }, memory:"assembly_tooth", flags:{ add:["answered"] }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Thrown out by the Assembly of Mouths. It was the first thing they had ever all agreed on." } } } },
    { label:"Read out the names of everybody who tried to answer before you.", requires:{ flags:{ all:["knows_the_motion"] } }, hint:"Perception. They were people once, and you know where each of them sits.",
      check:{ stat:"perception", dc:7, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You get one name wrong, and its owner hears you.",
        fatalCause:"Shouted down in the Assembly of Mouths, four hundred names into the list." },
      success:{ text:"You go from bench to bench. When a mouth hears its own name it stops talking, and tries to remember what it came here for. By the third day the hall is full of people blinking at each other. Nobody can tell you what the argument was about.", effects:{ stats:{ perception:6, willpower:3, renown:12 }, echo:"mouth", flags:{ add:["answered"] }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Ran out of names in the Assembly of Mouths, with half the benches still talking." } } } },
  ]
},
{
  id:"tn_resolve", scripted:true, once:true, days:0, fixedTime:true,
  title:"{{A r3}}",
  text:"It worked. You're {{a r3}}. A third ring closes around the mark on your wrist, and there are only seven people alive who have one.\n\nYou'll live nine hundred years. There's another body waiting inside you, much bigger than this one, and you can feel it but you haven't dared to use it yet. And you don't need {{crossings}} any more: you can step from one world to the other wherever you stand, and take somebody with you.\n\nThe three {{r4s}} spent decades making sure this wouldn't happen. Tonight, somebody has to go and tell them.",
  choices:[
    { label:"Go and tell them yourself, tonight.", effects:{ rank:1, chapter:"transcendent", stats:{ essence:8, renown:14 }, conquered:true },
      text:"{{archon1}} opens the door in slippers. There isn't anybody else up. You hold out your wrist, and it gets looked at for a long time, under the hall light.\n\n\"We had a bet on,\" you're told. \"I said that it'd be you.\" You're not asked in." },
    { label:"Step home first. Let them find out.", effects:{ rank:1, chapter:"transcendent", stats:{ essence:8, renown:8, tether:3 }, conquered:true },
      text:"It takes one stride. It's raining, and you're hungry, and the shop on the corner's still open. The man behind the counter has got nosebleeds coming from both sides.\n\n\"Sorry,\" you say. You go and stand further away." },
    { label:"Try the other body on.", effects:{ rank:1, chapter:"transcendent", stats:{ essence:8, renown:10, vitality:3, tether:-1 }, conquered:true },
      text:"You do it in a field, so as not to frighten anybody. It takes up most of the field. You can see the sea from up there, and the edge of the world behind it, bending.\n\nWhen you're small again there's a farmer at the gate with a dog that won't come any closer. \"Will that be every week?\" he says." },
  ]
},

{
  /* The only way to the Weaver's lineage (see LINEAGES). It needs a
     lineage to devour, so a life with "No Lineage" can never see it, and
     it is the lowest-weight event in the game. Rates: docs/balance.md. */
  id:"ev_weave", weight:0.006, once:true, days:20,
  requires:{ chapter:["awakened", "ascended", "transcendent", "supreme"], flags:{ none:["no_lineage", "weaver"] } },
  title:"The Black Thread",
  text:"The thing you've just killed at {{a rift}} falls apart, and one bit of it doesn't. It's a black thread, about as long as your arm.\n\nYou pick it up. That's a mistake. It goes in under your thumbnail, and you can feel it going up the inside of your arm, slowly, as if it was reading.\n\nWhat it's reading is your {{blood}}: whatever your family handed down to you. It's eating it, too, a line at a time. Where it's been, there's something else written, and it's a lot older than your family.",
  choices:[
    { label:"Let it finish. Let it replace your {{blood}}.", effects:{ lineage:"weaver", stats:{ vitality:-4 }, flags:{ add:["weaver"] } },
      text:"It takes a week. When it's over, the {{trait}} your family gave you is gone, and there's something older there. You carry the Hand's own blood now. Nobody alive was ever supposed to." },
    { label:"Burn it out before it finishes.", hint:"Willpower. It doesn't want to leave.",
      check:{ stat:"willpower", dc:14, dcScale:2 },
      success:{ text:"It comes out black and screaming. Your own {{blood}} is still there, a bit scarred. For the rest of your life you'll wonder about that thread.", effects:{ stats:{ willpower:3, vitality:-2 } } },
      failure:{ text:"You can't get it out. It finishes what it started, and the {{blood}} you were born with is gone.", effects:{ lineage:"weaver", stats:{ vitality:-6 }, flags:{ add:["weaver"] } } } },
  ]
},
/* ===================================================================
   YOUR COMPANY (issue #10)
   Only drawn once you have founded one (Champion: a company, Paragon: an
   order, Archon: a refuge). Members can still become Stranded: the body dies
   in the sunlit world while the person is away in the Underday, and they
   cannot come home until they are a Champion.
=================================================================== */
{
  id:"org_recruit", weight:16, cooldown:60, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"People Want To Join",
  text:"There's a girl on your doorstep with a cage in her arms. Her name's Birdie Malone, she's {{a r1}} since Tuesday, and she has walked from the coast. In the cage there's a goose. The goose bites.\n\n\"You're the one who takes people,\" she says. Behind her there are eleven more, sitting along the wall with their bags on their knees. She has brought everyone she met on the way.",
  choices:[
    { label:"Take anyone who's ready to answer a call.", effects:{ stats:{ renown:2 }, org:{ grow:2 } },
      text:"You have to buy more plates. In the first week one of them sets fire to the shed, and another one, who hasn't said a word since she came, puts it out with her bare hands and goes back to bed.\n\nThey all use your name now." },
    { label:"Test them yourself, and only keep the best.", hint:"Perception",
      check:{ stat:"perception", dc:14, dcScale:2, dcEra:1 },
      success:{ text:"You put them in the yard and tell them to take your hat. It goes on for a day and a half. Somebody finally asks if they can have the hat, please.\n\nYou keep that one, and three others.", effects:{ stats:{ renown:3, cunning:1 }, org:{ grow:1 } } },
      failure:{ text:"You keep the strongest. The one you sent home, with a sandwich for the road, turns up in the newspapers eight months later. He's holding up a bridge.", effects:{ stats:{ renown:-1 }, org:{ grow:1 } } } },
    { label:"Say no for now. You have enough people to train.", effects:{ stats:{ willpower:1, cunning:1 } },
      text:"They write their names down for you in case you change your mind. One of them has drawn a little map of where she'll be sleeping. It's a bus shelter.\n\nYou have the soup sent out to them. It isn't the same, and everybody knows it." },
  ]
},
{
  id:"org_lost", weight:9, cooldown:120, days:30,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"One Of Your People Is {{Stranded}}",
  text:"One of your {{r1s}} was asleep, and away in the {{farside}}, when their building collapsed in the {{homeside}}. Their body died. They didn't.\n\nWhen that happens, people call you {{stranded}}. You're alive over there, and you have no body to come home to. The only cure is to become {{a r2}}, and almost nobody manages that alone.",
  choices:[
    { label:"Send a team to find them.", hint:"Perception. The {{farside}} is very big.",
      check:{ stat:"perception", dc:15, dcScale:2, dcEra:1 },
      success:{ text:"Your people find them three regions away, starving and still fighting. They can't come home. But they're not alone now, and they turn the place into your first camp on the other side.", effects:{ stats:{ renown:3, willpower:2 }, flags:{ add:["sent_for_them"] } } },
      failure:{ text:"The team searches for three months and comes back without them. People stop saying the name at dinner.", effects:{ stats:{ willpower:-2 }, org:{ grow:-1 } } } },
    { label:"Don't risk anyone. Write them off.", effects:{ stats:{ willpower:-1, renown:-1 }, org:{ grow:-1 } },
      text:"It's the sensible choice. Nobody argues with you. For a few weeks nobody says much to you at all." },
  ]
},
{
  id:"org_clan", weight:14, once:true, days:60,
  requires:{ chapter:["ascended", "transcendent"], org:{ min:2 }, flags:{ none:["clan_owned"] } },
  title:"{{A house}} Takes Notice",
  text:"Your company has grown big enough to matter, and one of the {{houses}} has sent somebody to talk to you.\n\nShe's very polite. If your people swear loyalty to the {{house}}, they'll be fed, armed and protected. If they don't, she can't promise what will happen to them. She's careful to say it like that.",
  choices:[
    { label:"Swear loyalty to the {{house}}.", effects:{ stats:{ renown:4, essence:3 }, org:{ grow:1, sworn:true }, flags:{ add:["org_sworn"] } },
      text:"Your flag goes up, underneath theirs. Your people eat better. You don't decide where they fight any more." },
    { label:"Refuse. Stay independent.", hint:"Cunning",
      check:{ stat:"cunning", dc:16, dcScale:2, dcEra:1 },
      success:{ text:"You make sure that your company is too useful to attack and too much trouble to buy. She leaves. The {{house}} won't forget it.", effects:{ stats:{ renown:4, cunning:2 }, flags:{ add:["stayed_independent"] } } },
      failure:{ text:"Nobody attacks you. They just make better offers to your people, one at a time. Half of them accept.", effects:{ stats:{ renown:-2 }, org:{ grow:-2 } } } },
    { label:"Break up the company before anyone gets hurt.", effects:{ stats:{ willpower:2, renown:-3 }, org:{ grow:-12 } },
      text:"You send everybody home with a share of the money. Some of them cry. All of them live." },
  ]
},
{
  id:"org_gate", weight:16, cooldown:50, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:1 } },
  title:"Send Your People",
  text:"{{A rift}} has opened under the fish market, and it's on the street that your company promised to look after. You signed the paper. There's a photograph of you all signing it, over the bar.\n\nCosmo has got his boots on already. He's nineteen, he has cut himself shaving, and he's trying to look as if he does this every day. The others are looking at you.",
  choices:[
    { label:"Send a team, and give the orders from outside.", hint:"Cunning",
      check:{ stat:"cunning", dc:13, dcScale:2, dcEra:2 },
      success:{ text:"You stand outside with a map and a whistle. You've never been so frightened in your life. One, two, three. Then nobody, for a long time. Then Cosmo, walking backwards, pulling something by its tail.\n\nThey tell the story every Friday. In a year's time the tail is forty feet long.", effects:{ stats:{ renown:3 }, kill:{ rank:2, size:2 }, org:{ grow:1 } } },
      failure:{ text:"They close it. You count them as they come out, and then you count again. You've got one coat too many over your arm.\n\nNobody will sit in his chair. In the end you put his boots on it.", effects:{ stats:{ renown:-1, willpower:-1 }, org:{ grow:-1 } } } },
    { label:"Lead them in yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:14, dcScale:2, dcEra:2, fatal:6, fatalKind:"gate",
        fatalText:"You keep the way open until the last of them is out. Then it closes.",
        fatalCause:"Killed inside {{a rift}}, holding the way out open for their own people." },
      success:{ text:"You go in first and you come out last. Everybody in between goes home, and one of them's carrying a lobster, which he can't explain.", effects:{ stats:{ renown:4, vitality:-2 }, kill:{ rank:2, size:2 } } },
      failure:{ text:"You get them out. You have to carry two. One of the two is talking to you the whole way, about his mother's garden, and then he isn't.", effects:{ stats:{ vitality:-4 }, org:{ grow:-1 } } } },
    { label:"Keep them home. It isn't worth the risk.", effects:{ stats:{ renown:-2 } },
      text:"Somebody else's people go. It's on the radio at dinner, with the names. Cosmo gets up and turns it off, and then he turns it on again. He goes to bed with his boots on." },
  ]
},
{
  id:"org_payoff", weight:10, cooldown:150, days:40,
  requires:{ chapter:["ascended", "transcendent", "supreme"], org:{ min:3 } },
  title:"What Your People Give Back",
  text:"Your company can look after itself now. For once, it would like to look after you.\n\nThey've made a list of what they can give you. You can pick one thing.",
  choices:[
    { label:"Take a share of the {{cinders}} they collect.", effects:{ stats:{ essence:4, renown:-1 } },
      text:"For ten years they bring you a part of everything they win. Your {{core}} has never been this full. They noticed that you didn't say no." },
    { label:"Ask them to spread your name.", effects:{ stats:{ renown:5 } },
      text:"They go to places you'll never see, and they tell people who sent them." },
    { label:"Accept the {{relic}} they had made for you.", effects:{ memory:"order_seal", stats:{ willpower:1 } },
      text:"They've been saving for years to pay someone who can make {{a relic}} from nothing. There are maybe ten people alive who can. They got the size right." },
  ]
},

/* ===================================================================
   ACT V — PARAGON, AND THE FOURTH ORDEAL
   Only three people have ever survived it.
=================================================================== */
{
  id:"st_centuries", chapter:"transcendent", weight:30, cooldown:20, days:70,
  title:"A Hundred Years At A Time",
  text:"{{A r3}} doesn't plan in years. You start something, you work on it for a while, and when you look up, everyone who started it with you has been dead for three generations.\n\nWhat do you want to do with the next century?",
  variants:[
    "Somebody stops you in the street to thank you for helping their great-grandmother. You remember her well. You don't remember this street.\n\nAnother century is starting. What will you do with it?",
    "There's been a war, and then another one, and now it's quiet. For {{a r3}}, a quiet spell can last longer than most people's lives.\n\nWhat will you do with this one?",
  ],
  choices:[
    { label:"Build an order that will go on without you.", effects:{ stats:{ renown:8, cunning:4 }, org:{ found:"order", kind:"order", grow:2 } },
      text:"You write the rules yourself and keep them short. The first members are terrified of you. Their grandchildren aren't." },
    { label:"Find out everything your {{gift}} can do.", effects:{ stats:{ essence:8, willpower:4 } },
      text:"You go somewhere empty, where you can't hurt anyone, and push it until it has nothing left to show you. It takes most of the century." },
    { label:"Live among ordinary people, without telling them who you are.", effects:{ stats:{ tether:3, vitality:2, willpower:2 } },
      text:"You run a small shop for thirty years. When people start saying that you never seem to get older, you move to another town and open another one." },
  ]
},
{
  id:"st_tether", chapter:"transcendent", weight:20, cooldown:25, days:80,
  requires:{ stats:{ tether:{ max:6 } } },
  title:"The Pull",
  text:"When you were {{a r1}}, you only visited the {{farside}} in your sleep. Every rank since then has pulled you a little further in. Now it's the {{homeside}} that feels like a visit.\n\nYou haven't been back for eleven years. You keep finding reasons not to go.",
  choices:[
    { label:"Go home, and find the last person who remembers your face.",
      effects:{ stats:{ tether:4, willpower:3, renown:-2 }, flags:{ add:["went_home"] } },
      text:"They're very old now. They look at you for a long time, and then they ask why you haven't been eating properly." },
    { label:"Stay in the {{farside}}. Your work is here.",
      effects:{ stats:{ tether:-3, essence:6 }, flags:{ add:["let_go"] } },
      text:"You stop finding reasons. Nobody was asking for them anyway." },
  ]
},
{
  /* Not `once` any more (issue #47): it could come up the moment a life
     reached this rank, and refusing to go unready meant never going. It comes
     back on a long cooldown; "Never" is the only permanent no. */
  id:"st_fourth", chapter:"transcendent", weight:16, cooldown:120, days:400,
  requires:{ stats:{ willpower:{ min:38 }, essence:{ min:34 } }, flags:{ none:["chose_to_stay"] } },
  title:"The Fourth {{trial}}",
  text:"Hardly anybody has ever survived a Fourth {{trial}}. {{archon1}}, {{archon2}} and {{archon3}} did. They came back as {{r4s}}, and they've ruled the {{houses}} ever since. They have never told anyone what they saw in there.\n\nNow {{a well}} has opened that's deep enough for another. If you win, you'll live for six thousand years. But the {{homeside}} won't be able to hold you any more, except for short visits.",
  choices:[
    { label:"Go down into the {{well}}.", hint:"Almost nobody survives this. There's no way out except winning.", effects:{ nightmare:"fourth" },
      text:"You take a last look at the sky, and step off the edge." },
    { label:"Not yet. Get ready, and wait for the next one.", effects:{ stats:{ willpower:1, essence:1 } },
      text:"Another one will open in fifty years, or in two hundred. You start training the same evening." },
    { label:"Never. You'll stay {{a r3}} to the end.", hint:"They won't ask you again.",
      effects:{ stats:{ willpower:4, tether:2 }, flags:{ add:["chose_to_stay"] } },
      text:"You turn round and go home. It's a good evening. Somebody's cooking." },
  ]
},
{
  id:"qn1_1", scripted:true, once:true, days:10, fixedTime:true,
  title:"The Dark Between",
  text:"There's nothing here. There's no ground and no sky, only darkness, and very far away, a few points of light that never move.\n\nAfter a while you see how this {{trial}} works. Those lights are people, or they used to be. Nobody here has ever reached anybody else. The distance is what you have to beat.\n\nOne of the lights is a little closer than the others.",
  choices:[
    { label:"Walk to it, however long it takes.", hint:"Willpower. It's the only thing you can do here.",
      check:{ stat:"willpower", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You walk out into the dark. Nobody ever sees you arrive anywhere.",
        fatalCause:"Lost in the Dark Between. No body was ever found." },
      success:{ text:"You walk. You don't count. One day the light is right in front of you, and it's an old man sitting on nothing, and he looks up. You hold out your hand, and he takes it.\n\nIt has never happened here before. Behind him, all the other lights begin to move.\n\nYou come back as {{a r4}}, with a power nobody has a word for. There have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ essence:14, renown:20, willpower:8 }, flags:{ add:["fourth"] }, conquered:true } },
      failure:{ text:"You walk until you can't, and the light is as far away as when you started. You're still alive. There's no way back, there never was, so you get up again.", effects:{ stats:{ willpower:3, tether:-4 }, goto:"qn1_2" } } },
    { label:"Stay where you are and make a noise.", hint:"Essence. Nobody here has ever called to anybody.",
      check:{ stat:"essence", dc:9, dcSelf:true, fatal:2, fatalKind:"nightmare",
        fatalText:"You burn everything you have to make one sound. Somebody will hear it, a few centuries from now.",
        fatalCause:"Burned out in the Dark Between, calling for somebody." },
      success:{ text:"You hit your own {{core}} like a bell, and you wait. You wait for a very long time. Then, from very far away, something small does the same thing back.\n\nNow you know which way to walk, and so do they. You meet halfway.\n\nYou come back as {{a r4}}, with a power nobody has a word for. There have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ essence:8, renown:20, perception:8 }, flags:{ add:["fourth"] }, conquered:true } },
      failure:{ text:"You call until you have almost nothing left to call with. Nobody answers. When you turn round, the way you came in is gone. You'll have to walk.", effects:{ stats:{ essence:-4, tether:-4 }, goto:"qn1_2" } } },
  ]
},
/* Until v0.4.0 a failed crossing sent the player home alive and at the same
   rank, which breaks the rule that an Ordeal ends in victory or death. It also
   stranded the life (issue #6). The second attempt below is the only one
   there is. */
{
  id:"qn1_2", scripted:true, once:true, days:30, fixedTime:true,
  title:"The Dark Between",
  text:"Your body thinks you've been walking for a month. Your {{core}} says nine hundred years. In this place, they're both right.\n\nYou have enough strength left for one more try.",
  choices:[
    { label:"Keep walking, and stop thinking about the end.", hint:"Willpower",
      check:{ stat:"willpower", dc:8, dcSelf:true, fatalKind:"nightmare" },
      success:{ text:"You stop looking at the light. You look at your feet, and you walk because you're somebody who walks. And then you bump into somebody.\n\nYou come back as {{a r4}}, holding a piece of glass made from the dark you crossed. There have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ essence:14, renown:20, willpower:6 }, memory:"interval_glass", flags:{ add:["fourth", "saw_the_interval"] }, conquered:true } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Died walking in the Dark Between, nine hundred years from anyone." } } } },
    { label:"Try to see who is out there, and call to them.", hint:"Perception",
      check:{ stat:"perception", dc:8, dcSelf:true, fatalKind:"nightmare" },
      success:{ text:"It's a child, very small and very old, and she's been moving away from you the whole time because she was scared. You sit down and wait. After a long while she comes and sits next to you.\n\nYou come back as {{a r4}}, holding a piece of glass made from the dark you crossed. There have been three. You are the fourth.", effects:{ rank:1, chapter:"supreme", stats:{ essence:14, renown:20, perception:6 }, memory:"interval_glass", flags:{ add:["fourth", "saw_the_interval"] }, conquered:true } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Died in the Dark Between, calling to someone who never answered." } } } },
  ]
},

/* ===================================================================
   ACT VI — ARCHON
   Nobody has ever come back from a Fifth Ordeal. An older world was burned
   down by the suns it had made.
=================================================================== */
{
  id:"sv_millennia", chapter:"supreme", weight:30, cooldown:14, days:100,
  title:"A Thousand Years At A Time",
  text:"The {{homeside}} can't hold you any more. When you visit, the lights flicker, and after a few hours your nose starts to bleed. So you don't visit much.\n\nThe rest of your time belongs to the {{farside}}, and there's a lot of it.",
  choices:[
    { label:"Guard {{a rift}} that nobody else can hold.", effects:{ stats:{ renown:12, essence:6, vitality:-2 }, kill:{ rank:5, size:1 } },
      text:"You put a chair in front of it. In two hundred years, nothing gets past the chair." },
    { label:"Look for whatever is making the {{trials}}.", effects:{ stats:{ essence:10, perception:8 } },
      text:"You follow the {{wells}} down, deeper than anybody has mapped. The walls down there are covered in fingerprints." },
    /* Offered until it is built; then the last choice takes its place. */
    { label:"Build a refuge, in case the {{homeside}} is lost.", effects:{ stats:{ renown:10, cunning:6 }, flags:{ add:["built_refuge"] }, org:{ found:"refuge", kind:"refuge", grow:3 } },
      text:"Walls first, then water, then a school. You name the streets after people you miss." },
    { label:"Spend a hundred years in the refuge you built, without telling anyone who you are.", only:"built_refuge", effects:{ stats:{ tether:3, willpower:4 } },
      text:"You rent a room over a bakery, and nobody recognises you. In the third winter the boiler breaks down. You're out in the snow with eleven neighbours and one spanner, and a girl gives you the torch and tells you to hold it still.\n\nWhen you move out they give you a mug. It has the wrong name on it." },
  ]
},
{
  id:"sv_fifth", chapter:"supreme", weight:14, once:true, days:800,
  requires:{ stats:{ willpower:{ min:55 }, essence:{ min:50 } } },
  title:"The Fifth {{trial}}",
  text:"Nobody has ever come back from a Fifth {{trial}}.\n\nWhat little you know comes from the ruins of older worlds, ones that had their own marked people before ours did. There are two parts. The first is about you, and you face it alone. In the second you're together with everybody else who got that far. If you fail either one, you die.\n\nIf you win both, you become a kind of sun. The ruins have a warning about that, too. One of those worlds was burned to the ground by its own suns, because they forgot they used to be people.",
  choices:[
    { label:"Go down into the {{well}}.", hint:"Two tests, one alone and one together. Nobody has ever survived.",
      effects:{ nightmare:"fifth" },
      text:"{{Archon3}} comes to watch you go. Neither of you says anything. There's nothing anyone could tell you." },
    { label:"Don't go. People need you here.",
      effects:{ stats:{ willpower:6, renown:10 }, flags:{ add:["declined_fifth"] } },
      text:"You close the {{well}} yourself, with your own hands, so that you won't think about it at night." },
  ]
},
{
  id:"sc_after", chapter:"sacred", weight:30, cooldown:20, days:400,
  title:"Bigger Than You Were",
  text:"Becoming {{a r5}} isn't like the other ranks. Before, you were a very strong person. Now, when you walk into a room, the plants turn towards you.\n\nYou could live for forty thousand years. There's one {{trial}} left, the Sixth, and nobody knows anything about it.",
  choices:[
    { label:"Start looking for the Sixth.", effects:{ stats:{ essence:20, willpower:10 }, flags:{ add:["seeking_sixth"] } },
      text:"You ask everyone who might know. Then you ask the things that aren't people." },
    { label:"Stay, and take care of the world for a while.", effects:{ stats:{ renown:20, tether:2 } },
      text:"For a few centuries there are good harvests and short winters. Nobody knows that it's you." },
  ]
},

/* ===================================================================
   THE WORLD GETS WORSE
   More Breaches every year. Some people blame the climbers.
   Mechanically this is the load-bearing event of the whole game: it has no safe
   branch, and its difficulty climbs with the years, so refusing to climb is
   not a survival strategy.
=================================================================== */
{
  id:"world_worse", chapter:"awakened", weight:34, cooldown:70, days:70,
  title:"More Every Year",
  text:"Every {{r1}} over forty says the same thing. There are more {{rifts}} than there used to be, and what comes out of them is stronger. The {{houses}} say it isn't true.\n\nSome people have a theory. Each time one of you climbs a rank, the {{caller}} gets a little closer.\n\nYou're thinking about that when {{a rift}} opens right under your feet.",
  variants:[
    "There used to be one {{rift}} a month in this city. Now there's one a week. The {{houses}} say there's no reason to worry.\n\nSome say it's your fault, all of you: the more people climb, the closer the {{caller}} comes.\n\nTonight one opens in the middle of your own street.",
    "Ten years ago, {{a rift}} inside the city walls made the front page. Today it gets two lines.\n\nThis one opens in a crowded market at noon. You were buying oranges.",
  ],
  choices:[
    { label:"Fight it right there in the street.", hint:"Vitality",
      check:{ stat:"vitality", dc:11, dcScale:2, dcEra:3, fatal:3, fatalKind:"gate",
        fatalText:"It's two ranks stronger than anything that used to come through here.",
        fatalCause:"Killed by something that wouldn't have come through twenty years ago." },
      success:{ text:"You kill it with half the district watching from their windows. It takes longer than it would have ten years ago.", effects:{ stats:{ vitality:-3, renown:3 }, kill:{ rank:1, size:2 } } },
      failure:{ text:"You kill it. It takes three days, and almost everything you had.", effects:{ stats:{ vitality:-5, renown:1 }, kill:{ rank:1, size:1 } } } },
    { label:"Forget the fight, and get people out.", hint:"Perception",
      check:{ stat:"perception", dc:10, dcScale:2, dcEra:3, fatal:4, fatalKind:"gate",
        fatalText:"You make sure you're the last one out. You're right about that.",
        fatalCause:"Killed covering an evacuation, one street behind everybody else." },
      success:{ text:"Eleven thousand people leave in four hours. The {{rift}} eats the empty district. Nobody important says thank you, but a lot of other people do.", effects:{ stats:{ renown:2, willpower:2, vitality:-2 } } },
      failure:{ text:"Most of them get out. Later there's an inquiry. They read you the exact number, and ask you to explain it.", effects:{ stats:{ vitality:-4, renown:-2 }, flags:{ add:["cracked"] } } } },
  ]
},
{
  id:"ms_worse", chapter:"ascended", weight:26, cooldown:26, days:90,
  title:"They're Lying About The Numbers",
  text:"You've been doing this long enough to keep your own records. According to the {{houses}}, there are a few more {{rifts}} every year. According to your notebook, it's three times what they say.\n\nThey keep grading them too low as well, and people die of it. Tonight they're sending you to a \"medium\" one with nine {{r1s}}. You don't believe a word of it.",
  choices:[
    { label:"Go in together, all ten of you.", hint:"Willpower",
      check:{ stat:"willpower", dc:16, dcScale:3, dcEra:3, fatal:3, fatalKind:"gate",
        fatalText:"It's from the {{dark4}}. The report said {{dark3}}. They'll correct it in a year or so.",
        fatalCause:"Killed in {{a rift}} that was graded too low." },
      success:{ text:"You close it, and all ten of you walk out. You're getting better at this. So are they.", effects:{ stats:{ vitality:-4, renown:5 }, kill:{ rank:3, size:2 } } },
      failure:{ text:"You close it in the end. It costs more than you want to write in the notebook.", effects:{ stats:{ vitality:-7, renown:2 }, kill:{ rank:3, size:1 } } } },
    { label:"Send the nine home and go in alone.", hint:"Vitality",
      check:{ stat:"vitality", dc:15, dcScale:3, dcEra:3, fatal:3, fatalKind:"gate",
        fatalText:"You wanted to be alone in there, and you are.",
        fatalCause:"Killed alone in {{a rift}}, after sending everyone else home." },
      success:{ text:"Nine people get to go home tonight. You spend three months in bed, and you'd do it again.", effects:{ stats:{ vitality:-6, renown:7, willpower:2 }, kill:{ rank:3, size:1 }, flags:{ add:["carried_them"] } } },
      failure:{ text:"They live. It takes you a year to get back on your feet.", effects:{ stats:{ vitality:-9, renown:4 } } } },
  ]
},
{
  id:"aw_sanction", chapter:"awakened", weight:22, cooldown:40, days:50,
  requires:{ flags:{ all:["shirked"] } },
  title:"You Stopped Answering",
  text:"You've been ignoring your phone for a while. The city has noticed.\n\nNobody comes to arrest you. But your flat, your doctor, the Essence they give you every month: all of that was in exchange for answering. One after the other, they're being cancelled.",
  choices:[
    { label:"Go back, and take every bad call for ten years.", hint:"Vitality",
      check:{ stat:"vitality", dc:13, dcScale:2, dcEra:3, fatal:3, fatalKind:"gate",
        fatalText:"They give you the calls nobody else wants. That was the deal.",
        fatalCause:"Killed paying off a debt to the city." },
      success:{ text:"Ten years of the worst nights on the board. Then your name is clean. You had more friends when you started.", effects:{ stats:{ renown:6, vitality:-4, willpower:2 }, flags:{ remove:["shirked"] }, kill:{ rank:1, size:3 }, years:8 } },
      failure:{ text:"You pay back most of it. They don't let you forget the rest.", effects:{ stats:{ renown:2, vitality:-6 } } } },
    { label:"Leave, and live without their help.", hint:"Cunning. Nobody will come if you're in trouble.",
      check:{ stat:"cunning", dc:14, dcScale:2, dcEra:3, fatal:4, fatalKind:"gate",
        fatalText:"{{A rift}} opens four streets away. Nobody comes, because you told them not to.",
        fatalCause:"Killed by {{a rift}} nobody else came for." },
      success:{ text:"It's a smaller life and a more careful one. All of it belongs to you.", effects:{ stats:{ cunning:4, renown:-4, perception:2 }, flags:{ add:["independent"] } } },
      failure:{ text:"You're alive. You're also hungry most of the time.", effects:{ stats:{ vitality:-5, renown:-3 } } } },
  ]
},

/* ===================================================================
   THE HIGH RANKS NEED TEETH TOO
   Two Archons want the same Bastions, and there are not enough of them. A
   Paragon does not get nine hundred quiet years: they get drafted.
=================================================================== */
{
  id:"st_war", chapter:"transcendent", weight:26, once:true, days:90,
  title:"War Between The {{Houses}}",
  text:"Two of the {{r4s}} are at war. They both want the same {{forts}}, and neither will share.\n\nThe front line runs across {{deadsun}}, where one of the old suns fell dead out of the sky. Its bones are as big as mountains. A hundred thousand {{r1s}} are fighting there, but only {{r3s}} can really change anything, and there are just a few dozen of you. Both sides have sent you a letter.",
  choices:[
    { label:"Pick a side and fight.", hint:"Willpower. You'll be facing other {{r3s}}.",
      check:{ stat:"willpower", dc:5, dcSelf:true, fatal:2, fatalKind:"war",
        fatalText:"You meet another {{r3}} on the ribs of a dead sun. You knew each other a little. Only one of you walks away.",
        fatalCause:"Killed by another {{r3}} at {{deadsun}}, in somebody else's war." },
      success:{ text:"You break through a line that a hundred thousand {{r1s}} couldn't move. People will be able to see where you walked for a thousand years.", effects:{ stats:{ renown:12, vitality:-6 }, kill:{ rank:3, cores:1, size:6 }, flags:{ add:["war_saint"] } } },
      failure:{ text:"You hold your part of the front. It takes you a century to recover, and one part of your {{gift}} never comes back.", effects:{ stats:{ vitality:-9, essence:-4, renown:5 }, years:78 } } },
    { label:"Refuse both sides.", hint:"Cunning",
      check:{ stat:"cunning", dc:5, dcSelf:true, fatal:3, fatalKind:"murdered",
        fatalText:"Each side decides that you must be secretly working for the other one. They come in the same month.",
        fatalCause:"Killed by both sides at once, for refusing to choose one." },
      success:{ text:"You make it clear that attacking you would cost more than ignoring you. It works. You don't have any friends left on either side.", effects:{ stats:{ cunning:6, renown:-8 }, flags:{ add:["neutral"] } } },
      failure:{ text:"They let you stay out of it. They never forget that you did.", effects:{ stats:{ renown:-12, essence:-3 } } } },
  ]
},
{
  id:"sv_chain", chapter:"supreme", weight:26, once:true, days:200,
  title:"{{Disaster}}",
  text:"Vera Maddox drives a school bus. She has driven it into the {{farside}} forty times since Monday, with the seats taken out, because all the {{wells}} are opening at once, one inside the next, and there won't be a {{homeside}} by the summer. People have started to call it the {{disaster}}.\n\nThere are two hundred million of them still to come. Somebody has to stand in the road behind the last bus. And somebody has to finish the place they're going to, which so far has got one wall and a pump.\n\n\"They said to ask you which,\" says Vera Maddox. She hasn't turned the engine off.",
  choices:[
    { label:"Hold the line.", hint:"Willpower. There's nobody stronger to call.",
      check:{ stat:"willpower", dc:6, dcSelf:true, fatal:2, fatalKind:"chain",
        fatalText:"Something comes through that doesn't have a rank. You're the only thing in the world big enough to slow it down, and you do.",
        fatalCause:"Killed holding the line while two hundred million people escaped." },
      success:{ text:"You stand in the road for five months. Every forty minutes there's a horn behind you, and it's the same bus.\n\nOne evening it stops, and she opens the door. \"That's everybody,\" says Vera Maddox. You walk backwards up the steps with your sword still out. There's one seat left in it. It's hers. She'd never had it taken out.", effects:{ stats:{ renown:20, vitality:-8, essence:6 }, kill:{ rank:6, size:2 } } },
      failure:{ text:"You hold it for four months. It needed five.\n\nVera Maddox had gone back for one more load. You find the bus in the spring, on its side, a long way from any road. All its doors are open. You choose to think that that's good.", effects:{ stats:{ vitality:-14, renown:8 } } } },
    { label:"Finish the refuge.", hint:"Cunning",
      check:{ stat:"cunning", dc:6, dcSelf:true, fatal:4, fatalKind:"chain",
        fatalText:"You're far from the front, checking a roof, when the front reaches you.",
        fatalCause:"Killed building a refuge that wasn't finished in time." },
      success:{ text:"You start with the roofs. It takes you three hundred years, and by the end there's a bed in it for every one of them, and a bus garage.\n\nHer bus is still in there. The children are allowed to sit in it on their birthdays, and turn the wheel.", effects:{ stats:{ renown:16, cunning:8 }, flags:{ add:["built_refuge"] } } },
      failure:{ text:"You run out of roof before you run out of people. You have to stand at the gate and say so.\n\nVera Maddox gets as far as the front of the queue. She looks at how many there are behind her. She turns the bus round.", effects:{ stats:{ renown:6, willpower:-2 } } } },
  ]
},

{
  id:"sl_waiting", chapter:"sleeper", weight:30, cooldown:40, days:60,
  title:"Waiting For Winter",
  text:"Being {{a r0}} is strangely boring. You do the dishes. You go to the shop. Sometimes your {{gift}} works, and sometimes nothing happens at all.\n\nThere's a date in December circled on your calendar. How do you use today?",
  choices:[
    { label:"Exercise until you can't stand up.", effects:{ stats:{ vitality:2, willpower:1 } },
      text:"Your body is the one thing that does what you tell it. You go home shaking, and you sleep well for once." },
    { label:"Study maps and stories of the {{farside}}.", effects:{ stats:{ perception:2, cunning:1 } },
      text:"You learn the names of its regions by heart, and how people died in each of them." },
    { label:"Practise your {{gift}} until it answers every time.", effects:{ stats:{ essence:2, willpower:1 } },
      text:"It works nine times out of ten by the end of the week. You try not to think about the tenth." },
  ]
},


/* ===================================================================
   FIRST ORDEAL — THE QUIET WARD
   One creature, and it hunts by sound. The ward keeps everyone asleep, and
   feeds it one patient a week.
=================================================================== */
{
  id:"fnm_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The Quiet Ward",
  text:"A hospital ward with forty beds. Everyone in them is breathing at the same slow speed.\n\nAn orderly is coming down the row with a tray of needles. He is gentle. He checks a name, gives the shot, and moves to the next bed.\n\nBehind the big doors at the end of the ward, something is listening for anyone who is still awake. Your bed is the last one, and he's nearly here.",
  choices:[
    { label:"Take the shot, and fight to stay half awake.", hint:"Willpower",
      check:{ stat:"willpower", dc:9, fatal:2, fatalKind:"nightmare",
        fatalText:"The dose is made for people who want to sleep. You fight it, and your heart gives up first.",
        fatalCause:"Never woke up in the Quiet Ward." },
      success:{ text:"You let your body go heavy and keep one small part of your mind awake. You count the orderly's steps as he leaves. Now you can move, and nobody is watching you.", effects:{ stats:{ vitality:1 }, flags:{ add:["hid"] }, appraisal:1 } },
      failure:{ text:"It drags you under. When you wake up, an hour is gone, and so is the person in the next bed.", effects:{ stats:{ vitality:-1 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnm_2" } },
    { label:"Fake it. Hide the needle and pretend to sleep.", hint:"Cunning. He counts his needles.",
      check:{ stat:"cunning", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"Yours is the only awake mind in the building, and the thing behind the doors has been listening for one.",
        fatalCause:"Found awake in the Quiet Ward." },
      success:{ text:"You bend the needle against your palm and close your eyes. Then you watch him through your lashes. He isn't choosing beds by who is sick. He's following a list.", effects:{ stats:{ willpower:2, perception:1 }, flags:{ add:["walked_toward"] }, appraisal:2 } },
      failure:{ text:"You're sweating and your eyelids keep twitching. He looks at you, and writes something down.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnm_2" } },
  ]
},
{
  id:"fnm_2", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Quiet Ward",
  text:"The woman in the corner bed is in trouble. The drug stopped working on her three days ago, and she is close to screaming.\n\nA nurse changes her sheets and explains it to you in a flat voice. The thing behind the doors comes for noise. So the ward keeps everyone quiet, and each week it takes just one person, the next name on the list.\n\n\"If she screams, it won't bother with the list,\" the nurse says. \"It'll come for all of us.\"",
  choices:[
    { label:"Steal a second dose for her, and stay awake yourself.", hint:"Willpower. Somebody has to be the one awake.",
      check:{ stat:"willpower", dc:11, fatal:2, fatalKind:"nightmare",
        fatalText:"She sleeps. That leaves you as the loudest thing in the room, and you were only breathing.",
        fatalCause:"Stayed awake for someone else in the Quiet Ward." },
      success:{ text:"She falls asleep properly for the first time in days. You lie in the dark with your eyes open and your teeth together, and you don't make a sound until morning.", effects:{ stats:{ willpower:2 }, memory:"ward_needle", flags:{ add:["came_back_for_them"] }, appraisal:3 } },
      failure:{ text:"It isn't strong enough. She goes quiet for an hour, and then she isn't quiet any more.", effects:{ stats:{ vitality:-3, willpower:1 }, flags:{ add:["cracked"] } } },
      effects:{ goto:"fnm_3" } },
    { label:"Go to the doors and find out what is listening.", hint:"Perception",
      check:{ stat:"perception", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"You put your ear to the door. Something on the other side does the same.",
        fatalCause:"Taken at the doors of the Quiet Ward." },
      success:{ text:"There's no corridor behind the doors. There is a long wet tunnel that shivers at every sound, like the skin of a drum.\n\nIt has no eyes. It can't tell a list from a scream. It only knows loud and quiet.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["outsmarted_it"] }, appraisal:2 } },
      failure:{ text:"You get as far as the door handle. It's freezing. Behind you, the woman in the corner starts to moan, and you have to go back.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnm_3" } },
    { label:"Leave her alone. It's not your ward.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["left_them","abandoned"] }, goto:"fnm_3" },
      text:"You go back to bed and pull the blanket over your head. The nurse does the same thing every night." },
  ]
},
{
  id:"fnm_3", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Quiet Ward",
  text:"Now it's clear. The list doesn't protect anybody. The ward is feeding the thing, one patient a week, and the drug only keeps them calm while they wait.\n\nIt hunts by sound, and it is used to one small voice at a time. Forty people screaming at once might be more than it can take.\n\nThe needles are on the tray. So is the bottle that wakes people up.",
  choices:[
    { label:"Wake every patient at the same time.", hint:"Vitality. Run from bed to bed.",
      check:{ stat:"vitality", dc:12, fatal:1, fatalKind:"nightmare",
        fatalText:"You reach the last bed. It reaches you.",
        fatalCause:"Killed waking the Quiet Ward." },
      success:{ text:"Forty people wake up and scream. The doors bulge. Something behind them thrashes, once, and bursts like an eardrum.\n\nThen it is just a room full of people crying and holding on to each other.", effects:{ stats:{ willpower:3, renown:1 }, echo:"ward_listener", flags:{ add:["faced_it"] }, appraisal:5, goto:"fn_resolve" } },
      failure:{ text:"You wake them, and it comes through the doors before the last one is up. The noise kills it. It takes a piece of you first.", effects:{ stats:{ vitality:-4, willpower:1 }, appraisal:3, goto:"fn_resolve" } } },
    { label:"Leave things as they are, and wait for it to end.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["hid"] }, appraisal:0, goto:"fn_resolve" },
      text:"You lie still for four nights. One more name gets crossed off. It isn't yours." },
  ]
},

/* ===================================================================
   FIRST ORDEAL — THE LONG LEASH
   One creature. A village feeds strangers to a chained animal, because it is
   too afraid to find out what happens without the chain.
=================================================================== */
{
  id:"fnk_1", scripted:true, once:true, days:0, fixedTime:true,
  title:"The Long Leash",
  text:"A chain runs from a post in the middle of the village into the woods. It's as thick as your arm, and it is pulled tight.\n\nSomething lives at the other end. The villagers feed it strangers, and they're sorry about it, they really are. But in forty years nothing has ever come out of those woods to hurt them.\n\nYou are a stranger. It's tonight.",
  choices:[
    { label:"Look at the chain up close.", hint:"Perception",
      check:{ stat:"perception", dc:9, fatal:2, fatalKind:"nightmare",
        fatalText:"You're close enough to see the rust when the chain goes slack. You don't step back in time.",
        fatalCause:"Got too close to the post of the Long Leash." },
      success:{ text:"One link near the end is almost rusted through. It has been like that for years. Someone checks on it regularly, and has never told anybody.", effects:{ stats:{ perception:3 }, flags:{ add:["outsmarted_it"] }, appraisal:2 } },
      failure:{ text:"The chain jerks while you're bending over it. You fall on your back, and the villagers move you away.", effects:{ stats:{ vitality:-2 }, flags:{ add:["noticed"] } } },
      effects:{ goto:"fnk_2" } },
    { label:"Ask the villagers why they still feed it.", hint:"Cunning",
      check:{ stat:"cunning", dc:10, fatal:2, fatalKind:"nightmare",
        fatalText:"You ask the wrong man. He decides that you should go to the post now, and not tonight.",
        fatalCause:"Asked too many questions at the Long Leash." },
      success:{ text:"An old woman tells you the truth after her third drink. Nobody has even seen the thing in ten years.\n\n\"We don't dare stop,\" she says. \"What if we've been wrong the whole time?\"", effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["asked"] }, appraisal:1 } },
      failure:{ text:"The whole room goes quiet. Nobody answers. They will all remember that you asked.", effects:{ stats:{ vitality:-1 }, flags:{ add:["asked","noticed"] } } },
      effects:{ goto:"fnk_2" } },
  ]
},
{
  id:"fnk_2", scripted:true, once:true, days:2, fixedTime:true,
  title:"The Long Leash",
  text:"At sunset they walk you to the post. They're polite about it.\n\nA boy of about fourteen falls in beside you. \"I'll go instead,\" he says. \"My family can spare me.\" He has obviously practised that sentence.\n\nNobody tells him no. They're all looking at you.",
  choices:[
    { label:"Send him home and go yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:11, fatal:2, fatalKind:"nightmare",
        fatalText:"You reach the post. It reaches you first.",
        fatalCause:"Took the boy's place at the Long Leash." },
      success:{ text:"It comes out of the trees at full speed and stops a hand's width from your face.\n\nYou can see its neck. The collar has been there so long that the skin has grown over it. It could reach you if it wanted to. It's holding itself back.", effects:{ stats:{ willpower:2, perception:1 }, flags:{ add:["came_back_for_them"] }, appraisal:3 } },
      failure:{ text:"The chain is longer than anyone told you. You get away with a torn shoulder.", effects:{ stats:{ vitality:-3 }, flags:{ add:["cracked"] } } },
      effects:{ goto:"fnk_3" } },
    { label:"Let him go, and watch what happens.", hint:"Perception. You will have to live with it.",
      check:{ stat:"perception", dc:10 },
      success:{ text:"The boy stands at the post with his eyes shut. The creature could take him easily. It doesn't even look at him. It pulls the other way, toward the trees, as hard as it can.\n\nIt has never wanted to eat anyone. It wants to leave.", effects:{ stats:{ perception:3 }, flags:{ add:["left_them","abandoned"] }, appraisal:1 } },
      failure:{ text:"You watch until you can't. All you learn is that you didn't say anything.", effects:{ stats:{ willpower:-2 }, flags:{ add:["left_them","abandoned","cracked"] } } },
      effects:{ goto:"fnk_3" } },
  ]
},
{
  id:"fnk_3", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Long Leash",
  text:"There is no danger in the woods. Maybe there was one, forty years ago.\n\nWhat's left is a starving animal on a chain, and a village too scared to find out what happens without it. The strangers die because it's hungry, and it's hungry because of the chain.\n\nYou know where the weak link is. It's well within the creature's reach.",
  choices:[
    { label:"Break the chain and set it free.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:1, fatalKind:"nightmare",
        fatalText:"The link gives too early. You're standing in the wrong place when it runs.",
        fatalCause:"Killed breaking the chain of the Long Leash." },
      success:{ text:"The link snaps. The creature stands there for a moment, as if it was waiting for a trick. Then it walks into the trees and it doesn't look back.\n\nNothing comes out of the woods that night, or ever.", effects:{ stats:{ vitality:2, willpower:2 }, memory:"leash_link", echo:"leash_beast", flags:{ add:["faced_it"] }, appraisal:5, goto:"fn_resolve" } },
      failure:{ text:"The link breaks, and the end of the chain whips across you. The creature steps over you on its way out. It's almost careful about it.", effects:{ stats:{ vitality:-4 }, appraisal:3, goto:"fn_resolve" } } },
    { label:"Leave the chain alone, and let the village carry on.",
      effects:{ stats:{ cunning:1 }, flags:{ add:["hid"] }, appraisal:0, goto:"fn_resolve" },
      text:"You sit with your back to the post until it's over. The thing in the woods pulls on its chain all night." },
  ]
},


/* ===================================================================
   SECOND ORDEAL — THE COURT OF DEBTS
=================================================================== */
{
  id:"sn3_1", scripted:true, once:true, days:3, fixedTime:true,
  title:"The Court Of Debts",
  text:"You're in a courthouse as big as a town. Clerks with too many hands are filing paper that never stops arriving. Once every hour a bell rings, and somebody in the public seats is taken away.\n\nAt the door they give you a file with your name on it. It says that you owe a debt. The number is so long that it runs off the page. Nobody can tell you what it's for. They say that isn't their department.\n\nEight other {{r1s}} are already here, shouting at clerks. It isn't helping them.",
  choices:[
    { label:"Read your file, all of it.", hint:"Perception",
      check:{ stat:"perception", dc:13, fatal:4, fatalKind:"nightmare",
        fatalText:"You find the important line. They've been waiting six hundred years for somebody to read that far.",
        fatalCause:"Killed for reading the small print in the Court of Debts." },
      success:{ text:"The number isn't an amount of money. It's a drawing, made out of digits, of this building. The debt can never be paid, because the courthouse is built out of it.\n\nSo there must be a first page somewhere, the one it all started from.", effects:{ stats:{ perception:4, cunning:1 }, flags:{ add:["knows_the_ledger"] } } },
      failure:{ text:"You get to page three. A clerk says you're reading too fast, and has you thrown out of the room.", effects:{ stats:{ vitality:-3 } } },
      effects:{ goto:"sn3_2" } },
    { label:"Tear up the file and see what they do.",
      effects:{ stats:{ willpower:2, renown:1 }, flags:{ add:["refused_docket"] }, goto:"sn3_2" },
      text:"The clerk sighs and gives you another one. The number is longer now." },
  ]
},
{
  id:"sn3_2", scripted:true, once:true, days:6, fixedTime:true,
  title:"The Court Of Debts",
  text:"When the bell rings, the bailiffs come. They're from the {{dark3}}, they wear robes sewn out of old files, and they take whatever you have that's worth something. From one man they took his hands. From another, his mother's name.\n\nTwo of the others want to kill a bailiff, to stop the bell. A third one is sitting in a corner, quietly copying old court cases.",
  choices:[
    { label:"Help them kill a bailiff.", hint:"Vitality. One of the {{dark3}} against three of you.",
      check:{ stat:"vitality", dc:15, fatal:4, fatalKind:"nightmare",
        fatalText:"In six hundred years, no bailiff has ever lost. Today isn't the day.",
        fatalCause:"Killed by a bailiff in the Court of Debts." },
      success:{ text:"It goes down and it doesn't get up. For a whole hour, the bell doesn't ring. People in the public seats start to cry.", effects:{ stats:{ vitality:-5, renown:5 }, kill:{ rank:2, size:2 }, echo:"bailiff", flags:{ add:["blooded"] } } },
      failure:{ text:"You get it down. The other two are badly hurt, and an hour later one of them gets a file for the damage.", effects:{ stats:{ vitality:-6, willpower:1 } } },
      effects:{ goto:"sn3_3" } },
    { label:"Help copy the old cases, and look for a pattern.", hint:"Cunning",
      check:{ stat:"cunning", dc:13 },
      success:{ text:"It's the same ruling every time, for six hundred years, word for word, whatever people said. The judge isn't listening to anybody. He's repeating himself. You take the copies with you.", effects:{ stats:{ cunning:4, perception:1 }, flags:{ add:["knows_the_precedent"] } } },
      failure:{ text:"You've copied the wrong shelf. You now know a great deal about a dispute over a drain.", effects:{ stats:{ vitality:-3 } } },
      effects:{ goto:"sn3_3" } },
  ]
},
{
  id:"sn3_3", scripted:true, once:true, days:7, fixedTime:true,
  title:"The Court Of Debts",
  text:"Now you know how the place works. Every payment creates a bigger debt, so nobody ever gets out, and the court goes on for ever. It has one judge. He's been in that chair since the beginning, and he can't remember anything before it.\n\nThe first page of the first debt is under his seat. Destroy that page, or make him stop, and the {{trial}} is over.",
  choices:[
    { label:"Steal the first page and tear it up.", requires:{ flags:{ all:["knows_the_ledger"] } }, hint:"Cunning. You know what you're looking for.",
      check:{ stat:"cunning", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"Your hand is on the page when the judge looks under his chair.",
        fatalCause:"Caught with the first page in the Court of Debts." },
      success:{ text:"You crawl under the bench while he's reading. It's a small page, very old. It says that somebody once borrowed a chair.\n\nYou tear it in half. The walls turn back into paper, and the paper blows away. The bell rings one last time, for nobody.", effects:{ stats:{ cunning:5, renown:8 }, kill:{ rank:2, size:2 }, memory:"struck_the_ledger", flags:{ add:["struck_ledger"] }, goto:"sn_resolve" } },
      failure:{ text:"You tear it, and a clerk starts writing a new one. You have to fight eleven of them for the pen. It's an ugly hour, but the building does come down.", effects:{ stats:{ vitality:-7, willpower:1 }, goto:"sn_resolve" } } },
    { label:"Read him six hundred years of his own rulings.", requires:{ flags:{ all:["knows_the_precedent"] } }, hint:"Willpower. You have the copies.",
      check:{ stat:"willpower", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"You read for as long as a person can. He can listen for longer.",
        fatalCause:"Died of exhaustion in front of the judge in the Court of Debts." },
      success:{ text:"You read them all, one after another. They're all the same. Around the four hundredth, he starts saying the words along with you. Then he stops.\n\n\"What was the question?\" he says. Nobody knows. He takes off his robe and goes home, and the court closes behind him.", effects:{ stats:{ willpower:5, renown:6 }, flags:{ add:["talked_down"] }, goto:"sn_resolve" } },
      failure:{ text:"You read until you lose your voice. He does stop in the end. But you were in front of that bench for three weeks, and the bailiffs came every hour.", effects:{ stats:{ vitality:-6, willpower:2 }, goto:"sn_resolve" } } },
    { label:"Fight your way to the judge's chair.", hint:"Vitality. Every bailiff will try to stop you.",
      check:{ stat:"vitality", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"Six hundred years of bailiffs all arrive at the same time.",
        fatalCause:"Killed ten steps from the judge's chair in the Court of Debts." },
      success:{ text:"It takes most of a day and it gets you every scar you'll ever need. You pull the page out from under him, and the courthouse folds up like a box.", effects:{ stats:{ vitality:-6, renown:6 }, kill:{ rank:2, size:1 }, goto:"sn_resolve" } },
      failure:{ text:"You reach the chair on your knees. Somebody else tears the page. It counts.", effects:{ stats:{ vitality:-8 }, goto:"sn_resolve" } } },
    { label:"Ask the judge if anybody owes him something.", hint:"Perception. In six hundred years, nobody has asked him that.",
      check:{ stat:"perception", dc:4, dcSelf:true, fatal:3, fatalKind:"nightmare",
        fatalText:"He starts to answer. The bailiffs have never heard him say anything that wasn't a number, and it scares them.",
        fatalCause:"Killed by the bailiffs of the Court of Debts, for asking the judge a question." },
      success:{ text:"He puts down his pen. It takes him until evening to remember. In the first year he lent a chair to his cousin, and it never came back.\n\nYou pay him for the chair, out of your own pocket, and he signs for it with a shaking hand. That was the first page. Nothing else in the building was ever a real debt.", effects:{ stats:{ perception:4, renown:6, essence:-1 }, flags:{ add:["struck_ledger"] }, goto:"sn_resolve" } },
      failure:{ text:"He tries to remember, and he can't, and he starts to cry. Without him the court stops working, and it comes down with you inside.", effects:{ stats:{ vitality:-7, perception:1 }, goto:"sn_resolve" } } },
  ]
},

/* ===================================================================
   THIRD ORDEAL — THE SLEEPING COUNTRY
=================================================================== */
{
  id:"tn2_1", scripted:true, once:true, days:5, fixedTime:true,
  title:"The Sleeping Country",
  text:"A whole country is asleep. There are people lying in the streets, dogs under the tables, birds on the branches. Even the rivers hardly move. They've been like this for a thousand years.\n\nOne creature does it, a thing from the {{dark5}} called the Keeper. A thousand years ago there was a war here that was killing everybody. The Keeper put them all to sleep to stop it. It thinks it saved them.\n\nFour others came down the {{well}} with you. One is going from house to house, reading letters. Another is standing perfectly still.",
  choices:[
    { label:"Go into the houses, and find out what happened.", hint:"Perception",
      check:{ stat:"perception", dc:17, fatal:4, fatalKind:"nightmare",
        fatalText:"One of the houses is locked from the outside. You find out why.",
        fatalCause:"Killed in a locked house in the Sleeping Country." },
      success:{ text:"You read letters, diaries, a general's orders. The war was going to end. Both sides had agreed to it, and the signing was three days away. The Keeper never knew.", effects:{ stats:{ perception:5, willpower:1 }, flags:{ add:["knows_the_war"] } } },
      failure:{ text:"You walk into the wrong house. Somebody in there is having a nightmare that gets out. It follows you for three days.", effects:{ stats:{ vitality:-5 } } },
      effects:{ goto:"tn2_2" } },
    { label:"Find the Keeper and ask it why.", hint:"Willpower. Nobody has asked for a long time.",
      check:{ stat:"willpower", dc:16, fatal:4, fatalKind:"nightmare",
        fatalText:"Halfway through its answer you close your eyes, just for a moment.",
        fatalCause:"Fell asleep talking to the Keeper of the Sleeping Country." },
      success:{ text:"It answers kindly, and at length. They were dying, it says, and now they aren't. It tucks a blanket around a child while it talks. It believes every word, and it's listening to you. That could be useful.", effects:{ stats:{ willpower:4, cunning:1 }, flags:{ add:["heard_the_keeper"] } } },
      failure:{ text:"Its voice makes you sleepy. You get out, but you keep nodding off for months.", effects:{ stats:{ vitality:-4, willpower:-1 } } },
      effects:{ goto:"tn2_2" } },
  ]
},
{
  id:"tn2_2", scripted:true, once:true, days:11, fixedTime:true,
  title:"The Sleeping Country",
  text:"To end this {{trial}}, you have to end the sleep, or decide that it should go on without anyone in charge.\n\nIf they wake up, the war might start again. If they don't, they'll lie there for ever, because of something nobody asked them about.\n\nThe Keeper has understood what you're here for. It's standing between you and the capital.",
  choices:[
    { label:"Wake them all up.", hint:"Willpower. The Keeper will try to stop you.",
      check:{ stat:"willpower", dcSelf:true, dc:7, fatal:2, fatalKind:"nightmare",
        fatalText:"The Keeper has had a thousand years to think about what it would do if somebody tried this.",
        fatalCause:"Killed trying to wake the Sleeping Country." },
      success:{ text:"It takes you months. You wake them town by town, and you tell each town the same thing: it's three days until the peace.\n\nNot everybody listens. Enough of them do. The Keeper follows behind you the whole way, telling them to lie down, until nobody does.", effects:{ stats:{ willpower:6, renown:12, vitality:-4 }, kill:{ rank:4, size:2 }, echo:"keeper", flags:{ add:["woke_the_continent"] }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Woke up a third of the Sleeping Country. Then the Keeper put them to sleep with the others, and they're still there." } } } },
    { label:"Convince the Keeper to let them go.", requires:{ flags:{ all:["heard_the_keeper"] } }, hint:"Cunning. It listens to reasons.",
      check:{ stat:"cunning", dcSelf:true, dc:7, fatal:2, fatalKind:"nightmare",
        fatalText:"It thinks about what you said for a very long time. You don't wake up to hear the answer.",
        fatalCause:"Put to sleep by the Keeper while it thought about the question." },
      success:{ text:"\"Did you ask them?\" you say.\n\nIt starts to answer, and stops. It looks at the child it has been tucking in for a thousand years. Then it bends down, very carefully, and wakes her up, and asks.", effects:{ stats:{ cunning:6, willpower:3, renown:10 }, flags:{ add:["convinced_the_keeper"] }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"The Keeper heard them out, politely, and said no. They're still asleep in the Sleeping Country." } } } },
    { label:"Kill the Keeper, and leave the people asleep.", hint:"Vitality",
      check:{ stat:"vitality", dcSelf:true, dc:7, fatal:2, fatalKind:"nightmare",
        fatalText:"It has held a whole country still for a thousand years. It can hold you still too.",
        fatalCause:"Killed by the Keeper of the Sleeping Country." },
      success:{ text:"It's the worst fight of your life. When the Keeper falls, nothing changes. They all go on sleeping.\n\nYou stand there for a while in case someone wakes up. Then the {{trial}} lets you go. You never find out if it was right.", effects:{ stats:{ vitality:-7, renown:8 }, kill:{ rank:4, size:2 }, goto:"tn_resolve" } },
      failure:{ effects:{ death:{ kind:"nightmare", text:"Hurt the Keeper badly. The Keeper had more time to heal." } } } },
  ]
},


/* -------------------------------------------------------------------
   SOLSTICE REGION — THE RUINED BELFRY
------------------------------------------------------------------- */
{
  id:"rb_1", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Ruined Belfry",
  text:"You land on your back in deep snow.\n\nThere are towers all around you, hundreds of them, black stone covered in frost. Each one holds a bell as big as a house. Something is nesting up there among the bells. You can see long pale shapes, asleep for now.\n\nSeven other {{r0s}} are lying in the snow nearby. Nobody dares to speak.",
  choices:[
    { label:"Gather the group and take turns keeping watch.",
      effects:{ stats:{ willpower:1, renown:1 }, flags:{ add:["banded_bells"] }, goto:"rb_2" },
      text:"You use hand signals. Eight people, two on watch, six asleep, back to back in the snow." },
    { label:"Go alone. One person makes less noise than eight.",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["solo_belfry"] }, goto:"rb_2" },
      text:"You step only in the wind's noise, and you're out of sight before they've finished counting heads." },
    { label:"Stay where you are and watch the towers.", hint:"Perception. Do the bells ever ring?",
      check:{ stat:"perception", dc:9, fatal:2, fatalKind:"dream_realm",
        fatalText:"You watch from an open ledge, and something up there has been watching you back.",
        fatalCause:"Spotted from above in the Ruined Belfry." },
      success:{ text:"They do. Every hundred and eleven minutes, one bell in the city rings, always a different one, and all the pale things rush toward that tower. Then for a while there's nobody near you.\n\nYou start counting.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["learned_the_toll"] }, goto:"rb_2" } },
      failure:{ text:"You count for hours in the cold, and then you lose your place. You're not sure any more that there was a pattern.", effects:{ stats:{ willpower:-1 }, goto:"rb_2" } } },
  ]
},
{
  id:"rb_2", scripted:true, once:true, days:6, fixedTime:true,
  title:"The Man In The Bell",
  text:"You climb into a bell to get out of the wind, and there's somebody living in it.\n\nHe's got a beard down to his belt and boots made out of other boots. His name's Percy Attwater. He was {{a r0}} once, for the {{noon}} of forty years ago, and he missed the {{crossing}} by a minute. \"So I thought I'd make myself useful,\" he says. He's been tying cloth round the clappers, one bell at a time, so that they can't ring. He's done two hundred and six.\n\nHe's run out of cloth. He's looking at your coat. He's much too polite to say so.",
  choices:[
    { label:"Give him your coat.", hint:"It's the only one you've got, and there are six more nights.",
      effects:{ stats:{ vitality:-3, tether:2 }, flags:{ add:["rb_coat"] }, goto:"rb_3" },
      text:"He holds it up to the light. \"There's two bells in that,\" says Percy Attwater. \"Three, with the lining.\"\n\nYou don't sleep much after that. You run on the spot. Some way off, in the dark, you can hear somebody very old climbing a ladder and humming." },
    { label:"Tell him that he's coming home with you.", hint:"Willpower. He has had forty years to get used to it.",
      check:{ stat:"willpower", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"You argue for too long, and too loudly, inside a bell.",
        fatalCause:"Killed in the Ruined Belfry, arguing with a man who didn't want to be rescued." },
      success:{ text:"\"Is my mother still in Canal Street?\" he says. You don't know. You say that somebody will be.\n\nHe packs. It takes him ten seconds. He goes first over the ice, because he knows which ropes are his, and he tells you what each bell is called. He gave them all names. One of them's Mother.", effects:{ stats:{ willpower:2, renown:2 }, flags:{ add:["rb_percy"] }, goto:"rb_3" } },
      failure:{ text:"\"That's very kind,\" says Percy Attwater, \"but who'd do the bells?\" He shares his supper with you. You don't ask what it is.\n\nWhen you look back from the next tower, he's waving. He waves until you're out of sight, and it takes you an hour to get out of sight.", effects:{ stats:{ willpower:-1, tether:1 }, goto:"rb_3" } } },
    { label:"Wait until he's asleep, and take his rope.", hint:"Cunning. It's the best rope in the city. He'd be stuck up here.",
      check:{ stat:"cunning", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"He'd tied a bell to the other end of it. Of course he had.",
        fatalCause:"Killed stealing a rope from an old man in the Ruined Belfry." },
      success:{ text:"It's under his pillow. It's very old, and very strong, and it doesn't fray when you cut it. He's smiling in his sleep.\n\nYou get across three towers that you couldn't have crossed without it. On the fourth night you hear him calling, a long way behind you, quite softly, so as not to wake anything.", effects:{ stats:{ cunning:3, perception:1 }, memory:"frost_rope", flags:{ add:["left_them_bells"] }, goto:"rb_3" } },
      failure:{ text:"He opens one eye. \"You could've asked,\" he says.\n\nHe cuts it in two and gives you half. It's the longer half. You carry that out of there as well as the rope.", effects:{ stats:{ willpower:-2, vitality:1 }, goto:"rb_3" } } },
  ]
},
{
  id:"rb_3", scripted:true, once:true, days:9, fixedTime:true,
  title:"The {{crossing}}",
  text:"The {{crossing}} is in a small square at the foot of the tallest tower, with eleven bell towers all around it.\n\nAbout thirty {{r0s}} are hiding at the edges of the square. The pale things have crept down to the lowest bells. They can hear a footstep from there.",
  choices:[
    { label:"Sprint straight across the square.", hint:"Vitality",
      check:{ stat:"vitality", dc:12, fatal:1, fatalKind:"dream_realm",
        fatalText:"You're twenty feet away when the bell above you moves.",
        fatalCause:"Caught crossing the last square of the Ruined Belfry." },
      success:{ text:"Your lungs are burning. Something heavy drops from the eighth tower and hits the ground where you were half a second ago.\n\nYou don't slow down for the {{crossing}}. You jump.", effects:{ stats:{ vitality:-2, renown:3 }, flags:{ add:["went_first_bells"] }, goto:"sl_return" } },
      failure:{ text:"One of them lands on your leg. You crawl the last part, and somebody pulls you through by the collar.", effects:{ stats:{ vitality:-5 }, goto:"sl_return" } } },
    { label:"Let the others go first, and learn from them.", hint:"Cunning",
      check:{ stat:"cunning", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"They take people from the edges of the crowd first. You were at the edge.",
        fatalCause:"Waited at the edge of the square in the Ruined Belfry." },
      success:{ text:"Eleven people go. You watch who gets caught and who doesn't, and it's always the ones who run in step. You cross last, with an uneven little walk, and nothing looks at you.", effects:{ stats:{ cunning:3, perception:1 }, flags:{ add:["left_them_bells"] }, goto:"sl_return" } },
      failure:{ text:"You wait until almost everybody has gone. Now the only noise left in the square is you.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
    { label:"Wait for the next bell, then cross.", requires:{ flags:{ all:["learned_the_toll"] } }, hint:"Perception. You know when it rings.",
      check:{ stat:"perception", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"It rings on time. But it's the bell above your head.",
        fatalCause:"Counted the bells of the Ruined Belfry right, and stood under the wrong one." },
      success:{ text:"A hundred and eleven minutes. Far away a bell rings, and every pale thing in the square flies off toward it. You walk across. You could have stopped to tie your boots.", effects:{ stats:{ perception:3, willpower:1 }, flags:{ add:["knew_the_hour"] }, goto:"sl_return" } },
      failure:{ text:"You're wrong by three minutes. They're coming back as you reach the middle.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
    { label:"Cross all at once, side by side.", requires:{ flags:{ all:["banded_bells"] } }, hint:"Willpower. You have to keep them together.",
      check:{ stat:"willpower", dc:10, fatal:2, fatalKind:"dream_realm",
        fatalText:"Thirty pairs of boots in a stone square. Every bell in the city starts to ring.",
        fatalCause:"Killed in the rush for the Ruined Belfry's {{crossing}}." },
      success:{ text:"Thirty people run, and the things above can't choose. Nineteen of you make it. Everyone who lives will call that a good day.", effects:{ stats:{ renown:4, willpower:2 }, flags:{ add:["crew_bond"] }, goto:"sl_return" } },
      failure:{ text:"Thirty people run. Twelve make it. The square is noisy behind you for a long time.", effects:{ stats:{ vitality:-3, willpower:-1 }, flags:{ add:["cracked"] }, goto:"sl_return" } } },
    { label:"Walk. He'll have done the big one.", requires:{ flags:{ all:["rb_coat"] } }, hint:"Willpower. You gave him your coat. You have to believe that he used it.",
      check:{ stat:"willpower", dc:9, fatal:2, fatalKind:"dream_realm",
        fatalText:"He'd done all of them but one.",
        fatalCause:"Killed in the last square of the Ruined Belfry, without a coat on." },
      success:{ text:"You step on a loose stone and it cracks like a gun. Above you the biggest bell in the city swings. There's no sound at all, just a sort of thud, and a bit of your coat sticking out.\n\nThirty {{r0s}} walk across that square behind you. Nobody even runs. Somebody very old is sitting on the edge of the eighth tower with his boots hanging over, counting you out.", effects:{ stats:{ willpower:3, renown:4 }, flags:{ add:["crew_bond"] }, goto:"sl_return" } },
      failure:{ text:"You walk ten steps, and then you think about how old he is, and you run. They hear that.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
  ]
},

/* -------------------------------------------------------------------
   SOLSTICE REGION — THE HARVEST VAULTS
------------------------------------------------------------------- */
{
  id:"hv_1", scripted:true, once:true, days:1, fixedTime:true,
  title:"The Harvest Vaults",
  text:"You wake up on a cold stone floor in a warehouse that has no end.\n\nShelves run off in every direction. Above them hangs a dark net of chains and hooks. Every now and then a chain rattles, a hook comes down, and it puts a crate the size of a room on a shelf.\n\nSix other {{r0s}} are here with you. They're looking at the hooks, and then at each other.",
  choices:[
    { label:"Stick together, and watch each other's backs.",
      effects:{ stats:{ willpower:1, renown:1 }, flags:{ add:["banded_vault"] }, goto:"hv_2" },
      text:"You walk in a ring, each of you looking a different way. One of you always looks up." },
    { label:"Go on alone. You don't trust them.",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["solo_vault"] }, goto:"hv_2" },
      text:"You take the narrowest aisle, where the big hooks can't turn." },
    { label:"Read the labels on the crates.", hint:"Perception",
      check:{ stat:"perception", dc:9, fatal:2, fatalKind:"dream_realm",
        fatalText:"You bend down to read the lowest one. The shelf is not a shelf.",
        fatalCause:"Taken while reading a label in the Harvest Vaults." },
      success:{ text:"Each label has a date and a weight. Some of the dates are from this week. The weights are all about the same, somewhere between fifty and ninety kilos.\n\nIt takes you a moment. Then you stop reading them out loud.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["read_the_manifest"] }, goto:"hv_2" },  },
      failure:{ text:"The wax labels are so old that they crumble when you touch them. You've lost an hour.", effects:{ stats:{ willpower:-1 }, goto:"hv_2" } } },
  ]
},
{
  id:"hv_2", scripted:true, once:true, days:7, fixedTime:true,
  title:"Your Name And Weight",
  text:"You all wake up with labels on.\n\nSomething tied them on in the night, very neatly, through the second buttonhole. Yours has your name on it, and your weight, and a date. It's Thursday. The knots won't undo and the string won't cut.\n\nDilys Rook is sitting very still with hers in her hand. She's sixteen. She came with a school bag. \"What's today?\" she says. Nobody wants to tell her that it's today. High above, a chain has started to unroll.",
  choices:[
    { label:"Swap labels with her.", hint:"Vitality. The buttonhole tears if you pull. Then it's coming for you.",
      check:{ stat:"vitality", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"The hook reads the label. It's very careful with you. It folds you as if you were a shirt.",
        fatalCause:"Packed in the Harvest Vaults, under somebody else's name." },
      success:{ text:"The hook comes down, reads DILYS ROOK, 52 KG, and picks you up. It stops. It puts you down. It picks you up again. You are not fifty-two kilos.\n\nIt goes away to find somebody who can deal with this. By then you're four aisles off, running, and she's carrying your boots.", effects:{ stats:{ vitality:-1, willpower:2, renown:3 }, flags:{ add:["hv_ines"] }, goto:"hv_3" } },
      failure:{ text:"The buttonhole won't tear. You're both still pulling at it when the hook arrives. You hold on to her as far as the second shelf.\n\nYou land badly. Her school bag lands beside you. There's a sandwich in it, and a ruler with all her friends' names on.", effects:{ stats:{ vitality:-3, willpower:-1 }, flags:{ add:["scattered_vault"] }, goto:"hv_3" } } },
    { label:"Put stones in everybody's pockets.", hint:"Cunning. It has got the weights written down. What does it do when they're wrong?",
      check:{ stat:"cunning", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"It has a second hook for making things the right weight.",
        fatalCause:"Trimmed to size in the Harvest Vaults." },
      success:{ text:"The hook lifts Dilys Rook two inches, and stops. It's thinking. A small arm comes out of it with a rubber stamp.\n\nIt stamps all of you, on the forehead, one after the other. You read it on her, and she reads it on you, and you both get the giggles, which is a terrible thing to have in there. RETURN TO SENDER.", effects:{ stats:{ cunning:3, renown:2 }, flags:{ add:["hv_ines", "hv_returned"] }, goto:"hv_3" } },
      failure:{ text:"It weighs her. It takes out the stones, one at a time, and puts them in a neat pile. Then it takes her.\n\nThe pile's still there when you leave. It has put a label on it.", effects:{ stats:{ cunning:1, willpower:-2 }, flags:{ add:["scattered_vault"] }, goto:"hv_3" } } },
    { label:"Follow the hook when it takes her, and find out how it all works.", hint:"Perception. You could be the one who gets home and tells people.",
      effects:{ stats:{ perception:3, tether:-3 }, memory:"cold_manifest", flags:{ add:["left_them_vault", "greedy", "read_the_manifest"] }, goto:"hv_3" },
      text:"It carries her past nine shelves, and she looks at you the whole way. She doesn't shout. She must think you've got a plan.\n\nWhere it sets her down there's a board on the wall with a list, and it says when every crate gets moved. You take it. It'll get you home. When you turn round there's only a crate, with the wax still warm." },
  ]
},
{
  id:"hv_3", scripted:true, once:true, days:8, fixedTime:true,
  title:"The {{crossing}}",
  text:"The {{crossing}} is on the loading floor, behind thousands of finished crates.\n\nThe hooks never stop here. They come down, let go, and go back up, a few feet away from anyone who tries to cross. They're looking for things that need to be put away.",
  choices:[
    { label:"Walk across normally. Don't act like a package.", hint:"Willpower",
      check:{ stat:"willpower", dc:12, fatal:2, fatalKind:"dream_realm",
        fatalText:"You stop, just for a second, to let a hook go by. Things that don't move get put on a shelf.",
        fatalCause:"Packed away on the loading floor of the Harvest Vaults." },
      success:{ text:"You walk like someone who works here. Hooks go up and down on both sides of you, and not one of them slows down.", effects:{ stats:{ willpower:4, renown:2 }, flags:{ add:["walked_toward"] }, goto:"sl_return" } },
      failure:{ text:"One hook comes too close and you panic. You run the rest of the way with your back torn open.", effects:{ stats:{ vitality:-4, willpower:1 }, flags:{ add:["cracked"] }, goto:"sl_return" } } },
    { label:"Cut a chain so that a crate falls somewhere else.", hint:"Cunning",
      check:{ stat:"cunning", dc:13, fatal:2, fatalKind:"dream_realm",
        fatalText:"It works. But the vault is less interested in the crate than in the person who cut the chain.",
        fatalCause:"Killed for making a mess in the Harvest Vaults." },
      success:{ text:"The crate hits the floor two aisles away and bursts. Every hook in the place swings round to clean up the mess. You walk to the {{crossing}} with nobody watching.", effects:{ stats:{ cunning:4, renown:1 }, flags:{ add:["struck_first"] }, goto:"sl_return" } },
      failure:{ text:"It falls too early. The hooks are already on their way back when you're halfway there.", effects:{ stats:{ vitality:-4, cunning:2 }, goto:"sl_return" } } },
    { label:"Use the list you found, and cross between two deliveries.", requires:{ flags:{ all:["read_the_manifest"] } }, hint:"Perception. You have their timetable.",
      check:{ stat:"perception", dc:11, fatal:2, fatalKind:"dream_realm",
        fatalText:"The list is right about the first hook. It doesn't mention the second one.",
        fatalCause:"Trusted the timetable of the Harvest Vaults." },
      success:{ text:"The list is right. There's a gap of forty seconds between one crate and the next, and you only need thirty.", effects:{ stats:{ perception:3, cunning:1 }, flags:{ add:["knew_the_hour"] }, goto:"sl_return" } },
      failure:{ text:"This gap is shorter than the others. You do the end of it running, with a hook behind you.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
    { label:"Split up, and all run at the same time.", requires:{ flags:{ all:["banded_vault"] } }, hint:"Vitality",
      check:{ stat:"vitality", dc:10, fatal:1, fatalKind:"dream_realm",
        fatalText:"They only needed one hook each.",
        fatalCause:"Killed running across the loading floor of the Harvest Vaults." },
      success:{ text:"Six people run in six directions, and the hooks can't keep up. Four of you reach the other side.", effects:{ stats:{ renown:4, vitality:-1 }, flags:{ add:["crew_bond"] }, goto:"sl_return" } },
      failure:{ text:"Six people run. Two of you reach the other side. You don't look back to see who the others were.", effects:{ stats:{ vitality:-3, willpower:-1 }, flags:{ add:["cracked"] }, goto:"sl_return" } } },
    { label:"Point at your forehead.", requires:{ flags:{ all:["hv_returned"] } }, hint:"Willpower. It says RETURN TO SENDER. Don't laugh.",
      check:{ stat:"willpower", dc:9, fatal:2, fatalKind:"dream_realm",
        fatalText:"It had begun to wear off. You'd been sweating.",
        fatalCause:"Not returned to sender, in the Harvest Vaults." },
      success:{ text:"A hook reads you, and reads Dilys Rook, and goes to fetch another hook. They carry the six of you across the loading floor by your collars, and post you through the {{crossing}}, one at a time.\n\nThe ink takes a month to come off. Dilys Rook never tries to get hers off. She has it done again, properly, on her arm.", effects:{ stats:{ willpower:3, renown:3 }, flags:{ add:["crew_bond"] }, goto:"sl_return" } },
      failure:{ text:"One of you laughs. You'd like to say that it wasn't you.\n\nYou do the last forty yards at a run, with a hook in the back of your coat.", effects:{ stats:{ vitality:-4 }, goto:"sl_return" } } },
  ]
},

/* ===================================================================
   THE THIRD AXIS
   Bloodline, grade and number of Sparks exist as data whether or not the
   world ever mentions them. These are the events where it does. Each is gated
   on `requires`, so two people of the same rank, age and origin are not
   offered the same life.
=================================================================== */
{
  id:"sl_lineage", chapter:"sleeper", weight:24, once:true, days:30, fixedTime:true,
  requires:{ flags:{ none:["no_lineage"] } },
  title:"What You Were Born With",
  text:"You earned your {{gift}}. You nearly died for it.\n\nThere's something else in you that you never had to earn. It came down through your family, parent to child, for longer than anyone can remember, and lately you can feel it moving in your blood.\n\nYour grandparents never talked about it. Do you use it?",
  choices:[
    { label:"Use it. You need every advantage you can get.",
      effects:{ stats:{ willpower:2, renown:1 }, flags:{ add:["leaned_on_it"] } },
      text:"It answers right away, as if it had been waiting for you to ask." },
    { label:"Leave it alone. You'd rather count on yourself.",
      effects:{ stats:{ cunning:2, perception:1 }, flags:{ add:["own_feet"] } },
      text:"You push it back down and go to train. It doesn't argue." },
  ]
},
{
  id:"aw_lineage_named", chapter:"awakened", weight:16, once:true, days:70,
  requires:{ flags:{ all:["clan_lineage"] } },
  title:"Someone Recognises Your Blood",
  text:"You're training in a public hall. A very old woman, {{a r2}}, stops to watch you. Four seconds later she says a name out loud. It's the name of the old sun your {{blood}} comes from.\n\nThe room goes quiet. The old suns are dead, but the {{houses}} still keep count of who carries their blood, and who shouldn't.",
  choices:[
    { label:"Let everyone know. Be proud of it.", hint:"It will bring you friends, and other things.",
      effects:{ stats:{ renown:6, cunning:-1 }, flags:{ add:["claimed_the_blood"] } },
      text:"You tell them yes, it's true. By evening you've had three invitations and one threat." },
    { label:"Ask her what her silence would cost.", hint:"Cunning",
      check:{ stat:"cunning", dc:12, dcScale:2 },
      success:{ text:"\"Nothing,\" she says. \"I wanted to be the one who told you.\" That worries you more than a price would have.", effects:{ stats:{ cunning:3, perception:2 }, flags:{ add:["quiet_blood"] } } },
      failure:{ text:"She names a price. You'll be paying it for eighty years.", effects:{ stats:{ renown:-3, essence:-2 }, flags:{ add:["indebted"] } } } },
    { label:"Shrug it off. \"I didn't earn my blood.\"",
      effects:{ stats:{ willpower:3, renown:-2 }, flags:{ add:["own_feet"] } },
      text:"She laughs for the first time in years, by the sound of it. \"No,\" she says. \"But you'll pay for it.\"" },
  ]
},
{
  id:"aw_echo_bind", chapter:"awakened", weight:14, once:true, days:50,
  requires:{ stats:{ essence:{ min:6 } } },
  title:"Keep It, Or Let It Go",
  text:"The thing you killed at the last {{rift}} is dead. Its shape is still there, hanging in the air like smoke.\n\nYou could bind it. It would become your {{thrall}}: an empty copy with no mind of its own, that follows you, fights for you, and can die in your place. It would be made out of your own Essence, and you won't get that Essence back while you keep it.",
  choices:[
    { label:"Bind it.", hint:"It costs Essence for good.",
      effects:{ echo:"gate_hound", flags:{ add:["bound_a_shade"] } },
      text:"It folds itself up at your feet like a dog. It doesn't breathe. You get used to that." },
    { label:"Let it go, and keep your Essence.",
      effects:{ stats:{ essence:3, willpower:1 }, flags:{ add:["let_it_go"] } },
      text:"The smoke comes apart. You could swear it nodded." },
  ]
},
{
  id:"aw_flaw_aspect", chapter:"awakened", weight:18, once:true, days:60,
  title:"Your {{gift}} Against Your {{price}}",
  text:"There's something like a heron on the roof of the night market, as tall as a crane. It's picking up the lanterns one by one, and looking under them for people. A noodle seller has pulled you in behind his cart.\n\nYou reach for your {{gift}}, and it's there. Then your {{price}} wakes up too, in the same second. {price moment}\n\nThe heron has heard you. It lifts the cart by one handle.",
  choices:[
    { label:"Force your {{gift}} to win.", hint:"It will cost a lot of Essence.",
      effects:{ stats:{ essence:-5, willpower:3, renown:2 }, flags:{ add:["aspect_first"] } },
      text:"You pour in everything you have. The {{price}} goes under, kicking, and the heron comes down across four stalls in a shower of paper and hot soup.\n\nThe noodle seller won't take your money ever again. You can't light a match for a month." },
    { label:"Let your {{price}} win this once, and study it.", hint:"Perception",
      check:{ stat:"perception", dc:12, dcScale:2, dcEra:1 },
      success:{ text:"You let it have you, and you watch how it does it, the way you'd watch somebody's hands during a card trick. There. It's always the same half second first.\n\nThe heron is looking straight at you. In that half second you move. You'll have that half second for the rest of your life.", effects:{ stats:{ perception:4, willpower:2 }, flags:{ add:["flaw_mapped"] } } },
      failure:{ text:"It's bigger than you thought. When you can see again the heron has gone, and so has the noodle seller's cart, and he's sitting on the kerb with one handle in his hand.", effects:{ stats:{ willpower:-2, vitality:-2 } } } },
  ]
},
{
  id:"ms_high_aspect", chapter:"ascended", weight:16, once:true, days:150,
  requires:{ flags:{ all:["high_aspect"] } },
  title:"Too Much Talent",
  text:"Your {{gift}} is of a rank that almost nobody has. You've known that since your First {{trial}}. Now everyone else is finding out.\n\n{{R2s}} with two centuries of experience ask you to show them something, and then they go quiet. Two {{lessers}} have offered to adopt you. A general would like to know, politely, where you'll be when the next war starts.",
  choices:[
    { label:"Show them everything you can do, once.",
      effects:{ stats:{ renown:8, essence:-4 }, flags:{ add:["demonstrated"] } },
      text:"You do it in the desert, with four witnesses. One of them quits the next day." },
    { label:"Pretend you're nothing special.", hint:"Cunning",
      check:{ stat:"cunning", dc:15, dcScale:2, dcEra:2 },
      success:{ text:"For forty years you make sure to be a little disappointing in public. They all lose interest.", effects:{ stats:{ cunning:4, willpower:2 }, flags:{ add:["went_quiet"] }, years:40 } },
      failure:{ text:"They notice what you keep refusing to do, and they work it out from there.", effects:{ stats:{ renown:5, cunning:-1 } } } },
  ]
},
{
  id:"ms_divine_drain", chapter:"ascended", weight:22, cooldown:20, days:80,
  requires:{ flags:{ all:["divine_aspect"] } },
  title:"Always Hungry",
  text:"Your {{gift}} is the strongest kind there is, and it's eating you. It burns Essence all day long, even when you're asleep. Your {{core}} is bigger than anyone's and it's never full.\n\nThe only thing that helps is killing something stronger than you are. You haven't slept properly for a month.",
  choices:[
    { label:"Go and hunt something above your rank.", hint:"Vitality",
      check:{ stat:"vitality", dc:15, dcScale:3, dcEra:2, fatal:3, fatalKind:"gate",
        fatalText:"You went because you were starving. You weren't ready, and it could tell.",
        fatalCause:"Killed hunting something too strong, to feed their own {{gift}}." },
      success:{ text:"It was two ranks above you, and it's dead. For about ten years you feel almost normal.", effects:{ stats:{ vitality:-5, renown:4 }, kill:{ rank:4, size:2 } } },
      failure:{ text:"You kill it. You need most of a year to recover, and by then you're hungry again.", effects:{ stats:{ vitality:-8 }, kill:{ rank:4, size:1 } } } },
    { label:"Live with the hunger, and save your strength.",
      effects:{ stats:{ essence:2, willpower:3, renown:-3 }, flags:{ add:["lived_thin"] } },
      text:"You move slowly, you sit down a lot, and you never use your {{gift}} to show off. People think you're calm." },
  ]
},
{
  id:"ms_second_core", chapter:"ascended", weight:20, once:true, days:120,
  requires:{ soulClass:{ min:1 } },
  title:"A Second {{core}}",
  text:"It took eleven days, and you were awake for most of them. When it was over, there were two {{cores}} in you instead of one.\n\nMonsters can have several. That's how you tell the big ones from the small ones. People can't. Nobody has ever seen it happen, and there were two doctors in the room, taking notes.",
  choices:[
    { label:"Let them publish it. People should know it's possible.",
      effects:{ stats:{ renown:7, essence:2 }, flags:{ add:["on_the_record"] } },
      text:"Within a month you're in every medical journal on the planet. Within two, there are strangers outside your house." },
    { label:"Make sure nobody ever reads those notes.", hint:"Cunning",
      check:{ stat:"cunning", dc:16, dcScale:2, dcEra:2 },
      success:{ text:"Both sets of notes get lost. One of the doctors loses his himself, and asks you for nothing. As far as anyone knows, you're just very strong.", effects:{ stats:{ cunning:4, willpower:2 }, flags:{ add:["went_quiet"] } } },
      failure:{ text:"One copy gets out. The story gets bigger each time somebody tells it.", effects:{ stats:{ renown:6, cunning:-2 } } } },
  ]
},
{
  id:"st_lineage_end", chapter:"transcendent", weight:18, once:true, days:300,
  requires:{ flags:{ all:["divine_lineage"], none:["weaver"] } },
  title:"The End Of The Line",
  text:"You've lived long enough to see a family end.\n\nThe last of your cousins is dying in a small hospital in the provinces. She's eighty-one. She left the family before you were born. But the same {{blood}} is in her, so thin by now that she's never noticed.\n\nWhen she's gone there will only be you.",
  choices:[
    { label:"Go and sit with her.",
      effects:{ stats:{ willpower:4, tether:1 }, memory:"clan_signet", flags:{ add:["sat_with_her"] } },
      text:"She thinks you're one of the nurses' children. You don't correct her. You stay for eleven days, and you hold the cup when she wants to drink." },
    { label:"Stay away. She doesn't know you.",
      effects:{ stats:{ cunning:2, tether:-1 }, flags:{ add:["let_go"] } },
      text:"You send flowers without a name on them. They arrive a day late." },
  ]
},

{
  id:"st_gate", chapter:"transcendent", weight:30, cooldown:18, days:80,
  title:"They Only Call You For These",
  text:"You're {{a r3}}, so they never call you for small things. When your radio rings, the best people they had have already tried.\n\nIt's ringing now, and the voice on the other end is speaking very calmly.",
  variants:[
    "{{A rift}} has opened in the sea near a fortress city. Three {{r2s}} have gone in. None of them came out.\n\nThe next name on the list is yours. There are no names after it.",
    "Something came out of {{a rift}} in the mountains six days ago, and it's been walking towards a city ever since. Nothing has slowed it down.\n\nIt will be there in two days. You can be there in one.",
  ],
  choices:[
    { label:"Go and close it yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:18, dcScale:3, fatal:4, fatalKind:"gate",
        fatalText:"It's from the {{dark5}}. The report didn't say so, because the person who went to write the report never came back.",
        fatalCause:"Killed closing {{a rift}} that nobody had been able to measure." },
      success:{ text:"It's closed. On the way home you stop at a café, and nobody there knows how the week could have ended.", effects:{ stats:{ vitality:-5, renown:6 }, kill:{ rank:4, size:2 } } },
      failure:{ text:"It's closed. It costs you a century to recover, and nobody lives in that province any more.", effects:{ stats:{ vitality:-9, renown:2 }, kill:{ rank:4, size:1 }, years:80 } } },
    { label:"Send in {{r2s}}, and direct them from outside.", hint:"Cunning",
      check:{ stat:"cunning", dc:17, dcScale:3, fatal:5, fatalKind:"gate",
        fatalText:"It doesn't go for the {{r2s}}. It goes for the person giving the orders.",
        fatalCause:"Killed outside {{a rift}}, giving orders." },
      success:{ text:"Eleven go in and nine come out. Those are good numbers, and you go and see the two families yourself.", effects:{ stats:{ vitality:-3, renown:4 }, kill:{ rank:3, size:2 }, flags:{ add:["carried_them"] } } },
      failure:{ text:"Four of the eleven come out. You go in after that, alone and furious, and finish it.", effects:{ stats:{ vitality:-6, renown:-2 }, kill:{ rank:4, size:1 } } } },
  ]
},
{
  id:"sv_gate", chapter:"supreme", weight:30, cooldown:14, days:200,
  title:"Nobody Else To Call",
  text:"When {{a rift}} could end a whole continent, they call {{a r4}}. There are only four of you, and the other three have sent their apologies.\n\nYou can see this one from orbit.",
  choices:[
    { label:"Go in yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:22, dcScale:4, fatal:4, fatalKind:"gate",
        fatalText:"It has no rank. Nobody has ever had to name one that high.",
        fatalCause:"Killed by something too strong to have a rank." },
      success:{ text:"You hold it, and then you close it. A whole continent wakes up the next day and complains about the weather.", effects:{ stats:{ vitality:-8, renown:12, essence:4 }, kill:{ rank:5, size:2 } } },
      failure:{ text:"You close it. A province dies while you're doing it. For four hundred years people keep telling you that it was the right choice.", effects:{ stats:{ vitality:-14, renown:4 }, kill:{ rank:5, size:1 } } } },
    { label:"Get everyone out, and abandon the land.", hint:"Perception",
      check:{ stat:"perception", dc:20, dcScale:4, fatal:5, fatalKind:"gate",
        fatalText:"You wait until the last bus has crossed the line. That was a promise. Then it catches up with you.",
        fatalCause:"Killed behind the last bus out of a dying province." },
      success:{ text:"You move forty million people in eleven years. Behind them the land is dead, and it'll still be dead in a thousand years. But they aren't.", effects:{ years:11, stats:{ renown:8, willpower:5, vitality:-4 }, flags:{ add:["carried_them"] } } },
      failure:{ text:"You save most of them. Somebody gives you the exact number. You didn't ask for it.", effects:{ stats:{ vitality:-9, renown:-4 } } } },
  ]
},
{
  id:"sc_gate", chapter:"sacred", weight:28, cooldown:20, days:600,
  title:"Still Answering The Phone",
  text:"You're a kind of sun now. You'd think that would be the end of getting called out at night.\n\nIt isn't. {{A rift}} has opened, and people are scared, and you're the strongest thing they know how to pray to.",
  choices:[
    { label:"Go and close it yourself.", hint:"Willpower",
      check:{ stat:"willpower", dc:26, dcScale:4, fatal:4, fatalKind:"gate",
        fatalText:"The thing inside is much older than you. It used to be a sun, too.",
        fatalCause:"Killed in {{a rift}} by something that had been a sun for much longer." },
      success:{ text:"It takes you an afternoon. {{A r3}} would have needed a century, and wouldn't have survived it.", effects:{ stats:{ vitality:-6, renown:16, essence:6 }, kill:{ rank:6, size:2 } } },
      failure:{ text:"You close it. It takes something from you that you don't have a word for, and neither would anyone else.", effects:{ stats:{ vitality:-12, renown:6 }, kill:{ rank:6, size:1 } } } },
    { label:"Send someone weaker, and accept what it will cost them.",
      effects:{ stats:{ renown:-6, willpower:2, tether:-1 }, flags:{ add:["shirked"] } },
      text:"Her name is Marit Oake. She closes it. She never walks again, and she writes you a letter to say she'd do the same thing tomorrow." },
  ]
},

];
