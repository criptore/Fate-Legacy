/* =============================================================
   MODULE — NATURES
   Every Aspect and every Flaw has one rule of its own, so that two
   characters with the same numbers do not play the same way. The
   rule starts with the Flaw, on surviving the First Nightmare:
   power and price arrive together, like their attributes do.

   Each entry: `rule`, the sentence the player reads, and the hooks
   that make it true. Everything here is keyed by id, so renaming an
   Aspect or a Flaw changes nothing. See docs/content/natures.md.
   ============================================================= */
(() => {
  const danger = c => Engine.isCombat(c);
  const on = (s, id) => s.flaw && s.aspect === id;
  const has = (s, id) => s.flaw === id;
  const inTrial = s => !!s.currentTrial;
  /* The strongest things here can be used once in each Nightmare. */
  const trialKey = s => s.currentTrial ? `${s.currentTrial.tier}:${s.currentTrial.id}` : null;
  const spentHere = (s, id) => inTrial(s) && s.onceIn?.[id] === trialKey(s) ? "Once in each Nightmare" : null;
  const spendHere = (s, id) => { if (inTrial(s)) (s.onceIn ??= {})[id] = trialKey(s); };
  const statName = c => Engine.statDef(c.check.stat).name;
  /* The next line of a list, so that a price paid often is not the same
     sentence every time. Nothing repeats until all of it has been said. */
  const nextLine = (s, id, list) => {
    const n = (s.linesSaid ??= {})[id] ?? 0;
    s.linesSaid[id] = n + 1;
    return `${FLAWS.find(f => f.id === id).name}: ${list[n % list.length]}`;
  };

  /* ---------------------------- ASPECTS ---------------------------- */
  const ASPECT_RULES = {
    shadow:  { rule: "On Perception and Cunning rolls, a miss has to be 3 points worse before it can kill you.",
      roll: (s, c) => ["perception", "cunning"].includes(c.check.stat) && c.check.fatal != null ? { fatalPlus: 3 } : null },
    ember:   { rule: "You can burn your own blood for a large bonus to a roll, once in each Nightmare. It costs 3 Vitality, and a twentieth of the years you could have lived. It is under Abilities.",
      tool: s => ({ id: "burn", group: "Abilities", name: "Burn Blood",
        why: s.stats.vitality < 5 ? "Needs 5 Vitality" : spentHere(s, "burn") ?? (Arsenal.restLeft(s, "burn") ? Arsenal.resting(Arsenal.restLeft(s, "burn")) : null),
        meta: () => `+${4 + Math.floor(s.rank / 2)} on any roll · costs 3 Vitality${Engine.lifespanYears(s) == null ? "" : " and a twentieth of your lifespan"}`, fits: () => true,
        rule: () => ({ value: 4 + Math.floor(s.rank / 2), say: "You burn your own blood", spent(s2, out) {
          spendHere(s2, "burn");
          Arsenal.rest(s2, "burn", 6);
          s2.burns = (s2.burns ?? 0) + 1;
          if (s2.dead) return;
          s2.stats.vitality = Math.max(1, s2.stats.vitality - 3); out.deltas.push({ id: "vitality", d: -3 });
        } }) }) },
    thorn:   { rule: "Every serious wound adds +1 to your dangerous rolls, up to +4, until you win one.",
      roll: (s, c) => danger(c) && s.thorns ? { label: "Old wounds", say: "Your old wounds are angry", value: Math.min(4, s.thorns) } : null,
      after(s, c, out) {
        if (c.check && danger(c) && out.ok) s.thorns = 0;
        if (out.deltas.some(d => d.id === "vitality" && d.d <= -3)) s.thorns = Math.min(4, (s.thorns ?? 0) + 1);
      } },
    echo:    { rule: "Every Perception roll throws two dice and keeps the better one.",
      roll: (s, c) => c.check.stat === "perception" ? { adv: true, show: "two dice, best kept" } : null },
    tide:    { rule: "After a failed roll, your next roll gets +3.",
      roll: s => s.ebb ? { label: "The tide returns", say: "Your last roll failed, and the tide comes back", value: 3, show: true } : null,
      after(s, c, out) { if (c.check) s.ebb = out.ok === false; } },
    iron:    { rule: "Every wound costs you 2 Vitality less. Cunning rolls get −1.",
      roll: (s, c) => ({ soak: 2, ...(c.check.stat === "cunning" ? { label: "Unbending", say: "You were never any good at being sly", value: -1 } : {}) }) },
    lantern: { rule: "You always see the odds on every choice, and Perception rolls get +1.",
      roll: (s, c) => c.check.stat === "perception" ? { label: "Lit", say: "You see by your own light", value: 1 } : null, sees: true },
    quarry:  { rule: "At 8 Vitality or less, every roll gets +3.",
      roll: s => s.stats.vitality <= 8 ? { label: "Hunted", say: "You are hurt, and that makes you dangerous", value: 3 } : null },
    salt:    { rule: "Every two Memories you keep add +1 to dangerous rolls, up to +3.",
      roll: (s, c) => danger(c) && s.memories.length >= 2 ? { label: "What you keep", say: "Every Memory you keep weighs on your side", value: Math.min(3, Math.floor(s.memories.length / 2)) } : null },
    ledger:  { rule: "Every failed roll is owed to you. Collect it all at once: +2 for each, up to +6, once in each Nightmare. Nobody likes a collector: 2 Renown for each. It is under Abilities.",
      after(s, c, out) { if (c.check && out.ok === false) s.owed = Math.min(3, (s.owed ?? 0) + 1); },
      tool: s => ({ id: "collect", group: "Abilities", name: "Collect What Is Owed", why: s.owed ? spentHere(s, "collect") : "Nothing is owed yet",
        meta: () => `+${2 * Math.min(3, s.owed)} on any roll · clears the account · costs ${2 * Math.min(3, s.owed)} Renown`, fits: () => true,
        rule(c, peek) {
          const value = 2 * Math.min(3, s.owed ?? 0);
          if (!peek) { s.owed = 0; spendHere(s, "collect"); }
          return { value, say: "You collect what you are owed", spent(s2, out) { wound(s2, out, "renown", value); } };
        } }) },
    hearth:  { rule: "An Echo beside you adds +2 more to dangerous rolls, and so does having an organization behind you.",
      roll(s, c) {
        if (!danger(c)) return null;
        const v = ((s.echoes?.length ?? 0) > 0 ? 2 : 0) + (Engine.orgSize(s) > 0 ? 2 : 0);
        return v ? { label: "Not alone", say: "You are not alone", value: v } : null;
      } },
    gate:    { rule: "Once per rank, when a roll would kill you, a door is open behind you.",
      roll: s => (s.doorRank ?? -1) < s.rank ? { survive: true, surviveText: "It should have killed you. There was a door behind you that had not been there, and you fell through it.",
        spent(s2, out) { if (out.wouldKill && !s2.dead) s2.doorRank = s2.rank; } } : null },
    harrow:  { rule: "Everything you kill is worth twice the soul fragments.",
      fx: (s, fx) => fx.kill ? { ...fx, kill: { ...fx.kill, size: (fx.kill.size ?? 1) * 2 } } : fx },
    verdict: { rule: "A 9 or a 10 on the die always succeeds, whatever you are up against.",
      roll: () => ({ label: "Decided", natWin: 9 }) },
  };

  /* ----------------------------- FLAWS ----------------------------- */
  const LEFT = ["left_them", "abandoned", "held_back", "sent_others", "shirked"];
  const SAVED = ["came_back_for_them", "carried_them", "went_back_in"];
  const wound = (s, out, id, n) => {
    if (s.dead) return;
    const before = s.stats[id];
    s.stats[id] = Engine.clampStat(id, Math.max(id === "vitality" ? 1 : 0, before - n), s);
    if (s.stats[id] !== before) out.deltas.push({ id, d: s.stats[id] - before });
  };

  /* What a price says when it is paid. */
  const COLLECTED = [
    "a polite man with a folder asked your neighbours about you, all of them, in one afternoon.",
    "somebody else is being thanked for something you did. There is a plaque.",
    "your name has come off a door. The holes where the screws were are very neat.",
    "a newspaper has corrected a story about you. It was not wrong before.",
    "you were introduced tonight as somebody else, and your host was so sure of it that you answered to it.",
    "an old friend told your best story at dinner, and he was the one in it.",
    "a child asked for your autograph, read it, and gave it back.",
    "a bill came for something you never bought. Under Amount it said: what they think of you.",
  ];
  const COLLECTED_IN_BLOOD = [
    "you woke with a small round plaster in the crook of your arm. You had not put it there.",
    "you had a nosebleed that lasted from the bus stop to the river.",
    "a tooth was missing this morning. There was a receipt under the pillow.",
    "you slept for two days and woke up tired. Something has been using the time.",
    "your hands shook until noon. Then they stopped, as if somebody had signed for them.",
    "one of your scars has gone. You would not have thought that you could miss one.",
  ];
  const SEEN = [
    "you will see their faces for a long time.",
    "you counted the coats on the way out. There was one too many.",
    "somebody on the tram has the same way of standing. You get off early.",
    "you have started leaving a light on, and you have not told yourself why.",
    "you know what they had in their pockets. You wish that you did not.",
  ];
  const SPARED = [
    "for once there is nothing you have to look at.",
    "you slept through the night, and nobody was standing at the end of the bed.",
    "they sent you a photograph with everybody in it. You looked at it for a long time, just because you could.",
    "you closed your eyes, and it was only dark.",
  ];
  const STAYED = [
    "the wallpaper has started to come away from the wall on your side of the bed.",
    "you have a cough that stops at the city limits. You walk out there to check, twice.",
    "all your milk turns on the day you buy it. The shop has asked you, nicely, to stand further back.",
    "a crack has come up through the floor and it is exactly as long as you are.",
    "your landlady dreamed that the house was trying to sneeze. She looks at your suitcase while she tells you.",
    "your keys do not fit this morning. They fitted last night. It takes you an hour to get out.",
    "the plants on your windowsill have all turned their backs to you.",
    "you woke on the kitchen floor with your boots on, facing the door.",
  ];

  const FLAW_RULES = {
    sleepless: { rule: "Your wounds heal at half speed.", heal: d => d / 2 },
    tether:    { rule: "Inside a Nightmare your rolls get +1 while your Tether is 6 or more, and −2 below that.",
      roll: s => inTrial(s) ? (s.stats.tether >= 6 ? { label: "Someone is waiting", say: "Someone is waiting for you at home", value: 1 } : { label: "Nobody is waiting", say: "Nobody is waiting for you at home", value: -2 }) : null },
    hunger:    { rule: "Go three decisions without a kill and your Core starts eating itself: −1 Essence each time. A kill gives +2 more.",
      fx: (s, fx) => { if (fx.kill) { s.fasting = 0; return { ...fx, stats: { ...fx.stats, essence: (fx.stats?.essence ?? 0) + 2 } }; } return fx; },
      after(s, c, out) { s.fasting = (s.fasting ?? 0) + 1; if (s.fasting > 3) wound(s, out, "essence", 1); } },
    debt:      { rule: "Every fourteenth decision something is collected: 5 Renown, or 4 Vitality if you have no Renown to give.",
      after(s, c, out) {
        s.dueIn = (s.dueIn ?? 14) - 1;
        if (s.dueIn > 0) return;
        s.dueIn = 14;
        const known = s.stats.renown >= 5;
        out.notes.push(nextLine(s, "debt", known ? COLLECTED : COLLECTED_IN_BLOOD));
        if (known) wound(s, out, "renown", 5); else wound(s, out, "vitality", 4);
      } },
    silence:   { rule: "After you use an Aspect Ability, your Aspect does not answer for the next three decisions.",
      locked: s => (s.silentUntil ?? 0) > s.eventCount ? "Your Aspect does not answer" : null,
      used: s => { s.silentUntil = s.eventCount + 4; } },
    mark:      { rule: "Gates find you more often. What comes out of them is worth half as many fragments again.",
      weight: (w, ev) => /gate/.test(ev.id) ? w * 1.5 : w,
      fx: (s, fx) => fx.kill ? { ...fx, kill: { ...fx.kill, size: (fx.kill.size ?? 1) * 1.5 } } : fx },
    witness:   { rule: "Leaving someone behind costs you 2 Willpower. Going back for them gives you 2.",
      fx(s, fx, out) {
        const add = fx.flags?.add ?? [];
        const d = add.some(f => LEFT.includes(f)) ? -2 : add.some(f => SAVED.includes(f)) ? 2 : 0;
        if (!d) return fx;
        out.notes.push(nextLine(s, "witness", d < 0 ? SEEN : SPARED));
        return { ...fx, stats: { ...fx.stats, willpower: (fx.stats?.willpower ?? 0) + d } };
      } },
    echoing:   { rule: "The first time you face something, +1. Every time after that, −1.",
      roll: s => (s.seen[s.current] ?? 0) > 1 ? { label: "You have bled here", say: "You have faced this before", value: -1 } : { label: "New ground", say: "You have never faced this before", value: 1 } },
    unasked:   { rule: "Your Echo never helps on your own rolls. With no Echo and no organization, dangerous rolls get +1.",
      roll(s, c) {
        if (!danger(c)) return null;
        return (s.echoes?.length ?? 0) || Engine.orgSize(s) ? { noEcho: true } : { label: "Alone", say: "You are on your own", value: 1 };
      } },
    ledgered:  { rule: "Rolling the same attribute twice running gets −2. A different one from last time gets +1.",
      roll: (s, c) => !s.lastRolled ? null : c.check.stat === s.lastRolled ? { label: "Entered twice", say: `You rolled ${statName(c)} last time too`, value: -2, show: true }
        : { label: "Balanced", say: "You rolled something else last time", value: 1, show: true },
      after(s, c) { if (c.check) s.lastRolled = c.check.stat; } },
    forewarned:{ rule: "You always see the chance a choice has of killing you. The deadliest rolls get −1.",
      roll: (s, c) => c.check.fatal != null && c.check.fatal <= 3 ? { label: "Foreseen", say: "You have already seen how this ends", value: -1 } : null,
      note(s, c) { if (c.check?.fatal == null) return null; const d = Engine.forecast(s, c).die; return d > 0 ? `${Math.max(1, Math.round(d * 100))}% chance of death` : null; } },
    unhoused:  { rule: "Four choices in a row without a roll, outside a Nightmare, cost you 4 Vitality. You cannot stay still.",
      after(s, c, out, ev) {
        if (ev.scripted) return;
        if (c.check) { s.still = 0; return; }
        s.still = (s.still ?? 0) + 1;
        if (s.still >= 4) { s.still = 0; wound(s, out, "vitality", 4); out.notes.push(nextLine(s, "unhoused", STAYED)); }
      } },
    first:     { rule: "The first roll on the table gets +2, because you have already moved. Every other gets −1.",
      roll(s, c) {
        const ev = Engine.eventById(s.current);
        const list = ev?.choices.filter(x => x.check && Engine.choiceAvailable(s, x)) ?? [];
        return list[0] === c ? { label: "Already moving", say: "You had moved before you thought", value: 2, show: true } : { label: "Second thoughts", say: "You stopped to think", value: -1, show: true };
      } },
    unspent:   { rule: "Your Abilities give 1 less, until you are at 8 Vitality or less. Then they give double.",
      ability: (n, s) => s.stats.vitality <= 8 ? n * 2 : n - 1 },
  };

  const mine = s => s.flaw ? [ASPECT_RULES[s.aspect], FLAW_RULES[s.flaw]].filter(Boolean) : [];

  /* On the cards every line says whose doing it is. */
  Hooks.on("rollRules", (s, c, peek) => mine(s).map(m => {
    const r = m.roll?.(s, c, peek);
    return r?.say ? { ...r, say: `${r.say} (your ${m === FLAW_RULES[s.flaw] ? "Flaw" : "Aspect"})` } : r;
  }).filter(Boolean));
  Hooks.on("lifespan", (n, s) => n * Math.pow(0.95, s.burns ?? 0));
  Hooks.on("branchFx", (fx, s, { out }) => mine(s).reduce((f, m) => m.fx ? m.fx(s, f, out) : f, fx));
  Hooks.on("heal", (d, s) => mine(s).reduce((n, m) => m.heal ? m.heal(n) : n, d));
  Hooks.on("weight", (w, s, ev) => mine(s).reduce((n, m) => m.weight ? m.weight(n, ev) : n, w));
  Hooks.on("abilityBonus", (n, s) => mine(s).reduce((v, m) => m.ability ? m.ability(v, s) : v, n));
  Hooks.on("abilityLocked", s => FLAW_RULES[s.flaw]?.locked?.(s) ?? null);
  Hooks.on("abilityUsed", s => FLAW_RULES[s.flaw]?.used?.(s));
  Hooks.on("seesOdds", s => on(s, "lantern"));
  Hooks.on("cardNote", (s, c) => FLAW_RULES[s.flaw]?.note?.(s, c) ?? null);
  Arsenal.add(s => on(s, s.aspect) && ASPECT_RULES[s.aspect]?.tool ? [ASPECT_RULES[s.aspect].tool(s)] : []);

  Hooks.on("choose", (s, ev, c, out) => {
    if (c.effects?.awardFlaw) {   // the moment both rules begin
      out.notes.push(...describe(s));
      return;
    }
    if (!s.dead) for (const m of mine(s)) m.after?.(s, c, out, ev);
  });

  function describe(s) {
    if (!s.flaw) return [];
    const a = ASPECTS.find(x => x.id === s.aspect), f = FLAWS.find(x => x.id === s.flaw);
    return [a && ASPECT_RULES[a.id] ? `${a.name}: ${ASPECT_RULES[a.id].rule}` : null,
            f && FLAW_RULES[f.id] ? `${f.name}: ${FLAW_RULES[f.id].rule}` : null].filter(Boolean);
  }

  globalThis.Natures = { aspect: id => ASPECT_RULES[id]?.rule ?? "", flaw: id => FLAW_RULES[id]?.rule ?? "" };
})();
