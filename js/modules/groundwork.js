/* =============================================================
   MODULE — GROUNDWORK
   The last roll of an Ordeal used to be the same coin flip
   whatever you had done before it. Now it is built on the days
   that led there:

   - Ground. Every roll you win inside the Ordeal gives +1 to
     the last one, every roll you lose gives −1 (from −2 to +3).
   - A floor. From the Second Ordeal on, the die itself has to show a
     number (LEAST), whatever you bring: a last roll that needs a 2 is
     not a last roll.
   - What it keeps. Getting out on a failed last roll costs a stat for
     good (SCAR).
   - What you know. Some endings are easier for someone who did a
     particular thing earlier. BOONS lists them; the card says so
     before you choose.

   To keep the Ordeals as dangerous as they were for someone who
   just gets through, the last roll starts a little harder (STEP),
   and harder still in the Third, the wall between Champion and Paragon.
   See docs/content/groundwork.md.
   ============================================================= */
(() => {
  /* event id -> choice index -> { flag: [value, what the card says] } */
  const BOONS = {
    fnc_3: { 0: { came_back_for_them: [1, "The silent woman holds the door for you"], outsmarted_it: [1, "You know what the church is"] } },
    fnt_3: { 0: { walked_toward: [1, "You saw where the water stands still"], came_back_for_them: [1, "The town is awake and watching"] } },
    fnd_3: { 0: { walked_toward: [1, "He already knows your name"], greedy: [1, "You've read the book"] } },
    fnm_3: { 0: { outsmarted_it: [1, "You know how it listens"], came_back_for_them: [1, "The corner bed wakes with you"] } },
    fnk_3: { 0: { outsmarted_it: [1, "You know which link is worn"], came_back_for_them: [1, "It let you come close once"] } },
    sn1_3: { 0: { warband: [1, "Nine others stand in the road with you"], led: [2, "Seven of them trust your word"] },
             1: { knows_the_rule: [2, "You know what the lanterns burn"] } },
    sn2_3: { 0: { knows_the_orchard: [2, "You know the first tree feeds the others"] },
             1: { watched: [2, "You know when the rows are empty"] }, 2: { knows_the_orchard: [1, "You know which tree is the oldest"] } },
    sn3_3: { 0: { knows_the_precedent: [1, "You have the case files too"] }, 1: { knows_the_ledger: [1, "You've read the fine print"] },
             2: { refused_docket: [2, "They have no signature of yours"], blooded: [1, "The bailiffs have seen you fight"] }, 3: { refused_docket: [1, "They have no signature of yours"] } },
    sn4_3: { 0: { noon_allies: [1, "The others hold the stairs"] }, 1: { noon_watched: [2, "You watched how it takes them"], noon_blooded: [1, "You have fought one before"] },
             3: { noon_volunteered: [1, "You know how the lots are drawn"] } },
    tn1_2: { 0: { spoke: [2, "They have heard your voice"], knows_the_motion: [2, "You know who asked, and why"] }, 1: { spoke: [1, "They have heard your voice"], knows_the_motion: [1, "You know who asked, and why"] }, 2: { knows_the_motion: [1, "You know who asked, and why"] } },
    tn2_2: { 0: { knows_the_war: [2, "You know what the sleep stopped"] }, 1: { heard_the_keeper: [2, "You listened first"] }, 2: { knows_the_war: [1, "You know which doors it never opens"], heard_the_keeper: [1, "It told you where it stands"] } },
    tn3_3: { 0: { fleet_council: [2, "Ten thousand captains voted for this"], fleet_shore: [1, "You've seen the shore"] },
             1: { fleet_calf: [2, "You've killed a young one"], fleet_herd: [1, "You know what it is"] },
             2: { fleet_allies: [1, "They trust you with the work"] }, 3: { fleet_charts: [2, "You know the way out"] } },
    qn2_2: { 0: { crown_regent: [2, "One seventh is already yours"] }, 1: { crown_regent: [1, "You've lifted one already"] }, 2: { crown_walked: [2, "They know your face"] } },
    fs_2:  { 0: { fifth_held: [1, "You're still yourself"] }, 1: { fifth_held: [1, "You're still yourself"] }, 2: { fifth_held: [1, "You're still yourself"] } },
    fv_2:  { 0: { fifth_held: [1, "You're still yourself"] }, 1: { fifth_held: [1, "You're still yourself"] }, 2: { fifth_held: [1, "You're still yourself"] } },
    sx_2:  { 0: { sx_understood: [2, "You know what an ending is for"] }, 1: { sx_forced: [2, "You've ended something here before"] } },
  };

  /* How much harder the last roll starts, by tier. */
  const STEP = { first: 1, second: 4, third: 4, fourth: 5, fifth: 4, sixth: 4 };

  /* What the last roll needs on the die before the ground and what you know
     are counted: [when you are as strong as it gets, when you are not]. It
     used to run past 12 on a d10, so that nobody could win it however well
     they had prepared, or down to 2. Growth moves you inside the range;
     what you did in there takes you below it. */
  const RANGE = { first: [3, 6], second: [5, 9], third: [7, 9], fourth: [8, 10], fifth: [9, 11], sixth: [9, 11] };
  Hooks.on("measured", (s, c) => {
    const ev = s.currentTrial && RANGE[s.currentTrial.tier] && Engine.eventById(s.current);
    return !!ev && ev.choices.includes(c) && isLast(ev) && !isolated.has(ev.id);
  });
  Hooks.on("bar", (dc, s, c, have) => {
    const [low, high] = RANGE[s.currentTrial.tier];
    return have + Math.max(low, Math.min(high, dc - have));
  });

  /* No bonus takes the last roll below this. Two dice, a second throw and
     a Gift that wins on a 9 still help: they change the die, not the sum. */
  const LEAST = { second: 4, third: 4, fourth: 5, fifth: 6, sixth: 6 };
  Hooks.on("least", (n, s, c) => {
    const ev = s.currentTrial && LEAST[s.currentTrial.tier] && Engine.eventById(s.current);
    return ev && ev.choices.includes(c) && isLast(ev) ? Math.max(n, LEAST[s.currentTrial.tier]) : n;
  });

  /* And no last roll is lost before it is thrown. Whatever went wrong on the
     way, the best way out still open needs MOST at worst, the others MOST + 2. */
  const MOST = { first: 6, second: 7, third: 7, fourth: 7, fifth: 7, sixth: 7 };
  const asks = (s, c) => Engine.dcOf(s, c) - Math.floor(s.stats[c.check.stat] ?? 0) - ground(s, c) - boons(s, c).reduce((n, b) => n + b.value, 0);
  Hooks.on("most", (n, s, c) => {
    const ev = s.currentTrial && MOST[s.currentTrial.tier] && Engine.eventById(s.current);
    if (!ev || !ev.choices.includes(c) || !isLast(ev)) return n;
    const open = ev.choices.filter(x => x.check && Engine.choiceAvailable(s, x));
    const best = !open.includes(c) || asks(s, c) <= Math.min(...open.map(x => asks(s, x)));
    return Math.min(n, MOST[s.currentTrial.tier] + (best ? 0 : 2));
  });

  const ends = fx => !!fx && (/_resolve$/.test(fx.goto ?? "") || !!fx.conquered);
  /* The last scene of an Ordeal: one of its rolls ends it. */
  const isLast = ev => ev.scripted && ev.choices.some(c => c.check && (ends(c.effects) || ends(c.success?.effects)));

  const isolated = new Set(["qn1_1", "qn1_2"]);   // one crossing, tried twice: nothing comes before it

  Pack.add({ id: "groundwork", patch() {
    for (const [tier, list] of Object.entries(NIGHTMARES)) for (const n of list) {
      if (!STEP[tier]) continue;
      const prefix = n.entry.replace(/_\d+$/, "_");
      for (const ev of EVENTS) if (ev.id.startsWith(prefix) && isLast(ev) && !isolated.has(ev.id))
        for (const c of ev.choices) if (c.check) c.check.dc += STEP[tier];
    }
    /* The slow road to Paragon skips the Third Ordeal, and had become the
       safe way through once Willpower outgrew its fixed difficulty: a quarter
       of all Champions took it. It is a personal trial now. */
    const slow = Pack.byId("ms_ancient")?.choices[0].check;
    if (slow) Object.assign(slow, { dcSelf: true, dc: 8 });
  } });

  function boons(s, c) {
    const ev = Engine.eventById(s.current);
    if (!ev || !s.currentTrial) return [];
    const table = BOONS[ev.id]?.[ev.choices.indexOf(c)] ?? {};
    return Object.entries(table).filter(([flag]) => s.flags.includes(flag)).map(([, [value, label]]) => ({ value, label }));
  }
  function ground(s, c) {
    const ev = Engine.eventById(s.current);
    return s.currentTrial && ev && c.check && isLast(ev) && !isolated.has(ev.id) ? s.ground ?? 0 : 0;
  }

  const groundLine = g => g > 0 ? "You won more than you lost in here" : "You lost more than you won in here";
  Hooks.on("checkMods", (s, c) => {
    const g = ground(s, c);
    return [...(g ? [{ label: groundLine(g), value: g }] : []), ...boons(s, c)].map(r => ({ ...r, noted: true }));
  });

  /* The three ways a last roll can go, said before it is rolled. */
  function stakes(s, c) {
    const { from, bleeds } = Engine.forecast(s, c);
    if (bleeds) return "Last roll: win, or bleed to death on the way out";
    if (from === 1) return "Last roll: win, or die here";
    const price = `${Engine.statDef(c.check.stat).name} −${SCAR[s.currentTrial.tier]} for good`;
    return from == null ? `Last roll. Miss: ${price}` : `Last roll. Miss by ${from === 2 ? "1" : from === 3 ? "1 or 2" : `1 to ${from - 1}`}: ${price}. By ${from} or more: death`;
  }

  /* The same, in words, above the cards. */
  Hooks.on("choiceBar", (s, ev) => {
    if (!s.currentTrial || !isLast(ev)) return null;
    const p = document.createElement("p");
    p.className = "anchor-line";
    const open = ev.choices.filter(c => c.check && Engine.choiceAvailable(s, c));
    p.textContent = open.length && open.every(c => Engine.forecast(s, c).bleeds) ? "This is the last roll. You're so badly hurt that any miss will kill you."
      : ev.choices.some(c => c.failure?.effects?.death) ? "This is the last roll. If you miss it, you die here."
      : "This is the last roll. Win it and you're out. If you only just miss, you still get out, but you lose some points for good. If you miss by a lot, you die.";
    return p;
  });

  const signed = v => `${v < 0 ? "−" : "+"}${Math.abs(v)}`;
  Hooks.on("cardNote", (s, c) => {
    if (!c.check) return null;
    const g = ground(s, c);
    return [...(isLast(Engine.eventById(s.current)) && s.currentTrial ? [stakes(s, c)] : []), ...boons(s, c).map(b => ({ detail: `${b.label}: ${signed(b.value)}` })),
            ...(g ? [{ detail: `${groundLine(g)}: ${signed(g)}` }] : [])];
  });

  Hooks.on("effects", (s, fx) => {
    if (fx.nightmare) s.ground = 0;
    if (fx.conquered && s.currentTrial && (s.ground ?? 0) >= 2 && !s.flags.includes("clean_trial")) s.flags.push("clean_trial");
  });
  Hooks.on("effects", (s, fx) => { if (fx.ground) s.ground = Math.max(-2, Math.min(3, (s.ground ?? 0) + fx.ground)); });
  Hooks.on("choose", (s, ev, c, out) => {
    if (s.dead) out.notes = out.notes.filter(n => !n.startsWith("You got out"));   // they did not
    if (!s.currentTrial || !ev.scripted || out.ok == null || isLast(ev)) return;
    const before = s.ground ?? 0;
    s.ground = Math.max(-2, Math.min(3, before + (out.ok ? 1 : -1)));
    if (!s.dead && s.ground !== before) out.notes.push(out.ok ? "You gained ground. The last roll in here will be easier." : "You lost ground. The last roll in here will be harder.");
  });

  /* An Ordeal you conquer on a failed last roll keeps something of yours.
     Without this, "you failed, and became a Champion" read as a roll that did
     not matter. The mark is permanent and the outcome says so. */
  const SCAR = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 5 };
  Hooks.on("branchFx", (fx, s, { ok, c, ev, out }) => {
    const tier = s.currentTrial?.tier;
    if (ok !== false || !tier || !isLast(ev) || fx?.death) return fx;
    const id = c.check.stat, n = SCAR[tier], name = Engine.statDef(id).name;
    s.scars = [...(s.scars ?? []), { trial: s.currentTrial.name, stat: id, n }];
    out.notes.push(`You got out, but it cost you: ${name} −${n}, for good.`);
    return { ...fx, stats: { ...fx?.stats, [id]: (fx?.stats?.[id] ?? 0) - n } };
  });

  Hooks.on("bledOut", (text, s, ev) => !s.currentTrial || !isLast(ev) ? text
    : "It's over, and you're still standing. You can see the way out.\n\nBut you've lost too much blood. You sit down for a minute to get your breath back, and you don't get up again.");

  Object.assign(ACHIEVEMENTS, { clean_trial: { name: "Won Before The End", desc: Lexicon.text("Reached the last hour of {{a trial}} with every roll behind you a success.") } });
  globalThis.Groundwork = { isLast };
})();
