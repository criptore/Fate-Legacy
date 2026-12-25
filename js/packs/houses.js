/* =============================================================
   HOUSES AND HEIRS
   A Master or a Saint can found a house: a family, by blood or by
   choosing, with one thing it is good at. It has a strength, it can
   be ruined, and if it outlives you, your next life can be born
   into it, with the Memory you left in its vault.

   State:  s.house = { name, virtue, strength, heir, vault, founded, fallen }
           s.bornTo = the same, for someone born into one
   Effect: house:{ found:"blade"|"book"|"table", strength:+n, heir:i, vault:true, take:true }
   Text:   {house} {heir}
   The new Origin ("heir") is rebuilt from the Hall of Past Lives each
   time the page loads or a life ends. See docs/content/houses.md.
   ============================================================= */
(() => {
  const VIRTUE = {
    blade: { stat: "vitality", says: "Its children learn to stand before they learn to walk.", stats: { vitality: 2, willpower: 1, renown: 2 } },
    book:  { stat: "cunning",  says: "Its children can read a contract at six.", stats: { cunning: 2, perception: 2, renown: 2 } },
    table: { stat: "willpower", says: "Nobody has ever been turned away from its table.", stats: { willpower: 2, tether: 1, vitality: 1, renown: 1 } },
  };
  const HEIRS = ["Ottoline", "Caspar", "Bryony"];
  const standing = s => s?.house && !s.house.fallen;
  const surname = s => (s.name ?? "").trim().split(" ").pop() || "Morrow";

  Hooks.on("effects", (s, fx, deltas) => {
    const h = fx.house;
    if (!h) return;
    if (h.found) {
      s.house = { name: surname(s), virtue: h.found, strength: 2, heir: null, vault: null, founded: Engine.years(s) };
      (s.chronicle ??= []).push({ y: Engine.years(s), t: `Founded House ${s.house.name}.` });
    }
    if (h.take && s.bornTo) s.house = { ...s.bornTo, strength: 3 + (h.take === "well" ? 1 : 0), vault: null, fallen: false, founded: Engine.years(s) };
    if (!standing(s)) return;
    if (h.heir != null) s.house.heir = typeof h.heir === "string" ? h.heir : HEIRS[h.heir];
    if (h.vault) {
      const id = best(s);
      if (id) {
        s.house.vault = id;
        s.memories = s.memories.filter(m => m !== id);
        for (const [k, v] of Object.entries(MEMORIES[id].stats ?? {})) {
          s.stats[k] = Engine.clampStat(k, s.stats[k] - v, s);
          deltas.push({ id: k, d: -v });
        }
      }
    }
    if (h.strength) {
      s.house.strength = Math.max(0, Math.min(6, s.house.strength + h.strength));
      if (!s.house.strength) {
        s.house.fallen = true;
        (s.chronicle ??= []).push({ y: Engine.years(s), t: `House ${s.house.name} fell.` });
      }
    }
  });
  const RANK = Object.fromEntries(RANKS.map((r, i) => [r.name, i]));
  const best = s => [...s.memories].sort((a, b) => (RANK[MEMORIES[b].rank] ?? 0) - (RANK[MEMORIES[a].rank] ?? 0))[0];

  Hooks.on("text", (str, s) => {
    const h = s?.house ?? s?.bornTo;
    return str && s ? str.replace(/\{house\}/g, h?.name ?? surname(s)).replace(/\{heir\}/g, h?.heir ?? "your heir") : str;
  });
  /* What the children of the house are told about whoever founded it: true
     things, out of the record of that life. */
  const LEFT_BY = {
    age: "They died in their own bed, which is the part nobody believes",
    laid_down: "One day they put everything down, had breakfast, and moved to the coast",
    nightmare: "They went into a Nightmare and did not come out, and the lamp by the door is still lit every night",
    gate: "They were killed at a Gate, and the house has never bought a plain door since",
  };
  Hooks.on("text", (str, s) => {
    const f = s?.bornTo?.founder;
    if (!str || !/\{founder/.test(str)) return str;
    const first = (f?.name ?? "the founder").split(" ")[0], rank = RANKS[f?.rank ?? 1].common;
    return str.replace(/\{founder\}/g, f?.name ?? "The founder").replace(/\{founderFirst\}/g, first)
      .replace(/\{founderFacts\}/g, `${f?.byname ? `People called them ${f.byname}. ` : ""}They got as far as ${rank}, and they were ${f?.age ?? "very"} years old at the end. ${LEFT_BY[f?.kind] ?? "Nobody at the table will tell you how it ended until you are older"}.`)
      .replace(/\{founderRule\}/g, RULE[s.bornTo.virtue]);
  });
  Hooks.on("text", (str, s) => {
    const h = s?.bornTo;
    if (!str || !h) return str;
    return str.replace(/\{headsSince\}/g, h.last ? `The smaller picture beside it is ${h.last}, who had the chair after that. ` : "")
      .replace(/\{heirBefore\}/g, h.before ?? "Perpetua")
      .replace(/\{shelfWas\}/g, h.vault && MEMORIES[h.vault] ? `${MEMORIES[h.vault].name} was on it when you were born, and you have carried it ever since`
        : "It was empty when you were born, and there has been a lot of talk about that");
  });
  const RULE = {
    blade: "Nobody eats until everybody can stand up again.",
    book: "If you do not know, say so, and then go and find out.",
    table: "One more chair than people. Always.",
  };
  Hooks.on("checkMods", (s, c) => standing(s) && c.check.stat === VIRTUE[s.house.virtue].stat ? { label: `House ${s.house.name}`, say: `House ${s.house.name} taught you this`, value: 1 } : null);
  Hooks.on("cardNote", (s, c) => {
    const h = c.effects?.house;
    if (h?.found) return `+1 on every ${Engine.statDef(VIRTUE[h.found].stat).name} roll while the house stands`;
    if (h?.vault) return best(s) ? `Gives up ${MEMORIES[best(s)].name}. Your next life can inherit it` : null;
    return null;
  });
  Hooks.on("hideChoice", (s, c) => !!c.effects?.house?.vault && !best(s));

  const line = h => h.fallen ? `House ${h.name}. Fallen.`
    : `House ${h.name}${h.heir ? `, ${h.heir} after you` : ""} · ${["", "hanging on", "standing", "respected", "strong", "feared", "one of the great ones"][h.strength]}`;
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  Hooks.on("sheet", s => s.house ? `<div class="sheet-section">Your house</div><div class="sheet-line"><span>${esc(s.house.name)}</span><span>${esc(line(s.house))}${s.house.vault ? `. In the vault: ${esc(MEMORIES[s.house.vault].name)}` : ""}</span></div>` : null);
  Hooks.on("endTiles", s => !s.house ? null : [["Your house", s.house.fallen ? line(s.house)
    : `${line(s.house)}. It goes on without you. You can be born into it.`, "wide"]]);

  /* ---------- being born into one ---------- */
  function register() {
    const e = globalThis.LegacyHall?.read().find(x => x.house);
    const i = ORIGINS.findIndex(o => o.id === "heir");
    if (!e) { if (i >= 0) ORIGINS.splice(i, 1); return; }
    const h = e.house, v = VIRTUE[h.virtue];
    const o = { id: "heir", name: `House ${h.name}`,
      desc: `The house ${h.founder?.name ?? e.name ?? "somebody you were"} founded. ${v.says}${h.vault && MEMORIES[h.vault] ? ` ${MEMORIES[h.vault].name} is waiting for you in the vault.` : ""}`,
      stats: v.stats, flags: ["heir"], deviation: 0, house: h,
      /* The founder stays the founder, however many heads the house has had. */
      founder: h.founder ?? { name: e.name ?? null, byname: e.byname ?? null, rank: e.rank, age: e.age, kind: e.kind },
      last: h.founder ? e.name ?? null : null };
    if (i >= 0) ORIGINS[i] = o; else ORIGINS.push(o);
  }
  Hooks.on("death", register);   // legacy.js, loaded earlier, has written the entry
  Hooks.on("originPicked", o => { if (o.house) globalThis.Beginnings?.takeSurname(o.house.name); });
  Hooks.on("newRun", s => {
    const o = s.origin === "heir" && ORIGINS.find(x => x.id === "heir");
    if (!o) return;
    s.bornTo = { ...o.house, founder: o.founder, last: o.last, gen: (o.house.gen ?? 0) + 1, before: o.house.heir ?? null, heir: null };
    s.pending = "he_first";
    if (o.house.vault && MEMORIES[o.house.vault]) Engine.applyEffects(s, { memory: o.house.vault });
  });
  globalThis.Houses = { register, entry: s => standing(s) ? { ...s.house } : null };

  const MID = { chapter: ["ascended", "transcendent", "supreme"] };
  const beat = e => ({ scripted: true, ambient: true, once: true, days: 60, ...e, requires: { ...MID, house: true, ...e.requires } });

  Pack.add({ id: "houses",
    achievements: {
      took_the_seat: { name: "The Second Of The Name", desc: "Was born into a house you had founded, and took its seat." },
      house_held: { name: "It Held", desc: "Kept your house standing against people who had been doing this for centuries." },
    },
    events: [
{
  id: "ho_found", once: true, weight: 15, days: 60,
  requires: { chapter: ["ascended", "transcendent"], stats: { renown: { min: 24 } }, house: false, flags: { none: ["heir"] } },
  title: "A Name Over A Door",
  text: "The building is for sale because its last owners have died out. There are eleven rooms, a well, and a stone over the door where a name has been chiselled off.\n\nThe agent, Mr. Dunstan Frith, has a feeling about you. \"People of your sort live a long time,\" he says, \"and then all at once they don't. It is a pity to have nowhere to put it all.\"\n\nHe runs his thumb along the blank stone. It is about the right length for {house}.",
  choices: [
    { label: "House {house} will be known for its blades.", effects: { house: { found: "blade" }, stats: { renown: 3 }, later: [{ id: "ho_heir", in: 3 }, { id: "ho_letter", in: 6 }] },
      text: "You put the training yard where the rose garden was. By the end of the year there are nine children in it, of whom two are related to you, and all nine can fall over properly." },
    { label: "House {house} will be known for what it knows.", effects: { house: { found: "book" }, stats: { cunning: 1, renown: 2 }, later: [{ id: "ho_heir", in: 3 }, { id: "ho_letter", in: 6 }] },
      text: "The books take up four rooms, and then six. You sleep in the seventh. People begin to write to the house instead of to you, and somebody in it always knows the answer." },
    { label: "House {house} will be known for its table.", effects: { house: { found: "table" }, stats: { tether: 2 }, later: [{ id: "ho_heir", in: 3 }, { id: "ho_letter", in: 6 }] },
      text: "You knock through three walls to fit it. It seats forty. On the first night there are six of you, down at one end, passing things and shouting, and it is already a house." },
    { label: "Leave the stone blank.", effects: { stats: { willpower: 2 } },
      text: "Mr. Dunstan Frith nods as if you had bought it. You walk past the place sometimes. Somebody has put a pot of rosemary on the step." },
  ],
},
beat({
  id: "ho_heir",
  title: "Who Comes After",
  text: "It has to be somebody. You put it off, and the house waits politely, and one evening there are three of them standing in your study, because they have decided it among themselves.\n\nOttoline, sixteen, who has never lost a fight and has never been thanked for it. Caspar, who is nineteen and does the accounts and has not mentioned what he found in them. Bryony, thirteen, who was left on the step in a coal box, and who asks the best questions.",
  choices: [
    { label: "Ottoline.", effects: { house: { heir: 0, strength: 1 }, stats: { vitality: 1 } },
      text: "She does not smile. She goes out to the yard and you hear her tell the little ones to go to bed, and nobody argues. She has been waiting for somebody to need it done." },
    { label: "Caspar, and ask him what he found.", effects: { house: { heir: 1, strength: 1 }, stats: { cunning: 2 } },
      text: "\"Mr. Frith has been selling us the same well for nine years,\" says Caspar. He has a plan for it. It is not a kind plan. You sign the paper that makes him your heir with the pen he hands you." },
    { label: "Bryony.", effects: { house: { heir: 2 }, stats: { tether: 2, perception: 1 } },
      text: "\"Why me?\" she asks, at once. You tell her. She thinks it over and corrects one of your reasons. The other two carry her round the table on their shoulders, and it takes you some time to notice that you are crying." },
  ],
}),
beat({
  id: "ho_letter",
  title: "On Heavy Paper",
  text: "One of the great clans has written to House {house}. The letter is four lines long, on paper so heavy that it stands up by itself.\n\nThey have found a claim on the building, from before the name was taken off the stone. They would hate for it to go to law. They propose an adoption: your house into theirs, the name kept, as a courtesy, on the smaller door.",
  choices: [
    { label: "Meet them at the door with everyone in the house behind me.", hint: "Willpower. They have done this to forty houses.",
      check: { stat: "willpower", dc: 18, dcScale: 2 },
      success: { text: "Thirty-one people, a dog, and {heir} on the roof with a bucket. Their advocate reads out the claim to all of you. He gets as far as the word courtesy. The claim is mislaid that same week.", effects: { stats: { renown: 6 }, house: { strength: 2 }, flags: { add: ["house_held"] }, later: { id: "ho_vault", in: 3 } } },
      failure: { text: "They are very sorry about it. They take the east wing, the well, and the four who were frightened. You are left with seven rooms and a name with a crack in it.", effects: { stats: { renown: -4 }, house: { strength: -2 }, later: { id: "ho_vault", in: 3 } } } },
    { label: "Find the clerk who wrote the claim.", hint: "Cunning. Nobody ever asks the clerk.",
      check: { stat: "cunning", dc: 15, dcScale: 2 },
      success: { text: "Her name is Agnes Tull and she has written forty of these. She has kept copies. She would like a room with a window. House {house} has eleven, and by spring it also has forty very grateful friends.", effects: { stats: { cunning: 2, renown: 4 }, house: { strength: 2 }, flags: { add: ["house_held"] }, later: { id: "ho_vault", in: 3 } } },
      failure: { text: "You find the clerk, and the clerk is loyal. The next letter is shorter. You keep the house, in the end, and pay for it a second time.", effects: { stats: { essence: -4 }, house: { strength: -2 }, later: { id: "ho_vault", in: 3 } } } },
    { label: "Accept the smaller door.", effects: { stats: { renown: 6, willpower: -2 }, house: { strength: -2 } },
      text: "They really do keep the name. It is in very small letters. {heir} reads them out loud, once, and then goes upstairs, and does not come down for dinner that day or the next." },
  ],
}),
beat({
  id: "ho_vault", requires: { flags: { none: ["heir"] } },
  title: "What To Leave",
  text: "There is a room under the well with one shelf in it. You had it dug yourself, and you have never told {heir} what it is for. Tonight you do.\n\nA Memory goes when its owner dies. Everybody knows that. But House {house} has been reading, and there is a way: you let go of it first, while you are alive, and you put it down in a place that carries your name. It has to be something you will miss.",
  choices: [
    { label: "Leave the best thing I own.", effects: { house: { vault: true, strength: 1 }, stats: { willpower: 2 } },
      text: "Your hand keeps closing on nothing for weeks. The shelf is not empty any more. {heir} asks who it is for, and you say that you do not know them yet." },
    { label: "Leave a letter instead.", effects: { house: { strength: 1 }, stats: { tether: 2 } },
      text: "It takes you three nights and comes to eleven lines. You put it on the shelf in a jar. You hope that whoever it is can laugh at the fourth line." },
    { label: "Leave the shelf empty, and the door open.", effects: { stats: { cunning: 1, perception: 1 } },
      text: "\"Things get stolen,\" you tell {heir}, \"but nobody steals a shelf.\" The children use it as a den. You decide that this was what it was for." },
  ],
}),
{
  id: "he_first", scripted: true, ambient: true, once: true, days: 0, fixedTime: true,
  title: "The House You Were Born In",
  text: "On your sixth birthday they stand you on a chair in front of the big painting and tell you who it is.\n\nIt is {founder}, who founded House {house}. {founderFacts}\n\nUnder the frame there is one line, cut into the wood, because {founderFirst} did not trust paper. \"{founderRule}\"\n\n{headsSince}You are allowed one question. Every child of the house gets one, and it is written down in a book, with the date.",
  choices: [
    { label: "\"Were they frightened?\"", effects: { stats: { willpower: 1 } },
      text: "The hall goes quiet. \"All the time,\" says your great-aunt Perpetua, who is far too young to know. She writes it down. Later you look in the book, and somebody asked the same thing forty years ago, and got the same answer." },
    { label: "\"What are they looking at?\"", effects: { stats: { perception: 1 } },
      text: "Everybody turns round to see. Nobody has an answer. They have walked past it every day of their lives. It goes into the book as the first new question in eleven years, and you get the corner piece of the cake." },
    { label: "\"Do I have to be like that?\"", effects: { stats: { cunning: 1 } },
      text: "\"No,\" says somebody at the back, too quickly, and somebody else laughs. Perpetua lifts you down off the chair. \"But you will have to put up with being told that you are,\" she says." },
  ],
},
{
  id: "he_portrait", chapter: "awakened", once: true, weight: 40, days: 10,
  requires: { flags: { all: ["heir"] }, house: false },
  title: "The Portrait On The Stairs",
  text: "You grew up under it. The founder of House {house}, in oils, one hand on the back of a chair, looking at something just behind you.\n\nToday you came home Awakened. The whole house has found a reason to be in the hall. Your great-aunt Perpetua, who runs everything, is holding a key and pretending that she is not.\n\n\"There is a seat,\" she says. \"It has been empty for some time. We dust it.\"",
  choices: [
    { label: "Take the seat.", effects: { house: { take: true }, stats: { renown: 4 }, flags: { add: ["took_the_seat"] }, later: [{ id: "he_heirs", in: 9 }, { id: "ho_letter", in: 14 }, { id: "he_shelf", in: 19 }] },
      text: "It is too big for you. Everybody sees that and nobody says it. From the seat, you find, you can see what the portrait has been looking at all this time. It is the front door." },
    { label: "Ask Aunt Perpetua to go on as she is.", effects: { stats: { tether: 2, cunning: 2 } },
      text: "\"Oh, thank goodness,\" says Perpetua, and puts the key back in her cardigan. She teaches you to play cards, properly, for money, and you learn more about the house in a month of it than in all your life before." },
    { label: "Leave the house, and keep only the name.", effects: { stats: { willpower: 3, tether: -1 } },
      text: "They pack you eleven sandwiches. Nobody asks you to stay, which is what tells you that they had hoped. You look back from the road. The portrait is not looking at you. It never was." },
  ],
},
{
  id: "he_table", once: true, weight: 40, days: 30,
  requires: { chapter: ["ascended", "transcendent"], flags: { all: ["heir"] }, house: false },
  title: "The Head Of The Table",
  text: "Great-aunt Perpetua has sent for you. She is in bed in the daytime, which nobody in House {house} has ever seen, with the accounts open on her knees.\n\n\"I am going to be dead by the weekend,\" she says, \"and I will not leave it to a committee.\" She gives you the key. It is warm.\n\n\"Whoever sits there gets rid of one rule,\" she says. \"That is the tradition. {founderFirst} only ever made the one. The rest of us have been adding to it since.\" She turns a page. There are four hundred and six.",
  choices: [
    { label: "Get rid of the first one. The founder's.", effects: { house: { take: true }, stats: { willpower: 3, renown: 2 }, flags: { add: ["took_the_seat"] }, later: [{ id: "he_heirs", in: 3 }, { id: "ho_letter", in: 6 }, { id: "he_shelf", in: 9 }] },
      text: "You cut it out of the frame yourself. The wood behind it is paler. For a year nobody knows how to behave at meals. In the second year a small girl does something that {founderFirst}'s rule would have stopped, and it is the best thing to happen in that hall in a century." },
    { label: "Get rid of the one about strangers at the door.", effects: { house: { take: "well" }, stats: { tether: 3 }, flags: { add: ["took_the_seat"] }, later: [{ id: "he_heirs", in: 3 }, { id: "ho_letter", in: 6 }, { id: "he_shelf", in: 9 }] },
      text: "The first stranger comes that same evening, about a gas leak. The second stays for thirty years. Perpetua lives until the Sunday, to see who it would be, and says that he has a thief's hands and ought to do the accounts. She is right about both." },
    { label: "Get rid of all of them except the first.", effects: { house: { take: true }, stats: { cunning: 2, perception: 2 }, flags: { add: ["took_the_seat"] }, later: [{ id: "he_heirs", in: 3 }, { id: "ho_letter", in: 6 }, { id: "he_shelf", in: 9 }] },
      text: "It makes a very good fire. The older cousins stand round it with the faces that people have at a hospital. In the morning somebody has written a new rule on the kitchen wall, in pencil, quite low down. It is about the biscuits." },
    { label: "Give her back the key.", effects: { stats: { willpower: 3, tether: 1 } },
      text: "Perpetua looks at you for some time. \"Good,\" she says. \"That is how you find out who means it.\" She puts the key under her pillow, and lives for another six years, out of interest." },
  ],
},
beat({
  id: "he_heirs", requires: { flags: { all: ["heir"] } },
  title: "Three On The Stairs",
  text: "They are sitting on the stairs, under {founder}, and they have drawn lots for who has to talk. {heirBefore} sat on the same step once, for the same reason.\n\nMarit is twelve and has read the whole book of questions. Lucan is twenty-six. He left for the service and came back with one arm and better manners. Tobias is sixty-one, and has been waiting politely since before you were born.\n\nTobias has lost the draw. \"It is about afterwards,\" he says. \"After you, I mean. No hurry at all.\"",
  choices: [
    { label: "Marit.", effects: { house: { heir: "Marit" }, stats: { perception: 2, tether: 1 } },
      text: "\"There is one that nobody ever answered,\" says Marit. She has the page marked. It is from a boy who died at nine, two hundred years ago, and it says: who is it when it is nobody? She has some ideas. You sit down on the step, and it gets dark." },
    { label: "Lucan.", effects: { house: { heir: "Lucan", strength: 1 }, stats: { vitality: 2 } },
      text: "He looks behind him, to see who you mean. Then he goes and stands in the garden for an hour. When he comes back in he has decided to be good at it, and the first thing he does is have the banister moved to the other side." },
    { label: "Tobias.", effects: { house: { heir: "Tobias", strength: 1 }, stats: { cunning: 2 } },
      text: "\"Oh,\" says Tobias. He has to be given a chair. He has a list, it turns out. He has been keeping it for forty years: the gutters, the pension for the cook, what to say to the clans. There are a hundred and nine things on it, and he does all of them, and he outlives everybody's guess." },
  ],
}),
beat({
  id: "he_shelf", requires: { flags: { all: ["heir"] } },
  title: "The Shelf Under The Well",
  text: "Every child in the house knows about the room under the well, and which shelf it is, and that nobody uses it for jam. {shelfWas}.\n\nYou have been meaning to come down here for some time. {heir} holds the lamp and does not ask. There is still a ring in the dust, the size of whatever stood there first.",
  choices: [
    { label: "Leave the best thing I own.", effects: { house: { vault: true, strength: 1 }, stats: { willpower: 2 } },
      text: "It looks smaller, on the shelf. You had thought that you would say something. {heir} puts the lamp down beside it, and the two of you go up in the dark, counting the steps out loud, and you both get a different number." },
    { label: "Leave the page with my own question on it.", effects: { house: { strength: 1 }, stats: { tether: 3 } },
      text: "You cut it out of the book, with the date. You were six. Under it you write what you would say now, to somebody that size. It takes four lines, and then you cross out three." },
    { label: "Leave the lamp.", effects: { stats: { perception: 2, essence: 1 } },
      text: "\"It will only burn till Thursday,\" says {heir}. But somebody goes down on Thursday. Somebody always does, after that. There is a list in the kitchen, and you find out, much later, that people swap to get on it." },
  ],
}),
  ] });
  register();
})();
