/* =============================================================
   MODULE — NATURES
   Every Gift and every Price has one rule of its own, so that two
   characters with the same numbers do not play the same way. The
   rule starts with the Price, on surviving the First Ordeal:
   power and price arrive together, like their attributes do.

   Each entry: `rule`, the sentence the player reads, and the hooks
   that make it true. Everything here is keyed by id, so renaming a
   Gift or a Price changes nothing. See docs/content/natures.md.
   ============================================================= */
(() => {
  const danger = c => Engine.isCombat(c);
  const on = (s, id) => s.flaw && s.aspect === id;
  const has = (s, id) => s.flaw === id;
  const inTrial = s => !!s.currentTrial;

  /* ---------------------------- ASPECTS ---------------------------- */
  const ASPECT_RULES = {
    shadow:  { rule: "On Perception and Cunning rolls, a miss has to be 3 points worse before it can kill you.",
      roll: (s, c) => ["perception", "cunning"].includes(c.check.stat) && c.check.fatal != null ? { fatalPlus: 3 } : null },
    ember:   { rule: Lexicon.text("You can burn your own blood: 3 Vitality for a large bonus to a roll. It's under {{powers}}."),
      tool: s => ({ id: "burn", group: Lexicon.text("{{powers}}"), name: "Burn Blood",
        why: s.stats.vitality < 5 ? "Needs 5 Vitality" : null,
        meta: () => `+${4 + s.rank} on any roll · costs 3 VIT`, fits: () => true,
        rule: () => ({ value: 4 + s.rank, spent(s2, out) {
          if (s2.dead) return;
          s2.stats.vitality = Math.max(1, s2.stats.vitality - 3); out.deltas.push({ id: "vitality", d: -3 });
        } }) }) },
    thorn:   { rule: "Every serious wound adds +1 to your dangerous rolls, up to +4, until you win one.",
      roll: (s, c) => danger(c) && s.thorns ? { label: "Old wounds", value: Math.min(4, s.thorns) } : null,
      after(s, c, out) {
        if (c.check && danger(c) && out.ok) s.thorns = 0;
        if (out.deltas.some(d => d.id === "vitality" && d.d <= -3)) s.thorns = Math.min(4, (s.thorns ?? 0) + 1);
      } },
    echo:    { rule: "Every Perception roll throws two dice and keeps the better one.",
      roll: (s, c) => c.check.stat === "perception" ? { adv: true, show: "two dice, best kept" } : null },
    tide:    { rule: "After a failed roll, your next roll gets +3.",
      roll: s => s.ebb ? { label: "The tide returns", value: 3, show: true } : null,
      after(s, c, out) { if (c.check) s.ebb = out.ok === false; } },
    iron:    { rule: "Every wound costs you 2 Vitality less. Cunning rolls get −1.",
      roll: (s, c) => ({ soak: 2, ...(c.check.stat === "cunning" ? { label: "Unbending", value: -1 } : {}) }) },
    lantern: { rule: "You always see the odds on every choice, and Perception rolls get +1.",
      roll: (s, c) => c.check.stat === "perception" ? { label: "Lit", value: 1 } : null, sees: true },
    quarry:  { rule: "At 8 Vitality or less, every roll gets +3.",
      roll: s => s.stats.vitality <= 8 ? { label: "Hunted", value: 3 } : null },
    salt:    { rule: Lexicon.text("Every two {{relics}} you keep add +1 to dangerous rolls, up to +3."),
      roll: (s, c) => danger(c) && s.memories.length >= 2 ? { label: "What you keep", value: Math.min(3, Math.floor(s.memories.length / 2)) } : null },
    ledger:  { rule: Lexicon.text("Every failed roll is owed to you. Collect it all at once: +2 for each, up to +8. It's under {{powers}}."),
      after(s, c, out) { if (c.check && out.ok === false) s.owed = Math.min(4, (s.owed ?? 0) + 1); },
      tool: s => ({ id: "collect", group: Lexicon.text("{{powers}}"), name: "Collect What Is Owed", why: s.owed ? null : "Nothing is owed yet",
        meta: () => `+${2 * s.owed} on any roll · clears the account`, fits: () => true,
        rule(c, peek) { const value = 2 * (s.owed ?? 0); if (!peek) s.owed = 0; return { value }; } }) },
    hearth:  { rule: Lexicon.text("{{A thrall}} beside you adds +2 more to dangerous rolls, and so does having an organization behind you."),
      roll(s, c) {
        if (!danger(c)) return null;
        const v = ((s.echoes?.length ?? 0) > 0 ? 2 : 0) + (Engine.orgSize(s) > 0 ? 2 : 0);
        return v ? { label: "Not alone", value: v } : null;
      } },
    gate:    { rule: "Once per rank, when a roll would kill you, a door is open behind you.",
      roll: s => (s.doorRank ?? -1) < s.rank ? { survive: true, surviveText: "It should have killed you. There was a door behind you that hadn't been there, and you fell through it.",
        spent(s2, out) { if (out.wouldKill && !s2.dead) s2.doorRank = s2.rank; } } : null },
    harrow:  { rule: Lexicon.text("Everything you kill is worth twice the {{cinders}}."),
      fx: (s, fx) => fx.kill ? { ...fx, kill: { ...fx.kill, size: (fx.kill.size ?? 1) * 2 } } : fx },
    verdict: { rule: "A 9 or a 10 on the die always succeeds, whatever you're up against.",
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

  const FLAW_RULES = {
    sleepless: { rule: "Your wounds heal at half speed.", heal: d => d / 2 },
    tether:    { rule: Lexicon.text("Inside {{a trial}} your rolls get +1 while your Tether is 6 or more, and −2 below that."),
      roll: s => inTrial(s) ? (s.stats.tether >= 6 ? { label: "Someone is waiting", value: 1 } : { label: "Nobody is waiting", value: -2 }) : null },
    hunger:    { rule: Lexicon.text("Go three decisions without a kill and your {{core}} starts eating itself: −1 Essence each time. A kill gives +2 more."),
      fx: (s, fx) => { if (fx.kill) { s.fasting = 0; return { ...fx, stats: { ...fx.stats, essence: (fx.stats?.essence ?? 0) + 2 } }; } return fx; },
      after(s, c, out) { s.fasting = (s.fasting ?? 0) + 1; if (s.fasting > 3) wound(s, out, "essence", 1); } },
    debt:      { rule: "Every eighth decision something is collected: 3 Renown, or 2 Vitality if you have no Renown to give.",
      after(s, c, out) {
        s.dueIn = (s.dueIn ?? 8) - 1;
        if (s.dueIn > 0) return;
        s.dueIn = 8;
        out.notes.push("The Debt: today was a collection day.");
        if (s.stats.renown >= 3) wound(s, out, "renown", 3); else wound(s, out, "vitality", 2);
      } },
    silence:   { rule: Lexicon.text("After you use {{a power}}, your {{gift}} doesn't answer for the next three decisions."),
      locked: s => (s.silentUntil ?? 0) > s.eventCount ? Lexicon.text("Your {{gift}} doesn't answer") : null,
      used: s => { s.silentUntil = s.eventCount + 4; } },
    mark:      { rule: Lexicon.text("{{rifts}} find you more often. What comes out of them is worth half as many {{cinders}} again."),
      weight: (w, ev) => /gate/.test(ev.id) ? w * 1.5 : w,
      fx: (s, fx) => fx.kill ? { ...fx, kill: { ...fx.kill, size: (fx.kill.size ?? 1) * 1.5 } } : fx },
    witness:   { rule: "Leaving someone behind costs you 2 Willpower. Going back for them gives you 2.",
      fx(s, fx, out) {
        const add = fx.flags?.add ?? [];
        const d = add.some(f => LEFT.includes(f)) ? -2 : add.some(f => SAVED.includes(f)) ? 2 : 0;
        if (!d) return fx;
        out.notes.push(d < 0 ? "The Witness: you'll see their faces for a long time." : "The Witness: for once there's nothing you have to look at.");
        return { ...fx, stats: { ...fx.stats, willpower: (fx.stats?.willpower ?? 0) + d } };
      } },
    echoing:   { rule: "The first time you face something, +1. Every time after that, −1.",
      roll: s => (s.seen[s.current] ?? 0) > 1 ? { label: "You've bled here", value: -1 } : { label: "New ground", value: 1 } },
    unasked:   { rule: Lexicon.text("Your {{thrall}} never helps on your own rolls. With no {{thrall}} and no organization, dangerous rolls get +1."),
      roll(s, c) {
        if (!danger(c)) return null;
        return (s.echoes?.length ?? 0) || Engine.orgSize(s) ? { noEcho: true } : { label: "Alone", value: 1 };
      } },
    ledgered:  { rule: "Rolling the same attribute twice running gets −2. A different one from last time gets +1.",
      roll: (s, c) => !s.lastRolled ? null : c.check.stat === s.lastRolled ? { label: "Entered twice", value: -2, show: true } : { label: "Balanced", value: 1, show: true },
      after(s, c) { if (c.check) s.lastRolled = c.check.stat; } },
    forewarned:{ rule: "You always see the chance a choice has of killing you. The deadliest rolls get −1.",
      roll: (s, c) => c.check.fatal != null && c.check.fatal <= 3 ? { label: "Foreseen", value: -1 } : null,
      note(s, c) { if (c.check?.fatal == null) return null; const d = Engine.forecast(s, c).die; return d > 0 ? `${Math.max(1, Math.round(d * 100))}% chance of death` : null; } },
    unhoused:  { rule: Lexicon.text("Two choices in a row without a roll, outside {{a trial}}, cost you 2 Vitality. You can't stay still."),
      after(s, c, out, ev) {
        if (ev.scripted) return;
        if (c.check) { s.still = 0; return; }
        s.still = (s.still ?? 0) + 1;
        if (s.still >= 2) { s.still = 0; wound(s, out, "vitality", 2); out.notes.push("The Unhoused: you stayed in one place too long."); }
      } },
    first:     { rule: "The first roll on the table gets +2, because you have already moved. Every other gets −1.",
      roll(s, c) {
        const ev = Engine.eventById(s.current);
        const list = ev?.choices.filter(x => x.check && Engine.choiceAvailable(s, x)) ?? [];
        return list[0] === c ? { label: "Already moving", value: 2, show: true } : { label: "Second thoughts", value: -1, show: true };
      } },
    unspent:   { rule: Lexicon.text("Your {{powers}} give 1 less, until you're at 8 Vitality or less. Then they give double."),
      ability: (n, s) => s.stats.vitality <= 8 ? n * 2 : n - 1 },
  };

  const mine = s => s.flaw ? [ASPECT_RULES[s.aspect], FLAW_RULES[s.flaw]].filter(Boolean) : [];

  Hooks.on("rollRules", (s, c, peek) => mine(s).map(m => m.roll?.(s, c, peek)).filter(Boolean));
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
