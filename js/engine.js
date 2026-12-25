/* =============================================================
   FATE LEGACY — ENGINE
   Pure state machine. Knows nothing about the DOM.
   ============================================================= */
const Engine = (() => {

  /* Every content pack has run by now (they load between data.js and this
     file), so their patches to existing events can be applied. */
  Pack.finish();

  const DAYS_PER_YEAR = 365;
  const START_AGE = 17;

  /* ---------- helpers ---------- */
  const rank = s => RANKS[s.rank];
  const statDef = id => STATS.find(x => x.id === id);
  const years = s => Math.floor(s.ageDays / DAYS_PER_YEAR);
  const shown = v => Math.round(v * 10) / 10;

  function statMax(id, s) {
    const d = statDef(id);
    if (!d) return Infinity;
    /* Canon, on Divine Aspect holders: "Unlike all other Awakened, there was
       no limit to the capacity to store essence." Ours is not literally no
       limit — an unbounded number would break the HUD and the balance — but
       it is far above everyone else's. */
    if (id === "essence" && s && s.aspectRank === "Divine") return 240;
    return d.max;
  }

  function clampStat(id, v, s) {
    const d = statDef(id);
    if (!d) return v;
    return Math.max(d.min, Math.min(statMax(id, s), v));
  }

  function roll(sides) { return 1 + Math.floor(Rng.next() * sides); }

  function pickRandom(arr) { return arr[Math.floor(Rng.next() * arr.length)]; }

  /* ---------- run creation ---------- */
  /* Everyone's attributes before the Origin adds its own. */
  const BASE_STATS = { vitality:8, willpower:5, perception:5, cunning:5, essence:0, renown:0, tether:10 };

  /* opts.name: what the character is called. opts.points: {stat: n}, the
     extra points spent at creation. opts.seed: every draw of this life comes
     from that seed (js/hooks.js, Rng), so two people making the same choices
     live the same life. */
  function newRun(originId, opts = {}) {
    return Rng.using(opts.seed == null ? null : `${opts.seed}:birth`, () => birth(originId, opts));
  }

  function birth(originId, opts) {
    const o = ORIGINS.find(x => x.id === originId) || ORIGINS[0];
    const s = {
      rank: 0,
      chapter: "aspirant",
      origin: o.id,
      ageDays: START_AGE * DAYS_PER_YEAR,
      /* Canon: Aspirants "are given Attributes and start off with a Dormant Rank
         Aspect without the Flaw or Aspect Ability" — so the Aspect exists from
         infection. The Flaw is only granted on surviving the First Nightmare,
         "in exchange for the power received". (wiki: Awakened / Aspect) */
      stats: { ...BASE_STATS },
      appraisal: 0,    // Spell's judgement of the First Nightmare
      fragments: 0,    // soul fragments, 2^(rankDiff) per kill
      soulCores: 1,    // "the average nightmare spell carrier has only one Soul Core"
      flags: [],
      memories: [],
      aspect: null,
      aspectRank: "Dormant",   // canon: Aspect Rank uses the Soul Rank ladder
      flaw: null,
      lineage: null,           // third axis; canon says it does not touch the Aspect
      soulClass: 0,            // index into CLASSES. Everyone starts a Beast.
      echoes: [],              // canon: a reward in its own right, not a Memory
      seen: {},        // id -> times seen
      lastSeen: {},    // id -> ageDays at last draw
      current: null,   // id of the event on screen
      pending: null,   // id forced as next (scripted chains)
      history: [],     // rolling window of recent ids (for future 'this reminds you of' callbacks)
      eventCount: 0,   // true lifetime tally
      dead: false,
      cause: null,
      causeKind: null,
      name: opts.name || null,
      seed: opts.seed ?? null,
      points: opts.points ?? null,
    };
    for (const [id, d] of Object.entries(o.stats)) s.stats[id] = clampStat(id, (s.stats[id] ?? 0) + d, s);
    for (const f of o.flags ?? []) s.flags.push(f);
    for (const [id, d] of Object.entries(opts.points ?? {})) s.stats[id] = clampStat(id, (s.stats[id] ?? 0) + d, s);
    /* Order matters only for readability — these two deliberately do not
       consult one another. Canon: "Possessing a lineage of a certain divine
       creature doesn't mean their aspect has to be related to it as well." */
    awardLineage(s);
    awardAspect(s);
    Hooks.emit("newRun", s, opts);
    return s;
  }

  /* ---------- lifespan ---------- */
  function lifespanYears(s) {
    const span = rank(s).lifespan;     // null = no natural limit
    return span == null ? null : Math.round(Hooks.reduce("lifespan", span, s));
  }

  function lifeRemaining(s) {
    const span = lifespanYears(s);
    if (span == null) return 1;        // Divine: bar stays full
    return Math.max(0, 1 - years(s) / span);
  }

  /* Advance the clock. `base` is in days at Sleeper scale;
     ambient events stretch with rank, story beats do not. */
  function advance(s, base, fixedTime) {
    const mult = fixedTime ? 1 : rank(s).timeScale;
    const days = Math.round(base * mult);
    s.ageDays += days;
    heal(s, days);
    drainDivine(s, days);
    checkLifespan(s);
  }

  /* Wounds close over time, up to the best condition this character has ever
     been in. Training raises the ceiling; a bad Gate does not permanently
     lower it. Story beats (fixedTime) still pass real days, so you do heal
     between the nodes of a Nightmare — just very little. */
  /* Canon on Divine Aspects: "their immense power came at the cost of rapidly
     depleting essence." So the bonus is not free — it bleeds, and a Divine
     Aspect holder has to keep killing to stay topped up.

     The per-event cap is a mechanical necessity, not canon: `days` is already
     multiplied by the rank's timeScale, so a single Saint-scale decision spans
     thousands of days and an uncapped per-day rate would empty the Core in one
     event. Ours: at most three points of Essence per decision. */
  function drainDivine(s, days) {
    if (s.dead || s.aspectRank !== "Divine") return;
    const loss = Math.min(days * 0.004, 3);
    s.stats.essence = clampStat("essence", s.stats.essence - loss, s);
  }

  /* At most this much per scene, however many years it spans: past Awakened
     every wound had closed before the next card, so being hurt meant nothing. */
  const HEAL_CAP = 2.5;
  function heal(s, days) {
    if (s.dead) return;
    s.vitCap = Math.max(s.vitCap ?? 0, s.stats.vitality);
    const room = s.vitCap - s.stats.vitality;
    if (room <= 0) return;
    s.stats.vitality = clampStat("vitality", s.stats.vitality + Math.min(room, Hooks.reduce("heal", Math.min(HEAL_CAP, days / 50), s)), s);
  }

  function checkLifespan(s) {
    const span = lifespanYears(s);
    if (span != null && years(s) >= span) {
      kill(s, `Your Soul Core could carry you no further. You died at ${years(s)}, ${rank(s).common} to the end — which almost nobody manages.`, "age");
    }
  }

  function kill(s, cause, kind) {
    if (s.dead) return;
    s.dead = true; s.cause = cause; s.causeKind = kind || "unknown";
    s.diedIn = s.chapter;
    Hooks.emit("death", s);
  }

  /* ---------- requirement checking ---------- */
  function meets(s, req) {
    if (!req) return true;
    if (req.chapter && !req.chapter.includes(s.chapter)) return false;
    if (req.rank) {
      if (req.rank.min != null && s.rank < req.rank.min) return false;
      if (req.rank.max != null && s.rank > req.rank.max) return false;
    }
    if (req.flags) {
      const has = f => s.flags.includes(f);
      if (req.flags.all && !req.flags.all.every(has)) return false;
      if (req.flags.none && req.flags.none.some(has)) return false;
      if (req.flags.any && !req.flags.any.some(has)) return false;
    }
    if (req.stats) {
      for (const [id, r] of Object.entries(req.stats)) {
        const v = s.stats[id] ?? 0;
        if (r.min != null && v < r.min) return false;
        if (r.max != null && v > r.max) return false;
      }
    }
    if (req.aspect && (!s.aspect || !req.aspect.includes(s.aspect))) return false;
    if (req.flaw && (!s.flaw || !req.flaw.includes(s.flaw))) return false;
    if (req.lineage && (!s.lineage || !req.lineage.includes(s.lineage))) return false;
    if (req.aspectRank && !req.aspectRank.includes(s.aspectRank)) return false;
    if (req.org) {
      const n = orgSize(s);
      if (req.org.min != null && n < req.org.min) return false;
      if (req.org.max != null && n > req.org.max) return false;
    }
    if (req.fragments?.min != null && (s.fragments ?? 0) < req.fragments.min) return false;
    if (req.signs != null && !!s.signs?.length !== req.signs) return false;
    if (req.house != null && !!(s.house && !s.house.fallen) !== req.house) return false;
    if (req.soulClass) {
      const c = s.soulClass ?? 0;
      if (req.soulClass.min != null && c < req.soulClass.min) return false;
      if (req.soulClass.max != null && c > req.soulClass.max) return false;
    }
    return true;
  }

  /* A Seed offer ("A Seed Is Growing" and its later-rank versions) is any
     ambient event with a choice that enters a Nightmare. "Not yet" has to
     mean something: at high ranks one decision spans years, so a cooldown in
     days ran out after two or three events and players were asked the same
     question four times in a row. The wait is counted in decisions instead. */
  const OFFER_GAP = 6;
  const isOffer = ev => !ev.scripted && !ev.overreach && ev.choices.some(c => c.effects?.nightmare);

  function eligible(s, ev) {
    if (ev.scripted) return false;
    const gap = ev.gap ?? (isOffer(ev) ? OFFER_GAP : 0);
    const last = s.lastCount?.[ev.id];
    if (gap && last != null && s.eventCount - last < gap) return false;
    if (ev.chapter && ev.chapter !== s.chapter) return false;
    if (ev.once && s.seen[ev.id]) return false;
    if (ev.cooldown != null && s.lastSeen[ev.id] != null) {
      // cooldown is in Sleeper-scale days, stretched by rank like everything else
      if (s.ageDays - s.lastSeen[ev.id] < ev.cooldown * rank(s).timeScale) return false;
    }
    return meets(s, ev.requires);
  }

  /* ---------- event selection ----------
     A life is made of scenes, not of a rotation. In order:
     1. whatever a choice or a chain put next;
     2. an answer to something you did earlier, once its time has come
        (`later:{ id, in }` in effects);
     3. a scene whose text this life has not shown yet and that this rank has
        not dealt, or a Seed offer once the chapter has had a few scenes of
        its own (OFFER_AFTER);
     4. when a chapter has nothing new left, the next Seed, at once, for
        whoever is ready for it;
     5. or else the years pass in one card (js/modules/pacing.js) instead of
        the same Gate for the ninth time;
     6. failing that, something already seen, the least worn first. */
  const OFFER_AFTER = 5;
  const texts = ev => 1 + (ev.variants?.length ?? 0);
  const timesSeen = (s, ev) => s.seen[ev.id] ?? 0;
  /* Recurring scenes come once per rank: the centuries of a Saint had become
     a rota of the same four cards. */
  const dealt = (s, ev) => s.dealt?.chapter === s.chapter && !!s.dealt.ids[ev.id];
  const inChapter = s => s.eventCount - (s.chapterFrom ?? 0);

  /* Read too recently to be dealt again, in another life of this player
     (js/modules/pacing.js). `always` marks the few scenes that are a step
     rather than a story. */
  const stale = (s, ev) => !ev.always && !isOffer(ev) && Hooks.collect("stale", s, ev).some(Boolean);

  function answerDue(s) {
    for (const q of s.queue ?? []) {
      if (q.at > s.eventCount) continue;
      const ev = EVENTS.find(e => e.id === q.id);
      if (ev && stale(s, ev)) { s.queue = s.queue.filter(x => x !== q); continue; }
      if (ev && meets(s, ev.requires) && !(ev.once && s.seen[ev.id])) {
        s.queue = s.queue.filter(x => x !== q);
        return ev;
      }
      if (s.eventCount - q.at > 12) s.queue = s.queue.filter(x => x !== q);   // its moment is gone
    }
    return null;
  }

  function nextEvent(s) {
    if (s.pending) {
      const forced = EVENTS.find(e => e.id === s.pending);
      s.pending = null;
      if (forced) return forced;
    }
    const answer = answerDue(s);
    if (answer) return answer;

    const wornOut = () => EVENTS.find(e => e.id === Hooks.collect("wornOut", s)[0]) ?? null;
    let pool = EVENTS.filter(e => eligible(s, e) && !stale(s, e));
    const previous = s.history[s.history.length - 1];
    if (!pool.length) {
      const pass = wornOut();
      if (pass?.id !== previous) return pass;
      /* The same empty years twice running are worse than a scene from
         another life: deal those first. */
      pool = EVENTS.filter(e => eligible(s, e) && e.id !== previous);
      if (!pool.length) return pass;
    }
    /* Never the same event twice running while there is anything else. */
    if (pool.length > 1) pool = pool.filter(e => e.id !== previous);

    const fresh = pool.filter(e => !isOffer(e) && !dealt(s, e) && timesSeen(s, e) < texts(e));
    const offers = !fresh.length || inChapter(s) >= OFFER_AFTER ? pool.filter(isOffer) : [];
    if (!fresh.length && !offers.length) {
      const pass = wornOut();
      const others = pool.some(e => !dealt(s, e));
      if (pass && pass.id !== previous) return pass;
      if (others) pool = pool.filter(e => !dealt(s, e));
    }
    /* A scene this player has not met in recent lives goes before one they
       have (js/modules/pacing.js). */
    const from = fresh.length || offers.length ? [...Hooks.reduce("freshEvents", fresh, s), ...offers] : pool;
    /* Six to nine scenes into a rank, the next Seed is what comes. */
    const waited = 3 * (inChapter(s) - OFFER_AFTER + 1);
    const worn = e => isOffer(e) ? Math.max(1, waited) : fresh.length ? Math.pow(0.1, timesSeen(s, e)) : Math.pow(0.4, timesSeen(s, e));
    return weighted(from.map(e => ({ e, w: Math.max(0.001, Hooks.reduce("weight", e.weight ?? 10, s, e) * worn(e)) }))).e;
  }

  const seedAt = (s, what) => s.seed == null ? null : `${s.seed}:${s.eventCount}:${what}`;

  /* Draw and mount the next event, paying its time cost first. */
  function draw(s) { return Rng.using(seedAt(s, "draw"), () => drawNext(s)); }

  function drawNext(s) {
    let ev = nextEvent(s);
    // Nothing eligible right now: drift forward and look again. Only a run
    // that stays empty until the lifespan runs out actually ends here.
    for (let tries = 0; !ev && tries < 40; tries++) {
      advance(s, DAYS_PER_YEAR, false);
      if (s.dead) return null;
      ev = nextEvent(s);
    }
    if (!ev) {
      kill(s, `Nothing came for you. You lived to ${years(s)} in a world that had run out of use for you.`, "age");
      return null;
    }
    advance(s, ev.days ?? 0, ev.fixedTime);
    if (s.dead) return null;

    /* A step with one button and nothing to decide is not dealt twice to
       someone who knows it: it happens, and the next scene opens on it. */
    const skipped = ev.choices.length === 1 && !ev.choices[0].check ? Hooks.collect("skipStep", s, ev)[0] : null;
    if (skipped) {
      s.seen[ev.id] = 1;
      s.current = ev.id;
      const out = { text: null, ok: null, notes: [], deltas: applyEffects(s, ev.choices[0].effects) };
      Hooks.emit("choose", s, ev, ev.choices[0], out);
      if (s.dead) return null;
      const next = drawNext(s);
      if (next) s.prelude = { id: next.id, text: skipped };
      return next;
    }

    s.current = ev.id;
    pickVariant(s, ev);
    s.seen[ev.id] = (s.seen[ev.id] ?? 0) + 1;
    s.lastSeen[ev.id] = s.ageDays;
    s.history.push(ev.id);
    s.eventCount++;
    if (s.dealt?.chapter !== s.chapter) s.dealt = { chapter: s.chapter, ids: {} };
    s.dealt.ids[ev.id] = 1;
    (s.lastCount ??= {})[ev.id] = s.eventCount;
    if (s.history.length > 60) s.history.shift();
    Hooks.emit("draw", s, ev);
    return ev;
  }

  /* ---------- text variants ----------
     A recurring event (Gate duty above all) may carry `variants`: alternate
     opening texts that sit alongside `text` and share its choices. A tester
     got the same Gate text three times in one run (issue #3). No text comes
     back before every other one has been shown, and the pick is stored on the state so
     resuming a save shows the same text that was on screen. */
  function pickVariant(s, ev) {
    const n = 1 + (ev.variants?.length ?? 0);
    let i = 0;
    if (n > 1) {
      let used = (s.usedVariants ??= {})[ev.id] ?? [];
      if (used.length >= n) used = used.slice(-1);
      const left = Hooks.reduce("freshTexts", [...Array(n).keys()].filter(k => !used.includes(k)), s, ev);
      i = pickRandom(left);
      s.usedVariants[ev.id] = [...used, i];
    }
    s.currentVariant = i;
  }

  /* Any text as this life reads it. A name put in at the start of a sentence
     ("the Unslept") gets its capital. */
  const told = (str, s) => Hooks.reduce("text", str, s)?.replace(/(^|[.!?]["”]?\s+)(the|a|an) (?=[A-Z])/g, (m, before, word) => before + word[0].toUpperCase() + word.slice(1) + " ");

  function eventText(s, ev) {
    const i = s.current === ev.id ? (s.currentVariant ?? 0) : 0;
    const before = s.prelude?.id === ev.id ? s.prelude.text + "\n\n" : "";
    return before + told(Hooks.reduce("page", i > 0 ? (ev.variants?.[i - 1] ?? ev.text) : ev.text, s, ev), s);
  }

  /* ---------- effects ---------- */
  let spared = false;   // true while the result of a successful roll is applied
  function applyEffects(s, fx) {
    const deltas = [];
    if (!fx) return deltas;

    if (fx.stats) {
      for (const [id, d] of Object.entries(fx.stats)) {
        const before = s.stats[id] ?? 0;
        const after = clampStat(id, before + d, s);
        s.stats[id] = after;
        if (after !== before) deltas.push({ id, d: after - before });
      }
    }
    /* Emptied by this wound: nothing given in the same breath, nor the years
       that follow it, brings you back. The odds on the card count on that. */
    const emptied = !spared && fx.stats?.vitality < 0 && s.stats.vitality < 1;
    if (fx.flags) {
      for (const f of fx.flags.add ?? []) if (!s.flags.includes(f)) s.flags.push(f);
      for (const f of fx.flags.remove ?? []) s.flags = s.flags.filter(x => x !== f);
    }
    if (fx.memory && !s.memories.includes(fx.memory)) {
      s.memories.push(fx.memory);
      const m = MEMORIES[fx.memory];
      if (m && m.stats) {
        for (const [id, d] of Object.entries(m.stats)) {
          s.stats[id] = clampStat(id, (s.stats[id] ?? 0) + d, s);
          deltas.push({ id, d });
        }
      }
    }
    /* Canon: an Echo is "a magical copy of a slain Nightmare Creature" that
       "do[es] not possess a soul" and is "created from Soul Essence" — so
       binding one ties up Essence permanently. Canon sets no cap on how many
       a person may hold, so that cost is the only thing limiting a hoard. */
    if (fx.echo && ECHOES[fx.echo] && !s.echoes.includes(fx.echo)) {
      const e = ECHOES[fx.echo];
      s.echoes.push(fx.echo);
      applyStatBlock(s, e.stats, deltas);
      s.stats.essence = clampStat("essence", s.stats.essence - (e.bound ?? 0), s);
      deltas.push({ id:"essence", d:-(e.bound ?? 0) });
    }
    if (fx.org) applyOrg(s, fx.org);
    Hooks.emit("effects", s, fx, deltas);
    if (fx.lineage) rewriteLineage(s, fx.lineage, deltas);
    if (fx.awardFlaw) awardFlaw(s, deltas);
    /* Canon: "First Nightmares are unique because each of them is tailored
       individually" — so a fresh scenario is drawn every run, and the same is
       true of where the solstice puts a Sleeper down in the Dream Realm. */
    if (fx.nightmare) {
      /* Entering a Nightmare only stages it. It is not a trial "conquered"
         until the matching _resolve node fires `conquered:true` below — a
         run that dies inside the Hollow Choir must not show up on the end
         screen as having beaten the Hollow Choir. */
      const sc = pickRandom(Hooks.reduce("pickTrial", NIGHTMARES[fx.nightmare], s, fx.nightmare));
      s.currentTrial = { tier: fx.nightmare, id: sc.id, name: sc.name };
      s.pending = sc.entry;
    }
    if (fx.conquered && s.currentTrial) {
      s.trials = s.trials || [];
      s.trials.push(s.currentTrial);
      s.currentTrial = null;
    }
    if (fx.solstice) {
      const r = pickRandom(Hooks.reduce("pickTrial", SOLSTICE, s, "solstice"));
      s.region = r.name;
      s.pending = r.entry;
    }
    if (fx.appraisal) s.appraisal += fx.appraisal;
    if (fx.kill) deltas.push(...harvest(s, fx.kill));
    if (fx.rank) {
      s.rank = Math.min(RANKS.length - 1, s.rank + fx.rank);
      /* Canon: each rank shifts the balance away from the waking world.
         Masters leave a tether behind; Saints are miniature Gateways;
         Supremes are tied to the Dream Realm instead of Earth. */
      s.stats.tether = clampStat("tether", s.stats.tether - rank(s).tetherLoss, s);
    }
    if (fx.chapter) { s.chapter = fx.chapter; s.chapterFrom = s.eventCount; }
    if (fx.later) for (const l of [fx.later].flat()) (s.queue ??= []).push({ id: l.id, at: s.eventCount + (l.in ?? 3) });
    if (fx.days) advance(s, fx.days, false);
    /* `years`: an exact span of the character's life, never scaled by rank.
       For outcomes whose text says how long they took ("Two hundred and ten
       years, alone"), so the age the player sees matches the story and the
       time risk is real (issue #46). Applied after any rank change, so a
       success that ascends you is measured against the new lifespan. */
    if (fx.years) advance(s, fx.years * DAYS_PER_YEAR, true);
    if (fx.goto) s.pending = fx.goto;
    if (fx.death) kill(s, typeof fx.death === "string" ? fx.death : fx.death.text,
                       typeof fx.death === "string" ? "killed" : fx.death.kind);

    /* A roll you won never takes the last of you: "it worked, and you died of
       it" read as the game cheating. */
    if (s.stats.vitality < 1 && spared) s.stats.vitality = 1;
    if ((emptied || s.stats.vitality < 1) && !s.dead) {
      s.stats.vitality = 0;
      kill(s, `Your body gave out at ${years(s)}. The Core outlived it by a few seconds.`, "wounds");
    }
    return deltas;
  }

  function applyStatBlock(s, block, deltas) {
    for (const [id, d] of Object.entries(block ?? {})) {
      s.stats[id] = clampStat(id, (s.stats[id] ?? 0) + d, s);
      if (deltas) deltas.push({ id, d });
    }
  }

  /* ---------- saves from before v0.4.0 ----------
     v0.4.0 removed five lineages. A save still carrying one would show
     "Lineage: —" while keeping its stats, and a Weave could not take it
     back. The stats were already earned, so they stay; only the id is
     mapped onto the nearest lineage that still exists. */
  const LINEAGE_RENAMED = { flame:"sun", salt_queen:"thin", long_sleeper:"thin", cartographer:"thin", unmade_smith:"thin" };
  function migrate(s) {
    const to = LINEAGE_RENAMED[s.lineage];
    if (!to) return s;
    s.lineage = to;
    if (to === "thin") s.flags = s.flags.filter(f => f !== "divine_lineage");
    else if (!s.flags.includes("hidden_lineage")) s.flags.push("hidden_lineage");
    s.flags = s.flags.filter(f => f !== "fallen_clan");
    return s;
  }

  /* ---------- your organization (issue #10) ----------
     Canon gives the templates: an Awakened company like the First
     Evacuation Army's Irregulars, a Saint's own order and Citadel like the
     Lord of Shadows', a lesser clan's stronghold that grew into Ravenheart.
     It also gives the threat: "The great clans have been suppressing the
     Transcendence of independent Awakened for decades" (ch. 1229).
     The organization itself, its name and every number are ours.

     `org:{ found:"company" }` starts one if you have none; `kind` upgrades
     it as you climb; `grow:n` changes its size (members, in rough hundreds).
     At size 0 it is gone, and stays gone. */
  const ORG_KINDS = ["company", "order", "refuge"];
  const ORG_NAMES = [
    "the Lantern Company", "the Second Watch", "the Salt Road Company", "the Long Night Watch",
    "the Hollow Bell", "the Grey Banner", "the Ninth Gate Company", "the Quiet Hand",
    "the Ash Road", "the Unslept",
  ];
  function orgSize(s) { return s.org && !s.org.gone ? s.org.size : 0; }

  /* {org}: the name of whatever you founded, wherever a text needs it. */
  Hooks.on("text", (str, s) => str && s?.org ? str.replace(/\{org\}/g, s.org.name) : str);

  function applyOrg(s, o) {
    if (o.found && (!s.org || s.org.gone)) {
      s.org = { name: pickRandom(ORG_NAMES), kind: o.found, size: 1, peak: 1, founded: years(s) };
      if (!s.flags.includes("has_org")) s.flags.push("has_org");
      s.flags = s.flags.filter(f => f !== "org_gone");
    }
    if (!s.org || s.org.gone) return;
    if (o.kind && ORG_KINDS.indexOf(o.kind) > ORG_KINDS.indexOf(s.org.kind)) s.org.kind = o.kind;
    if (o.grow) {
      s.org.size = Math.max(0, Math.min(12, s.org.size + o.grow));
      s.org.peak = Math.max(s.org.peak, s.org.size);
      if (s.org.peak >= 6 && !s.flags.includes("great_order")) s.flags.push("great_order");
    }
    if (o.sworn) s.org.sworn = o.sworn;
    if (s.org.size === 0) {
      s.org.gone = true;
      s.flags = s.flags.filter(f => f !== "has_org");
      if (!s.flags.includes("org_gone")) s.flags.push("org_gone");
    }
  }

  /* Lineage: inherited, so it is drawn from where you were born and from
     nothing else. Canon calls lineage a hereditary Attribute, "especially
     true for Great Clans whose scions inherited the same lineage Attribute",
     and is explicit that carrying the lineage of a divine creature says
     nothing about what your Aspect will be. This function therefore never
     looks at s.aspect, and awardAspect never looks at s.lineage. */
  function awardLineage(s, deltas) {
    /* `eventOnly` lineages (the Weaver) are never inherited at birth. */
    const pool = LINEAGES.filter(l => !l.eventOnly).map(l => ({ l, w: l.weight?.[s.origin] ?? 1 }));
    const l = weighted(pool).l;
    s.lineage = l.id;
    applyStatBlock(s, l.stats, deltas);
    for (const f of l.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  }

  /* `lineage:"id"` in effects: the new lineage devours the old one. Its
     stats and flags are taken back first, then the new one's are applied.
     Canon precedent: [Blood Weave] devoured the Shadow God's ichor
     (ch. 551). The old id is kept for the end screen. */
  function rewriteLineage(s, id, deltas) {
    const next = LINEAGES.find(l => l.id === id);
    if (!next || s.lineage === id) return;
    const old = LINEAGES.find(l => l.id === s.lineage);
    if (old) {
      applyStatBlock(s, Object.fromEntries(Object.entries(old.stats ?? {}).map(([k, v]) => [k, -v])), deltas);
      if (s.stats.vitality < 1) s.stats.vitality = 1;
      s.flags = s.flags.filter(f => !(old.flags ?? []).includes(f));
      s.lineageBefore = old.id;
    }
    s.lineage = next.id;
    applyStatBlock(s, next.stats, deltas);
    for (const f of next.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  }

  /* Aspect: drawn at infection, weighted by origin. Dormant rank, no ability
     and no Flaw yet — exactly as the Spell hands it to an Aspirant. */
  function awardAspect(s) {
    /* Points spent on an attribute at creation pull toward the Aspects that
       live on it: affinity is made of what you already are. */
    const lean = a => Object.keys(a.stats ?? {}).reduce((n, id) => n + (s.points?.[id] ?? 0), 0);
    const pool = ASPECTS.map(a => ({ a, w: ((a.origins ?? []).includes(s.origin) ? 30 : 10) + 14 * lean(a) }));
    s.aspect = weighted(pool).a.id;
  }

  /* Flaw: granted only on surviving the First Nightmare. Canon says Flaws are
     "never random" but "deeply connected to the individuals cursed by them",
     so we weight heavily toward what the player actually did in there. */
  function awardFlaw(s, deltas) {
    const pool = FLAWS.map(f => {
      let w = 4;
      for (const tag of f.affinity ?? []) if (s.flags.includes(tag)) w += 25;
      if (f.aspect && f.aspect === s.aspect) w += 20;
      return { f, w };
    });
    const f = weighted(pool).f;
    s.flaw = f.id;
    applyStatBlock(s, f.stats, deltas);

    /* The Aspect's own stat block lands here, with the Flaw, not at
       infection. Canon: Aspirants carry "a Dormant Rank Aspect without the
       Flaw or Aspect Ability" and are "given Flaw in exchange for the power",
       so power and price arrive together. Until v0.3.5 this block was never
       applied at all: every Aspect was flavour text and the Flaw was a pure
       penalty (issue #3). */
    const aspect = ASPECTS.find(a => a.id === s.aspect);
    if (aspect) applyStatBlock(s, aspect.stats, deltas);

    /* The Spell appraises the trial and ranks the Aspect on it. Canon: "The
       Aspect can rank up after the trial is over, depending on the appraisal
       the Spell gives", "Aspect Rank is not fixed and can evolve depend[ing]
       on one's feat", and the rank itself is "Same as Soul Rank" — the same
       seven-rung ladder, not a separate grade track. Canon also ties the
       appraisal to deviation: "The Spell's appraisals were tied to how far
       one deviated from their destined path", which is why an outskirts
       survivor is graded more generously than a clan scion.

       Where the ladder is cut — and everything above Transcendent — is ours.
       Canon never says how a Divine Aspect comes about, only that it exists
       and that the wiki knows of exactly three holders. So the top three
       rungs need an extraordinary trial AND a rare draw, and the draw is
       deliberately NOT gated on lineage: canon says the two are unrelated. */
    /* An origin may set its own `deviation` (origins added by content packs
       do); the three original ones keep their values. */
    const deviation = ORIGINS.find(o => o.id === s.origin)?.deviation ??
      (s.origin === "outskirts" ? 2 : s.origin === "clan" ? -1 : 0);
    const graded = s.appraisal + deviation;
    let rankIndex = graded >= 8 ? 3 : graded >= 5 ? 2 : graded >= 2 ? 1 : 0;
    if (rankIndex === 3) {
      /* Only a trial already good enough for Transcendent is even considered,
         and then it is mostly a matter of luck. Tuned against tools/sim.js so
         that a Divine Aspect stays about as rare as canon implies. */
      const r = Rng.next();
      if (graded >= 13 && r < 0.008) rankIndex = 6;       // Divine  ~0.04% of survivors
      else if (graded >= 13 && r < 0.05) rankIndex = 5;   // Sacred  ~0.2%
      else if (graded >= 11 && r < 0.12) rankIndex = 4;   // Supreme ~1%
    }
    const def = ASPECT_RANKS[rankIndex];
    s.aspectRank = def.id;
    applyStatBlock(s, def.bonus, deltas);
    if (rankIndex >= 4 && !s.flags.includes("high_aspect")) s.flags.push("high_aspect");
    if (rankIndex === 6 && !s.flags.includes("divine_aspect")) s.flags.push("divine_aspect");
  }

  /* Class is a second axis, separate from Soul Rank: canon grades Nightmare
     Creatures as Beast (1 core), Monster (2), Demon (3), Devil (4), Tyrant
     (5), Terror (6), Titan (7).

     Canon says "Human souls are not meant to have many cores or sustain
     them", that some Awakened can nonetheless "form multiple soul cores
     similar to Nightmare Creatures", and that for a Divine Aspect holder
     "the birth of a new core brings immense pain". It stops short of stating
     that an ordinary human is capped at one core forever — that cap is OUR
     inference, and so is every fragment threshold in CLASSES. */
  function maxClassFor(s) {
    /* Divine Aspect: canon says such a soul sustains more than one core, and
       sets no ceiling on it. Anyone else: ours — one extra core, ever. */
    return s.aspectRank === "Divine" ? CLASSES.length - 1 : 1;
  }

  function maybeFormCore(s, deltas) {
    const next = CLASSES[s.soulClass + 1];
    if (!next || s.soulClass + 1 > maxClassFor(s)) return;
    if (s.fragments < next.fragments) return;
    s.soulClass++;
    s.soulCores = next.cores;
    /* The pain is canon ("the birth of a new core brings immense pain"); the
       numbers are ours, and it hurts an ordinary soul more, because canon
       says a human soul is "not meant to have many cores or sustain them". */
    const divine = s.aspectRank === "Divine";
    applyStatBlock(s, divine ? { vitality: -6, essence: 10, willpower: 2 }
                             : { vitality: -12, essence: 6 }, deltas);
    if (!s.flags.includes("formed_core")) s.flags.push("formed_core");
    s.classUps = (s.classUps ?? 0) + 1;
  }

  /* Soul fragments from a kill. Canon formula from the wiki FAQ:
     2^(ranks above your own) * (number of soul cores). Killing upward is
     exponentially profitable, which is why everyone does something suicidal
     eventually. */
  function harvest(s, kill) {
    const diff = (kill.rank ?? s.rank) - s.rank;
    const gained = Math.pow(2, diff) * (kill.cores ?? 1) * (kill.size ?? 1);
    s.fragments += gained;
    const essence = Math.max(1, Math.round(gained / 3));
    const deltas = [];
    applyStatBlock(s, { essence }, deltas);
    maybeFormCore(s, deltas);
    return deltas;
  }

  function weighted(pool) {
    const total = pool.reduce((n, x) => n + x.w, 0);
    let r = Rng.next() * total;
    for (const x of pool) { r -= x.w; if (r <= 0) return x; }
    return pool[pool.length - 1];
  }

  /* ---------- Memories and Echoes in a fight ----------
     Canon has Memories summoned and Echoes commanded in battle; until
     v0.4.0 both were only permanent stat bonuses here (issue #9). Now:

     - A Weapon Memory adds +1 to a dangerous check (cap +2).
     - Armor and Garment Memories soak 2 Vitality off a failed check's
       damage each (cap 4).
     - A bound Echo fights beside you: one d4 on a dangerous check, however
       many you hold (more Echoes do not mean more dice; it keeps a hoard
       from turning every check into a formality).
     - An Echo can die in your place: a fatal miss on a dangerous check
       destroys your strongest Echo instead, and you take the ordinary
       failure. The Echo's bonus is lost with it, and the Essence it was
       made of is spent, not refunded.

     "Dangerous" means a check that can kill and is a fight: Gates,
     Nightmares, the Dream Realm, war. Personal trials (`dcSelf`) take
     none of this: they are measured against you alone, which is also what
     keeps the Fourth and Fifth Nightmares the spike they are meant to be.
     All numbers are ours. */
  const COMBAT_KINDS = ["gate", "nightmare", "dream_realm", "war", "chain", "murdered"];
  const AID = { weaponEach: 1, weaponCap: 2, soakEach: 2, soakCap: 4, echoDie: 4 };

  function isCombat(c) {
    return !!(c.check && c.check.fatal != null && !c.check.dcSelf &&
      COMBAT_KINDS.includes(c.check.fatalKind ?? "killed"));
  }

  function countMemories(s, types) {
    return s.memories.filter(m => types.includes(MEMORIES[m]?.type)).length;
  }

  function weaponBonus(s) { return Math.min(AID.weaponCap, AID.weaponEach * countMemories(s, ["Weapon"])); }
  function armorSoak(s)   { return Math.min(AID.soakCap, AID.soakEach * countMemories(s, ["Armor", "Garment"])); }

  /* What a check would add before the die is rolled. tools/sim.js prices
     choices with it, so it has to stay deterministic: the Echo die is
     reported as a die, not rolled. */
  function checkAid(s, c) {
    if (!isCombat(c)) return { weapon: 0, echoDie: 0 };
    return { weapon: weaponBonus(s), echoDie: (s.echoes?.length ?? 0) > 0 ? AID.echoDie : 0 };
  }

  function strongestEcho(s) {
    return [...(s.echoes ?? [])].sort((a, b) => (ECHOES[b].bound ?? 0) - (ECHOES[a].bound ?? 0))[0];
  }

  const goodbye = (s, id) => Hooks.reduce("echoGoodbye", `${ECHOES[id].name} steps into what was meant for you, and is unmade.`, s, id);
  function loseEcho(s, id, deltas) {
    s.echoes = s.echoes.filter(e => e !== id);
    const neg = Object.fromEntries(Object.entries(ECHOES[id].stats ?? {}).map(([k, v]) => [k, -v]));
    applyStatBlock(s, neg, deltas);
    /* The Echo died so that you would not: losing its Vitality bonus must
       not be what kills you a moment later. */
    if (s.stats.vitality < 1) s.stats.vitality = 1;
    s.echoesLost = (s.echoesLost ?? 0) + 1;
    Hooks.emit("echoLost", s, id);
  }

  /* A branch's Vitality loss, after armor and whatever else absorbs it.
     Never turns a loss into a gain, never touches the check's own deaths. */
  function soaked(s, fx, extra = 0, bare = false) {
    const soak = (bare ? 0 : armorSoak(s)) + extra;
    const v = fx?.stats?.vitality;
    if (!soak || v == null || v >= 0) return { fx, soak: 0 };
    const nv = Math.min(0, v + soak);
    return { fx: { ...fx, stats: { ...fx.stats, vitality: nv } }, soak: nv - v };
  }

  /* What reaches you when an Echo went instead: the result and the credit,
     not the wounds and not the lessons. */
  function byProxy(fx) {
    if (!fx?.stats) return fx;
    const { renown, essence, tether } = fx.stats;
    return { ...fx, stats: Object.fromEntries(Object.entries({ renown, essence, tether }).filter(([, v]) => v)) };
  }

  /* ---------- resolving a choice ---------- */
  /* The "era" term of a check's difficulty: how far the world has worsened
     around you, one step per 20 years lived. Uncapped, that was right for an
     Awakened (140 years, 7 steps) and absurd above it: a 5,000-year-old
     Sovereign was 260 steps in, and a dcEra:2 check came out at DC 500+
     (issue #48). The cap is a Master's natural lifespan in steps (320 / 20),
     so Awakened, Master and Saint play exactly as before (checked with
     tools/sim.js) and the highest ranks stop drifting into impossible
     numbers. The 20 and the cap are ours, not canon. */
  const ERA_CAP = 16;
  function eraOf(s) {
    return Math.min(ERA_CAP, Math.floor(years(s) / 20));
  }

  /* What a check needs on the die: d10 + stat + aid + mods >= dcOf(s, c).

     Every rank has a level its duties are written for (PAR), and that level
     does not care who is asking. At par, a check needs its HARD number on the
     die: the plain ones about 5, the worst 8. Every SPREAD points of attribute
     above par take one off it, every SPREAD below add one, from 2 to 9: so an
     attribute you have raised makes some cards clearly easy, one you have
     neglected makes them dangerous, and nothing is certain either way. A
     point of attribute weighs less at high ranks because there are more of
     them to be had.

     A check's own numbers say how hard it is for its rank: `dcSelf` checks
     carry it as `dc`, the others as the distance between their dc and what
     duty usually asks at that rank (USUAL).

     The last roll of a Nightmare is the exception: it is measured against you
     ("measured" hook), inside a range (js/modules/groundwork.js). */
  const PAR = [7, 17, 29, 44, 58, 72, 86], SPREAD = [2, 3, 4, 5, 6, 7, 8];
  const USUAL = [10, 16, 25, 28, 38, 48, 58], GENTLE = [3, 5, 5, 5, 6, 6, 6];
  const measured = (s, c) => Hooks.collect("measured", s, c).some(Boolean);
  const dutyOf = (s, c, have) => c.check.dcSelf ? have + c.check.dc
    : c.check.dc + (c.check.dcScale ?? 0) * s.rank + (c.check.dcEra ?? 0) * eraOf(s);
  /* How hard a check is for somebody at par: the number the die must show. */
  const hardOf = (s, c) => c.check.dcSelf ? c.check.dc
    : GENTLE[s.rank] + Math.max(-2, Math.min(3, Math.round((dutyOf(s, c) - USUAL[s.rank]) / 2)));
  function dcOf(s, c, have = statOf(s, c)) {
    if (measured(s, c)) return Hooks.reduce("bar", dutyOf(s, c, have), s, c, have);
    const need = Math.round(hardOf(s, c) + (PAR[s.rank] - have) / SPREAD[s.rank]);
    return have + Math.max(2, Math.min(9, need));
  }
  /* Vitality heals in fractions; a roll uses the whole number you see. */
  const statOf = (s, c) => Math.floor(s.stats[c.check.stat] ?? 0);

  /* ---------- roll rules ----------
     Aspects, Flaws, Memories, Echoes and signs change how a check is rolled,
     not only how much is added to it. Each is a rule, collected from the
     "rollRules" hook (and from "checkMods", the plain {label, value} kind):

       label      shown on the roll line with its value
       value      added to the roll
       say        the same as a sentence the player can act on ("You rolled
                  Cunning last time too"): used instead of the label on the
                  cards and under the die
       show       true, or a text: listed on the choice card beforehand.
                  On a roll that can kill, everything with a value is listed
       noted      the card already says it another way (cardNote)
       adv, dis   roll two dice, keep the best / the worst
       natWin     a die at or above this always succeeds
       reroll     one failed roll is thrown again
       fatalPlus  how much worse a miss has to be before it kills
       survive    a killing miss becomes an ordinary failure
       proxy      {name, power}: something else rolls in your place, with its
                  own strength instead of your attribute
       soak       Vitality taken off whatever the outcome costs you
       spent(s, out)  called once the roll is over, to pay for it

     forecast() reads the same rules with peek:true, so the odds on a card
     are the odds of the roll, whatever is armed. */
  function rulesFor(s, c, peek) {
    return [...Hooks.collect("checkMods", s, c), ...Hooks.collect("rollRules", s, c, !!peek)];
  }

  function setup(s, c, rules) {
    const proxy = rules.find(r => r.proxy)?.proxy ?? null;
    const own = rules.filter(r => !proxy || r.withProxy);   // your talents stay home with you
    const aid = proxy ? { weapon: 0, echoDie: 0 } : checkAid(s, c);
    if (rules.some(r => r.noEcho)) aid.echoDie = 0;
    const stat = proxy ? proxy.power : statOf(s, c), dc = dcOf(s, c, stat);
    const mods = own.filter(r => r.value).map(r => ({ label: r.say ?? r.label, value: r.value }));
    const adv = own.some(r => r.adv), dis = own.some(r => r.dis);
    /* The least the die itself must show, whatever is added to it: the last
       roll of a deep Nightmare (js/modules/groundwork.js). 0 = no such floor. */
    const least = Hooks.reduce("least", 0, s, c);
    return { proxy, own, aid, stat, dc, mods, least,
      two: adv !== dis, best: adv && !dis,
      natWin: Math.min(11, ...own.filter(r => r.natWin).map(r => r.natWin)),
      reroll: own.find(r => r.reroll) ?? null,
      survive: own.find(r => r.survive) ?? null,
      fatal: c.check.fatal == null ? null : c.check.fatal + own.reduce((n, r) => n + (r.fatalPlus ?? 0), 0),
      soak: own.reduce((n, r) => n + (r.soak ?? 0), 0),
      base: stat + aid.weapon + mods.reduce((n, m) => n + m.value, 0) - dc,
      /* Failing this one is death whatever the margin (the last rolls of a
         Third Nightmare and beyond). */
      noWayOut: !!c.check && !!c.failure?.effects?.death };
  }

  /* The lowest face that passes, from 2 up; above 10, none does. */
  const needOf = (r, echoRoll) => Math.min(r.natWin, Math.max(2, r.least, -r.base - echoRoll));
  /* By how much a die passes (0 or more) or misses. */
  const marginFor = (r, d, echoRoll) => Math.min(d + r.base + echoRoll, r.least ? d - r.least : Infinity);

  /* The chance, 0 to 1, that a check succeeds (win) or kills (die), before
     anything is rolled. Exact: it counts every face. */
  function forecast(s, c) {
    if (!c.check) return null;
    const r = setup(s, c, rulesFor(s, c, true));
    /* Wounds count too: when a miss would cost more Vitality than is left,
       every miss kills, and nothing that stops the blow stops that. */
    const bleeds = wouldBleedOut(s, c);
    const guarded = r.proxy || r.survive || (isCombat(c) && (s.echoes?.length ?? 0) > 0);
    const faces = r.aid.echoDie || 1;
    let win = 0, die = 0, warned = 0;
    for (let d = 1; d <= 10; d++) {
      const p = !r.two ? 0.1 : r.best ? (2 * d - 1) / 100 : (21 - 2 * d) / 100;
      for (let e = 1; e <= faces; e++) {
        const m = marginFor(r, d, r.aid.echoDie ? e : 0);
        if (d > 1 && (m >= 0 || d >= r.natWin)) win += p / faces;
        else if (r.fatal != null && m <= -r.fatal) { if (!guarded) die += p / faces; else if (r.survive?.warning) warned += p / faces; }
      }
    }
    if (r.noWayOut || bleeds) die = 1 - win;
    if (r.noWayOut || bleeds) warned = 0;
    if (r.reroll) { die *= 1 - win; warned *= 1 - win; win += (1 - win) * win; }
    /* From how many points short a miss kills; null if it cannot. */
    const from = r.noWayOut || bleeds ? 1 : r.fatal == null || guarded ? null : Math.max(1, r.fatal);
    return { win, die, warned, from, bleeds, need: needOf(r, Math.floor(r.aid.echoDie / 2)), floored: r.least > 0 && r.base + faces > -r.least ? r.least : 0 };
  }
  const odds = (s, c) => forecast(s, c)?.win ?? null;

  /* What this choice would take that you do not have: true when its wounds
     (on a failure, or for certain if there is no roll) are more Vitality
     than you have left. The card says so. */
  function wouldBleedOut(s, c) {
    const r = c.check ? setup(s, c, rulesFor(s, c, true)) : null;
    if (r?.proxy) return false;
    let fx = c.check ? c.failure?.effects : c.effects;
    /* The most any rule adds to a wound is well under 10: skip the copy. */
    if (!fx || s.stats.vitality + (fx.stats?.vitality ?? 0) > 10) return false;
    fx = Hooks.reduce("branchFx", fx, JSON.parse(JSON.stringify(s)), { ok: c.check ? false : null, c, ev: eventOf(s), out: { notes: [], deltas: [] } });
    if (r) fx = soaked(s, fx, r.soak, !isCombat(c)).fx;
    return s.stats.vitality + (fx?.stats?.vitality ?? 0) < 1;
  }
  const eventOf = s => EVENTS.find(e => e.id === s.current);

  /* The throw comes first and is kept in s.thrown, so the UI can show a
     failed die and offer what could still take it back (arsenal.js) before
     anything has happened. choose() throws by itself when nobody asked. */
  function throwFor(s, ev, index) {
    if (s.thrown?.index === index && s.thrown.at === s.eventCount) return s.thrown;
    const c = ev.choices[index];
    if (!c.check) return null;
    return Rng.using(seedAt(s, "throw"), () => {
      const r = setup(s, c, rulesFor(s, c, true));
      const t = throwDie(r), echoRoll = r.aid.echoDie ? roll(r.aid.echoDie) : 0;
      const total = marginFor(r, t.die, echoRoll);
      return s.thrown = { index, at: s.eventCount, ...t, echoRoll, margin: total,
        ok: t.die > 1 && (total >= 0 || t.die >= r.natWin), rerolls: !!r.reroll,
        kills: r.noWayOut || wouldBleedOut(s, c) || r.fatal != null && !r.survive && !r.proxy && total <= -r.fatal && !(t.die > 1 && t.die >= r.natWin) };
    });
  }

  /* opts.late: a rule found after the throw (a held second throw). */
  function choose(s, ev, index, opts = {}) {
    throwFor(s, ev, index);
    return Rng.using(seedAt(s, "choose"), () => {
      const out = resolveChoice(s, ev, index, opts.late);
      if (out.text) out.text = told(out.text, s);
      Hooks.emit("choose", s, ev, ev.choices[index], out);
      return out;
    });
  }

  function throwDie(r) {
    const dice = r.two ? [roll(10), roll(10)] : [roll(10)];
    return { dice, die: r.best ? Math.max(...dice) : Math.min(...dice) };
  }

  function resolveChoice(s, ev, index, late) {
    const c = ev.choices[index];
    const out = { text: null, ok: null, deltas: [], notes: [] };
    const apply = (fx, ok) => {
      spared = !!out.ok;
      out.deltas.push(...applyEffects(s, fx && Hooks.reduce("branchFx", fx, s, { ok, c, ev, out })));
      spared = false;
    };

    if (c.check) {
      const rules = [...rulesFor(s, c, false), ...(late ? [late] : [])];
      const r = setup(s, c, rules);
      const first = s.thrown, echoRoll = first.echoRoll;
      s.thrown = null;
      let t = { dice: first.dice, die: first.die };
      const marginOf = d => marginFor(r, d, echoRoll);
      const passes = d => d > 1 && (marginOf(d) >= 0 || d >= r.natWin);   // a 1 always fails
      if (!passes(t.die) && r.reroll) {
        out.notes.push(`${r.reroll.label}: a ${t.die}, taken back and thrown again.`);
        t = throwDie(r);
      }
      const margin = marginOf(t.die);
      out.ok = passes(t.die);
      out.rollInfo = { die: t.die, dice: t.dice, stat: r.stat, dc: r.dc, need: needOf(r, echoRoll), usual: measured(s, c) ? null : hardOf(s, c), statId: c.check.stat, margin,
                       least: r.least, weapon: r.aid.weapon, echoDie: r.aid.echoDie, echoRoll, mods: r.mods,
                       proxy: r.proxy?.name ?? null };
      if (!out.ok && margin >= 0) out.notes.push("A 1 always fails.");
      if (out.ok && margin < 0) out.notes.push(`${rules.find(x => x.natWin === r.natWin).label}: a ${t.die} is enough.`);
      out.rules = rules;

      // A catastrophic miss is fatal. This is where the game's lethality lives.
      if (!out.ok && r.fatal != null && margin <= -r.fatal) {
        out.wouldKill = true;
        const shield = isCombat(c) && !r.proxy ? strongestEcho(s) : null;
        out.survivedBy = r.survive;
        if (r.survive) out.notes.push(r.survive.surviveText ?? `${r.survive.label}: it should have killed you.`);
        else if (r.proxy) { /* it was not you standing there */ }
        else if (shield) out.echoLost = shield;   // lost below, after the failure lands
        else {
          out.fatal = true;
          out.text = c.check.fatalText ?? "It goes as badly as it can go.";
          kill(s, c.check.fatalCause ?? out.text, c.check.fatalKind ?? "killed");
          for (const x of rules) x.spent?.(s, out);
          return out;
        }
      }
      const branch = out.ok ? c.success : c.failure;
      if (branch) {
        let fx = branch.effects;
        if (!out.ok && r.noWayOut) out.fatal = true;
        if (r.proxy) fx = byProxy(fx);
        else if (!out.ok && isCombat(c)) { const a = soaked(s, fx, r.soak); fx = a.fx; out.soaked = a.soak; }
        else if (r.soak) fx = soaked(s, fx, r.soak, true).fx;
        /* The scene was written for you. If something else went, it says how that went. */
        out.text = (r.proxy && Hooks.collect("proxyText", s, r.proxy, out)[0]) ?? branch.text ?? null;
        if (out.echoLost) out.text = goodbye(s, out.echoLost) + (out.text ? `\n\n${out.text}` : "");
        apply(fx, out.ok);
        if (s.dead && s.causeKind === "wounds") {
          out.fatal = out.bled = true;
          out.text = Hooks.reduce("bledOut", "It is not the worst wound you ever had. It is only the last one there was room for. You sit down against something, to get your breath, and you are still sitting there when they find you.", s, ev, c);
        }
      } else if (out.echoLost) {
        out.text = goodbye(s, out.echoLost);
      }
      for (const x of rules) x.spent?.(s, out);
      /* The Echo goes after the ordinary failure has landed, so its own
         stat bonus is never what kills you (loseEcho keeps Vitality >= 1). */
      if (out.echoLost && !s.dead) loseEcho(s, out.echoLost, out.deltas);
    }
    apply(c.effects, null);
    if (!c.check && c.text) out.text = c.text;   // a plain choice may narrate its outcome
    return out;
  }

  function choiceAvailable(s, c) { return meets(s, c.requires) && !choiceHidden(s, c); }
  const choiceHidden = (s, c) => Hooks.collect("hideChoice", s, c).some(Boolean);

  return {
    newRun, draw, choose, choiceAvailable, choiceHidden, applyEffects, harvest, ORIGINS: () => ORIGINS,
    checkAid, odds, forecast, throwFor, wouldBleedOut, rulesFor, loseEcho, isOffer, meets, inChapter, addYears: (s, y) => advance(s, y * DAYS_PER_YEAR, true), dcOf, BASE_STATS, clampStat, isCombat, weaponBonus, armorSoak, orgSize, migrate, AID,
    soulClass: s => CLASSES[s.soulClass ?? 0],
    maxClassFor,
    rank, years, lifeRemaining, lifespanYears, statDef, shown, eventText, told, era: eraOf,
    DAYS_PER_YEAR,
    eventById: id => EVENTS.find(e => e.id === id),
  };
})();
