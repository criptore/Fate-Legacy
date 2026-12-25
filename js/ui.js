/* =============================================================
   FATE LEGACY — UI
   Owns the DOM. Talks to Engine, never mutates state itself.
   ============================================================= */
(() => {
  const $ = id => document.getElementById(id);
  const el = {
    home:$("screen-home"), origin:$("screen-origin"), game:$("screen-game"), end:$("screen-end"),
    originList:$("origin-list"), originStats:$("origin-stats"), originPicked:$("origin-picked"),
    originDesc:$("origin-desc"), createExtra:$("create-extra"), btnBegin:$("btn-begin"),
    btnNew:$("btn-new"), btnContinue:$("btn-continue"), saveInfo:$("home-save-info"),
    hudVortex:$("hud-vortex"), hudAge:$("hud-age"), hudStats:$("hud-stats"),
    sbVortex:$("sb-vortex"), sbAge:$("sb-age"), sbRank:$("sb-rank"), sbSub:$("sb-sub"), sbPips:$("sb-pips"),
    sbStats:$("sb-stats"), sbLog:$("sb-log"),
    trialBar:$("trial-bar"), trialTier:$("trial-tier"), trialName:$("trial-name"), kicker:$("scene-kicker"),
    title:$("event-title"), text:$("event-text"), outcome:$("outcome"), choices:$("choices"), next:$("next"),
    chooseHead:$("choose-head"), chooseSub:$("choose-sub"),
    sheet:$("sheet"), sheetBody:$("sheet-body"),
    btnSheetClose:$("btn-sheet-close"), btnAgain:$("btn-again"),
    endRankName:$("end-rank-name"), endRankPips:$("end-rank-pips"), endAge:$("end-age"), endFigures:$("end-figures"),
    endTitle:$("end-title"), endCause:$("end-cause"), endRunes:$("end-runes"),
    endAchv:$("end-achv"), endStats:$("end-stats"), endExtra:$("end-extra"), homeExtra:$("home-extra"),
    linkBug:$("link-bug"), linkFeedback:$("link-feedback"),
    feedback:$("feedback"), fbTitle:$("fb-title"), fbLabel:$("fb-label"), fbText:$("fb-text"),
    fbSend:$("fb-send"), fbCancel:$("fb-cancel"),
    themeToggle:$("theme-toggle"),
    guide:$("guide"), guideStep:$("guide-step"), guideTitle:$("guide-title"), guideBody:$("guide-body"),
    guideDots:$("guide-dots"), guideSkip:$("guide-skip"), guideBack:$("guide-back"), guideNext:$("guide-next"),
  };

  const REPO_URL = "https://github.com/criptore/Fate-Legacy";

  let S = null;         // current run state
  let EV = null;        // event on screen

  /* ---------- rings ----------
     Each attribute is a ring gauge, filled to its value against what is
     high for the current rank (a 20 is a lot for a Sleeper and nothing for
     a Saint), so the rings stay readable all life long. Body and will burn
     red, the senses gold, the soul and the mind cobalt. */
  const RING_COLOR = {
    vitality:"var(--red)", willpower:"var(--red)", perception:"var(--gold)", essence:"var(--blue)",
    cunning:"var(--blue)", renown:"var(--gold)", tether:"var(--bone)",
  };
  const RING_TOP = [20, 36, 50, 75, 99, 99, 99];   // ~90th percentile per rank, tools/sim.js

  function ringHTML(def, value, size = "", rank = S ? S.rank : 0) {
    const v = Math.floor(value);
    const top = def.max && def.max < 99 ? def.max : RING_TOP[rank] ?? 99;
    const p = Math.max(0, Math.min(100, Math.round(v / top * 100)));
    return `<span class="ring ${size}" style="--p:${p}%;--c:${RING_COLOR[def.id] ?? "var(--red)"}"><b>${v}</b></span>`;
  }
  /* "VIT" -> "Vit": the small caps face draws the rest as small capitals. */
  const shortName = def => def.short[0] + def.short.slice(1).toLowerCase();
  /* A ring with its short name beside it: the header, the sidebar, the end. */
  function statHTML(def, value, size = "") {
    return `<span class="stat" title="${escape(def.name)} — ${escape(def.desc)}">${ringHTML(def, value, size)}<span class="stat-k">${escape(shortName(def))}</span></span>`;
  }

  /* A Flaw's mechanical price, spelled out. Player feedback: the poetic
     desc alone ("You move before you decide to. It has saved you twice...")
     can read like a skill rather than a curse. */
  function statBlock(stats) {
    return Object.entries(stats ?? {}).map(([id, v]) =>
      `${v > 0 ? "+" : "−"}${Math.abs(v)} ${Engine.statDef(id)?.name ?? id}`).join(", ");
  }
  function flawCost(f) { const b = statBlock(f.stats); return b ? `Cost: ${b}` : ""; }
  /* Shown only once the Flaw exists: that is when the Aspect's stats apply. */
  function aspectGift(a) { const b = statBlock(a.stats); return b && S && S.flaw ? ` Grants: ${b}.` : ""; }

  /* What a Memory or an Echo actually does (issue #8). Before this the Status
     page listed name, rank and flavour only, and a tester could not tell
     what owning one was for. The fight rules are in engine.js (checkAid). */
  const A = Engine.AID;
  const MEMORY_USE = {
    Weapon:  `+${A.weaponEach} on dangerous checks (up to +${A.weaponCap})`,
    Armor:   `takes ${A.soakEach} Vitality off a failed fight's damage`,
    Garment: `takes ${A.soakEach} Vitality off a failed fight's damage`,
  };
  function memoryEffect(id) {
    const m = MEMORIES[id];
    const use = Arsenal.memoryUse(id);
    return [statBlock(m.stats), MEMORY_USE[m.type], use && `use it: ${use[0].toLowerCase()}${use.slice(1)}`].filter(Boolean).join(" · ");
  }
  /* The Weaver's Weave devours the lineage you were born with. */
  function lineageBefore(st) {
    const b = st.lineageBefore && LINEAGES.find(l => l.id === st.lineageBefore);
    return b ? ` (It devoured: ${b.name}.)` : "";
  }

  /* Your organization (issue #10), on the Status page and, with what became
     of it, on the end screen. */
  const ORG_KIND = { company:"a company of Awakened", order:"an order", refuge:"a landing zone in the Dream Realm" };
  function orgLine(o) {
    if (!o) return "";
    if (o.gone) return `${o.name}, ${ORG_KIND[o.kind]}. Gone.`;
    return `${o.name}, ${ORG_KIND[o.kind]} · about ${(o.size * 100).toLocaleString()} people` +
      (o.sworn ? " · sworn to a Great Clan" : " · independent");
  }
  function orgEpilogue(o) {
    if (!o) return "";
    if (o.gone) return `${o.name} did not outlive you. It was gone before you were.`;
    if (o.sworn) return `${o.name} was folded into the clan it swore to within a generation. Its banner still hangs in their hall, under theirs.`;
    if (o.kind === "refuge") return `${o.name} outlived you. People who never learned your name were still landing there centuries later.`;
    if (o.size >= 6) return `${o.name} outlived you by centuries, and argued about what you would have wanted for every one of them.`;
    if (o.size >= 3) return `${o.name} held together for about a generation without you, then split three ways.`;
    return `${o.name} lasted a few years after you, then its last members joined other companies.`;
  }
  function echoEffect(id) {
    const e = ECHOES[id];
    return [statBlock(e.stats), e.bound ? `binds ${e.bound} Essence` : "", `strength ${Arsenal.powerOf(id)} when sent in your place`].filter(Boolean).join(" · ");
  }

  function renderPips(container, rankIndex) {
    let h = "";
    for (let i = 0; i < RANKS.length; i++) h += `<i class="${i <= rankIndex ? "on" : ""}"></i>`;
    container.innerHTML = h;
  }

  /* ---------- screens ---------- */
  function show(name) {
    for (const k of ["home","origin","game","end"]) el[k].hidden = (k !== name);
    document.body.classList.toggle("in-game", name === "game");
    if (name !== "game") document.body.classList.remove("in-trial");
    /* A screen switch is a new page as far as the reader is concerned.
       Without this, the end screen can appear scrolled halfway down —
       whatever position a long event happened to leave the page at —
       so a death can render with the rank badge and cause of death
       already scrolled out of view above the fold. */
    window.scrollTo(0, 0);
  }

  /* ---------- HUD ---------- */
  /* The rank as the Spell names you. Canon: you are an "Aspirant" until you
     pass the First Nightmare, a "Sleeper" until you return from the Dream
     Realm, and only then Awakened. All three are the Dormant soul rank. */
  function rankLabel(st = S) {
    const r = Engine.rank(st);
    if (st.rank === 0 && st.chapter === "aspirant") return "Aspirant";
    return r.common === r.name ? r.name : `${r.name} · ${r.common}`;
  }

  const TRIAL_TIER_NAME = { first:"First Nightmare", second:"Second Nightmare", third:"Third Nightmare", fourth:"Fourth Nightmare", fifth:"Fifth Nightmare", sixth:"Sixth Nightmare" };

  function renderHud() {
    const r = Engine.rank(S);
    document.body.dataset.rank = r.id;

    /* Age sits in the ring vortex; the lit part of the vortex is the
       lifespan still ahead of you. */
    const span = Engine.lifespanYears(S);
    const age = Engine.years(S);
    const life = (Engine.lifeRemaining(S) * 100).toFixed(1) + "%";
    const ageTitle = span == null ? `Age ${age.toLocaleString()} · unbound`
      : `Age ${age.toLocaleString()} of a ${span.toLocaleString()}-year lifespan`;
    for (const [v, a] of [[el.hudVortex, el.hudAge], [el.sbVortex, el.sbAge]]) {
      v.style.setProperty("--life", span == null ? "100%" : life);
      v.title = ageTitle;
      a.textContent = age.toLocaleString();
    }

    const hud = STATS.filter(d => d.hud);
    el.hudStats.innerHTML = hud.map(d => statHTML(d, S.stats[d.id] ?? 0)).join("");
    el.sbStats.innerHTML = hud.map(d => statHTML(d, S.stats[d.id] ?? 0, "ring-lg")).join("");
    el.sbRank.textContent = S.name ?? rankLabel();
    const origin = Engine.ORIGINS().find(o => o.id === S.origin);
    el.sbSub.textContent = (S.name ? `${r.common} · ` : "") + (span == null ? `Age ${age.toLocaleString()} · unbound`
      : `Age ${age.toLocaleString()} / ${span.toLocaleString()}`);
    el.sbSub.title = origin ? origin.name : "";
    renderPips(el.sbPips, S.rank);

    /* The last two lines of the chronicle (js/modules/chronicle.js). */
    const log = (S.chronicle ?? []).slice(-2);
    el.sbLog.innerHTML = log.length
      ? `<span class="label-sc">Last entries</span>` + log.map(e => `<span>Age ${e.y}. ${escape(e.t)}</span>`).join("")
      : "";

    /* Inside a Nightmare the page turns: fingerprint ground, red frame. */
    const trial = !S.dead && S.currentTrial;
    document.body.classList.toggle("in-trial", !!trial);
    el.trialBar.hidden = !trial;
    if (trial) {
      el.trialTier.textContent = TRIAL_TIER_NAME[trial.tier] ?? "Nightmare";
      el.trialName.textContent = trial.name;
    }
    el.kicker.textContent = trial
      ? `${TRIAL_TIER_NAME[trial.tier] ?? "Nightmare"} · ${trial.name}`
      : rankLabel();
  }

  /* ---------- stat hints ----------
     Player feedback: naming the rolled stat under every choice turns a
     decision into "press the button you're best at". Hidden by default, so
     you choose by what your character would do; the roll line after the
     choice still names the stat, so the system stays learnable. With hints
     on, each choice card names the attribute it rolls and the odds of
     passing ("your odds are written"). Flavour
     after a stat name ("Willpower. Years of it." -> "Years of it.") and
     non-stat hints (costs, warnings) are always kept.
     Display preference, kept outside the save like the theme. */
  const HINTS_KEY = "fatelegacy.statHints";
  let showStatHints = false;
  try { showStatHints = localStorage.getItem(HINTS_KEY) === "1"; } catch (e) {}

  /* With stat hints on, a fight also says what your Memories and Echoes
     will add before you commit to it. */
  function aidHint(c) {
    if (!showStatHints || !S) return "";
    const a = Engine.checkAid(S, c);
    const parts = [a.weapon ? `Weapon +${a.weapon}` : "", a.echoDie ? `Echo +d${a.echoDie}` : ""].filter(Boolean);
    return parts.length ? ` (${parts.join(", ")})` : "";
  }

  /* The hint with any stat name taken out: what is left is flavour or a
     warning, and is shown whatever the toggle says. */
  function flavourHint(c) {
    if (!c.hint) return "";
    // A bare stat name on an unchecked choice advertises what it pays out.
    if (!c.check) return STATS.some(d => d.name === c.hint) ? "" : c.hint;
    const name = Engine.statDef(c.check.stat)?.name;
    const names = [name, name && name.split(" ").pop()].filter(Boolean);   // "Soul Essence" / "Essence"
    for (const n of names) {
      if (c.hint === n) return "";
      if (c.hint.startsWith(n + ".")) return c.hint.slice(n.length + 1).trim();
    }
    return c.hint;
  }

  /* The card's top line: the attribute rolled, with hints on. */
  function statLine(c) {
    if (!showStatHints) return "";
    if (c.check) {
      const { need } = Engine.forecast(S, c);
      return `${Engine.statDef(c.check.stat)?.name ?? c.check.stat} ${Math.floor(S.stats[c.check.stat] ?? 0)}${aidHint(c)} · ${need > 10 ? "no face is enough" : `${need} or more`}`;
    }
    return STATS.some(d => d.name === c.hint) ? c.hint : "";
  }

  /* The odds of passing, with hints on (or for a character who can always
     read them). Everything passive or armed counts: Engine.forecast asks
     the same hooks the real roll will, without spending anything. */
  const seesOdds = () => showStatHints || Hooks.collect("seesOdds", S).some(Boolean);
  function oddsOf(c) {
    if (!c.check || !S || !seesOdds()) return "";
    return Math.round(Engine.forecast(S, c).win * 100) + "%";
  }

  /* What you have armed for this roll, card by card: shown whatever the
     hints toggle says, because it is the answer to "is this worth it?".
     Everything else that counts is under "What counts" (detailsOf). */
  const ruleLine = r => typeof r.show === "string" ? r.show : `${r.say ?? r.label}: ${signed(r.value)}`;
  function armedOf(c) {
    if (!c.check || !S) return "";
    return Engine.rulesFor(S, c, true).filter(r => r.show).map(ruleLine).join(". ");
  }
  function detailsOf(c) {
    if (!c.check || !S) return [];
    return [...cardNotes(c).filter(n => n.detail).map(n => n.detail),
      ...Engine.rulesFor(S, c, true).filter(r => r.value && !r.show && !r.noted).map(ruleLine)];
  }
  /* A choice that can end your life says so, always, and how likely that is
     in words. The number is for those who can read the odds. */
  const likely = p => p < 0.15 ? "it is not likely" : p < 0.35 ? "the risk is real" : p <= 0.5 ? "about as likely as not" : p < 0.8 ? "more likely than not" : "almost certainly";
  function dangerOf(c) {
    if (!S) return "";
    const { win, die, bleeds, warned } = c.check ? Engine.forecast(S, c) : { win: 1, die: 0 };
    const lines = [];
    if (c.check && win < 0.05) lines.push("Hopeless as you are now");
    else if (c.check && win <= 0.3) lines.push("A long shot");
    /* One figure, wounds included. */
    if (die) lines.push(`${bleeds ? "You are too badly hurt to survive a miss" : "Can kill you"}: ${seesOdds() ? `${Math.max(1, Math.round(die * 100))}%` : likely(die)}`);
    /* js/modules/close-call.js */
    if (warned) lines.push("A bad miss would half kill you, and the next one after it would finish the job");
    if (!c.check && Engine.wouldBleedOut(S, c)) lines.push("This would finish you: your wounds are too deep");
    return lines.map(t => `<span class="tarot-danger">${t}</span>`).join("");
  }
  const signed = v => `${v < 0 ? "−" : "+"}${Math.abs(v)}`;
  const cardNotes = c => S ? Hooks.collect("cardNote", S, c) : [];

  function syncHintToggles() {
    for (const b of document.querySelectorAll(".hint-toggle")) {
      b.textContent = `Stat hints: ${showStatHints ? "on" : "off"}`;
      b.setAttribute("aria-pressed", String(showStatHints));
    }
  }

  function toggleStatHints() {
    showStatHints = !showStatHints;
    try { localStorage.setItem(HINTS_KEY, showStatHints ? "1" : "0"); } catch (e) {}
    syncHintToggles();
    // Re-draw the open choices, but never a resolved event's outcome.
    if (EV && S && !S.dead && el.outcome.hidden && !el.game.hidden) renderEvent(EV);
  }
  for (const b of document.querySelectorAll(".hint-toggle")) b.onclick = toggleStatHints;
  syncHintToggles();

  /* ---------- event ----------
     The scene is a card; the choices are arched tarot cards, three across.
     The one you take turns red and stays up while the outcome is read. */
  function cardHTML(c) {
    const flav = flavourHint(c);
    if (!Engine.choiceAvailable(S, c)) {
      const why = Hooks.collect("lockNote", S, c)[0] ?? "Not open to you";
      return `<span class="tarot-stat"></span><span class="tarot-label">${escape(c.label)}</span><span class="tarot-lock">${escape(why)}</span><span class="tarot-odds"></span>`;
    }
    return `<span class="tarot-stat">${escape(statLine(c))}</span>
      <span class="tarot-label">${escape(Engine.told(c.label, S))}${flav ? `<span class="tarot-hint">${escape(flav)}</span>` : ""}</span>
      ${cardNotes(c).filter(n => !n.detail).map(n => `<span class="tarot-note">${escape(n)}</span>`).join("")}
      ${detailsOf(c).map(n => `<span class="tarot-note tarot-detail">${escape(n)}</span>`).join("")}
      <span class="tarot-armed">${escape(armedOf(c))}</span>
      ${dangerOf(c)}
      <span class="tarot-odds">${escape(oddsOf(c))}</span>`;
  }

  let redrawCards = () => {}, showDetails = false;
  addEventListener("fatelegacy:armed", () => redrawCards());

  function renderEvent(ev) {
    EV = ev;
    el.outcome.hidden = true;
    el.outcome.className = "outcome";
    el.next.innerHTML = "";
    el.chooseHead.hidden = false;
    el.chooseSub.hidden = !showStatHints;
    el.title.textContent = Engine.told(ev.title ?? "", S);
    el.text.textContent = Engine.eventText(S, ev) ?? "";
    el.choices.innerHTML = "";
    for (const node of Hooks.collect("choiceBar", S, ev)) el.choices.appendChild(node);

    const cards = document.createElement("div");
    cards.className = "cards";
    ev.choices.forEach((c, i) => {
      const ok = Engine.choiceAvailable(S, c);
      /* A choice written for one Aspect or Flaw is hidden from everyone else,
         not greyed out: there are fourteen of each, and a wall of other
         people's options would bury the ones that are yours. */
      const notMine = (c.requires?.aspect && !c.requires.aspect.includes(S.aspect)) ||
                      (c.requires?.flaw && !c.requires.flaw.includes(S.flaw)) ||
                      Engine.choiceHidden(S, c);
      if (notMine) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tarot";
      b.dataset.i = i;
      b.disabled = !ok;
      b.innerHTML = cardHTML(c);
      if (ok) b.onclick = () => resolve(i);
      cards.appendChild(b);
    });
    const n = cards.children.length;
    cards.dataset.n = n >= 5 ? 3 : n;
    el.choices.appendChild(cards);
    /* One tap for everything that adds to a roll or takes from it. */
    if (ev.choices.some(c => Engine.choiceAvailable(S, c) && detailsOf(c).length)) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "btn btn-ghost details-toggle";
      const paint = () => {
        cards.classList.toggle("more", showDetails);
        more.textContent = showDetails ? "Hide what counts" : "What counts on each roll";
        more.setAttribute("aria-expanded", String(showDetails));
      };
      more.onclick = () => { showDetails = !showDetails; paint(); };
      paint();
      el.choices.appendChild(more);
    }
    /* Arming anything changes what the cards promise: redraw them. */
    redrawCards = () => {
      for (const b of cards.querySelectorAll(".tarot")) b.innerHTML = cardHTML(ev.choices[b.dataset.i]);
      Save.write(S);
    };
    renderHud();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (S.thrown?.at === S.eventCount && ev.choices[S.thrown.index]) resolve(S.thrown.index);   // reloaded in mid-throw
  }

  /* The die has fallen on the wrong side, and you hold something that can
     throw it again: nothing has happened yet, so you are asked. The throw is
     saved, so reloading the page does not change it. */
  function askAgain(i, tools) {
    for (const b of el.choices.querySelectorAll(".tarot")) { b.disabled = true; b.classList.add(+b.dataset.i === i ? "picked" : "spent"); }
    for (const n of el.choices.querySelectorAll(".ability-bar, .details-toggle")) n.remove();
    const t = S.thrown;
    el.outcome.className = "outcome fail";
    el.outcome.innerHTML = `<div class="roll fail"><span class="vortex"><span class="vortex-core">${t.die}</span></span>
      <span class="roll-txt"><span class="roll-head">The die stops on ${t.die}</span>
      <span class="roll-line">${t.margin < 0 ? `You needed ${-t.margin} more.` : "A 1 always fails."}${t.kills ? " This one would kill you." : ""} You can still take it back.</span></span></div>`;
    el.outcome.hidden = false;
    el.next.innerHTML = "";
    const add = (label, cls, run) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.onclick = run; el.next.appendChild(b); };
    for (const x of tools) add(`Throw again: ${x.name}`, "btn btn-primary", () => resolve(i, x.use()));
    add("Let it stand", "btn", () => resolve(i, null));
    el.next.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* What the die had to show, everything counted, and behind a tap the sum
     that led there, in points of the die. */
  const needed = r => r.need > 10 ? "No face was high enough." : `You needed ${r.need} or more.`;
  function sumOf(r) {
    const name = escape(r.proxy ?? Engine.statDef(r.statId)?.name ?? r.statId), asked = r.dc - r.stat;
    const eased = v => v ? `${Math.abs(v)} ${v > 0 ? "easier" : "harder"}` : "no difference";
    return [
      r.usual == null ? `A last roll is measured against you: ${asked} on the die, before the rest.`
        : `For most people at your rank: ${r.usual} on the die.`,
      r.usual == null ? null : `${name} ${r.stat}: ${eased(r.usual - asked)}.`,
      r.weapon ? `Weapon: ${eased(r.weapon)}.` : null,
      r.echoDie ? `Your Echo, ${r.echoRoll} on a d${r.echoDie}: ${eased(r.echoRoll)}.` : null,
      ...(r.mods ?? []).filter(m => m.value).map(m => `${escape(m.label)}: ${eased(m.value)}.`),
      r.least && r.need === r.least ? `Nothing takes this one below ${r.least}.` : null,
    ].filter(Boolean).map(t => `<li>${t}</li>`).join("");
  }

  function resolve(i, late) {
    if (late === undefined && EV.choices[i].check) {
      Engine.throwFor(S, EV, i);
      const held = globalThis.Arsenal?.late(S, EV.choices[i]) ?? [];
      if (held.length) { Save.write(S); return askAgain(i, held); }
    }
    const out = Engine.choose(S, EV, i, { late });
    Save.write(S);

    /* The card you took stays, filled red; the others step back. */
    for (const b of el.choices.querySelectorAll(".tarot")) {
      b.disabled = true;
      b.onclick = null;
      b.classList.add(+b.dataset.i === i ? "picked" : "spent");
    }
    for (const n of el.choices.querySelectorAll(".ability-bar, .details-toggle")) n.remove();
    redrawCards = () => {};

    const parts = [];
    if (out.rollInfo) {
      const r = out.rollInfo;
      const name = Engine.statDef(r.statId)?.name ?? r.statId;
      parts.push(`<div class="roll${out.ok ? "" : " fail"}">
        <span class="vortex"><span class="vortex-core">${r.die}</span></span>
        <span class="roll-txt">
          <span class="roll-head">${escape(name)} · ${out.ok ? "success" : r.margin < 0 ? `missed by ${-r.margin}` : "failure"}${out.fatal ? ", and that kills" : ""}</span>
          <span class="roll-line">${r.dice?.length > 1 ? `${r.dice.join(" and ")} on the dice, ${r.die} kept` : `${r.die} on the die`}. ${needed(r)}</span>
          <details class="roll-sums"><summary>Why ${r.need > 10 ? "not" : r.need}?</summary><ul>${sumOf(r)}</ul></details>
        </span>
      </div>`);
      if (out.soaked) parts.push(`<div class="note">Armor took ${out.soaked} Vitality of it.</div>`);
    }
    for (const n of out.notes ?? []) parts.push(`<div class="note">${escape(n)}</div>`);
    if (out.text) parts.push(`<p class="outcome-text">${escape(out.text).replace(/\n/g, "<br>")}</p>`);
    /* One figure per attribute, in whole points. */
    const sums = {};
    for (const d of out.deltas) sums[d.id] = (sums[d.id] ?? 0) + d.d;
    const deltas = Object.entries(sums).map(([id, d]) => ({ id, d: Math.sign(d) * Math.round(Math.abs(d)) })).filter(d => d.d);
    if (deltas.length) {
      parts.push(`<div class="deltas">` + deltas.map(d => {
        const def = Engine.statDef(d.id);
        const v = d.d;
        return `<span class="delta ${d.d > 0 ? "up" : "down"}">${escape(def?.name ?? d.id)} ${d.d > 0 ? "+" : ""}${v}</span>`;
      }).join("") + `</div>`);
    }

    el.outcome.innerHTML = parts.join("");
    el.outcome.hidden = !parts.length;
    if (out.ok === false) el.outcome.classList.add("fail");

    el.next.innerHTML = "";
    const next = document.createElement("button");
    next.className = "btn btn-primary";
    next.textContent = S.dead ? "…" : "Continue";
    next.onclick = step;
    el.next.appendChild(next);
    if (EV.choices[i].effects?.awardFlaw) reveal(next, parts.join(""));
    renderHud();
    (el.outcome.hidden ? next : el.outcome).scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* What the First Nightmare made of you, in two pages: what you got, and
     what it costs. A column of numbers is no way to find out that your
     Aspect is Supreme, and five clicks in a row are no way either. */
  function reveal(next, rest) {
    const a = ASPECTS.find(x => x.id === S.aspect), f = FLAWS.find(x => x.id === S.flaw);
    const rule = t => t ? `<span class="reveal-rule">${escape(t)}</span>` : "";
    const line = (kicker, name, text, extra) => `<div class="reveal"><span class="reveal-kicker">${escape(kicker)}</span>
      <b class="reveal-name">${escape(name)}</b><span class="reveal-text">${escape(text ?? "")}</span>${extra ?? ""}</div>`;
    const cards = [
      (a ? line(`Your Aspect · ${S.aspectRank} rank`, a.name, `${a.desc} ${ASPECT_RANKS.find(r => r.id === S.aspectRank)?.note ?? ""}`, rule(globalThis.Natures?.aspect(a.id))) : "") + [
      ...S.memories.map(id => line("You kept a Memory", MEMORIES[id].name, MEMORIES[id].desc)),
      ...(S.echoes ?? []).map(id => line("Something followed you out", ECHOES[id].name, ECHOES[id].desc)),
      ].join(""),
      f && line("The price", f.name, f.desc, rule(globalThis.Natures?.flaw(f.id))),
    ].filter(Boolean);
    let shown = 0;
    const turn = () => {
      el.outcome.insertAdjacentHTML("beforeend", cards[shown++]);
      if (shown === cards.length) {
        el.outcome.insertAdjacentHTML("beforeend", rest.slice(rest.lastIndexOf('<div class="deltas">')));
        next.textContent = "Continue"; next.onclick = step;
      }
      el.outcome.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    el.outcome.innerHTML = ""; el.outcome.hidden = false;
    next.textContent = "Read on"; next.onclick = turn;
    turn();
  }

  function step() {
    if (S.dead) return over();
    const ev = Engine.draw(S);
    Save.write(S);
    if (!ev || S.dead) return over();
    renderEvent(ev);
  }

  /* The life is over, unless a module has something to say about it first
     (js/modules/anchor.js): a last question, answered on the same screen. */
  function over() {
    const ask = Hooks.collect("lastChance", S)[0];
    if (!ask) return afterwards();
    document.body.classList.remove("in-trial");
    el.trialBar.hidden = true;
    el.kicker.textContent = ask.kicker ?? "";
    el.title.textContent = ask.title;
    el.text.textContent = ask.text;
    el.outcome.hidden = true;
    el.next.innerHTML = "";
    el.chooseHead.hidden = false;
    el.chooseSub.hidden = true;
    el.choices.innerHTML = "";
    const cards = document.createElement("div");
    cards.className = "cards";
    cards.dataset.n = ask.choices.length;
    for (const c of ask.choices) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tarot";
      b.innerHTML = `<span class="tarot-stat"></span><span class="tarot-label">${escape(c.label)}</span><span class="tarot-note">${escape(c.note ?? "")}</span>`;
      b.onclick = () => {
        const back = c.run();          // the state to go on with, or nothing
        if (!back) return afterwards();
        S = back;
        Save.write(S);
        step();
      };
      cards.appendChild(b);
    }
    el.choices.appendChild(cards);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* One more page before the end card: what became of a few of the people
     in this life (js/modules/afterwards.js). */
  function afterwards() {
    const text = globalThis.Afterwards?.text(S);
    if (!text) return end();
    Save.write(S);
    document.body.classList.remove("in-trial");
    el.trialBar.hidden = true;
    el.kicker.textContent = "Afterwards";
    el.title.textContent = "What Became Of Them";
    el.text.textContent = text;
    el.outcome.hidden = true;
    el.chooseHead.hidden = true;
    el.choices.innerHTML = el.next.innerHTML = "";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-primary";
    b.textContent = "Close the book";
    b.onclick = end;
    el.next.appendChild(b);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- end ---------- */

  function buildAchievements() {
    const items = [];
    for (const t of S.trials ?? [])
      items.push({ name:`${Outlived.verb(t)}: ${t.name}`, desc:TRIAL_TIER_NAME[t.tier] ?? "Nightmare" });
    const AR = { Ascended:"far above the ordinary", Transcendent:"rare enough to be worth a clan's attention",
      Supreme:"vanishingly rare", Sacred:"a handful in recorded history",
      Divine:"canon knows of three holders, ever — greater potential, and an essence that drains as fast as it fills" };
    if (AR[S.aspectRank])
      items.push({ name:`${S.aspectRank}-Rank Aspect`, desc:`The Spell appraised the First Nightmare and ranked this Aspect ${AR[S.aspectRank]}.` });
    const lin0 = S.lineage && LINEAGES.find(l => l.id === S.lineage);
    if (lin0 && lin0.divine)
      items.push({ name:`Lineage of ${lin0.name}`, desc:"A divine lineage. Canon is explicit that this says nothing about your Aspect — and it did not." });
    if ((S.soulClass ?? 0) > 0) {
      const c = Engine.soulClass(S);
      items.push({ name:`${c.name} Class`, desc:`Formed ${c.cores} Soul Cores. Human souls are not meant to carry more than one.` });
    }
    for (const e of S.echoes ?? [])
      items.push({ name:`Echo: ${ECHOES[e].name}`, desc:ECHOES[e].desc });
    for (const [flag, a] of Object.entries(ACHIEVEMENTS))
      if (S.flags.includes(flag)) items.push(a);
    return items;
  }

  /* Pre-fills a GitHub "new issue" form with this run's details and opens it
     in a new tab. Nothing is transmitted until the player reviews it and
     clicks submit on GitHub's own page — this only builds a URL, it never
     talks to the GitHub API or holds any credential. That also means it
     needs the player to have (and log into) a GitHub account; there is no
     way to collect anonymous feedback from a static site without one. */
  function feedbackURL(kind, words) {
    const r = Engine.rank(S);
    const origin = Engine.ORIGINS().find(o => o.id === S.origin);
    const aspect = S.aspect && ASPECTS.find(a => a.id === S.aspect);
    const flaw = S.flaw && FLAWS.find(f => f.id === S.flaw);
    const lineage = S.lineage && LINEAGES.find(l => l.id === S.lineage);
    const lines = [
      `**${kind === "bug" ? "What happened" : "Thoughts"}**`,
      words + "\n",
      "---",
      `- Final rank: ${r.name} (${r.common})`,
      `- Cause: ${S.cause ?? "—"}`,
      `- Age at end: ${Engine.years(S)}`,
      `- Origin: ${origin ? origin.name : "—"}`,
      `- Aspect / Flaw: ${aspect ? aspect.name : "—"}${S.aspectRank ? ` (${S.aspectRank} rank)` : ""} / ${flaw ? flaw.name : "—"}`,
      `- Lineage: ${lineage ? lineage.name : "—"}`,
      ...(S.org ? [`- Organization: ${orgLine(S.org)}`] : []),
      `- Class: ${Engine.soulClass(S).name} (${Engine.soulClass(S).cores} cores), ${Math.round(S.fragments ?? 0)} fragments`,
      `- Echoes: ${(S.echoes ?? []).map(e => ECHOES[e].name).join(", ") || "none"}`,
      `- Decisions made: ${S.eventCount ?? S.history.length}`,
      kind === "bug" ? `- Browser: ${navigator.userAgent}` : null,
    ].filter(Boolean).join("\n");
    const first = words.split("\n")[0];
    const title = (kind === "bug" ? "[Bug] " : "[Feedback] ") + (first.length > 70 ? first.slice(0, 67) + "..." : first);
    const params = new URLSearchParams({ labels: kind, title, body: lines });
    return `${REPO_URL}/issues/new?${params.toString()}`;
  }

  /* Asked for here, before GitHub opens. The pre-filled issue used to carry a
     placeholder line instead, and people submitted it as it was, so reports
     arrived with a full life summary and no message (issue #51). */
  const MIN_WORDS = 10;   // characters; enough to rule out an empty report
  let feedbackKind = "feedback";
  function openFeedback(kind) {
    feedbackKind = kind;
    el.fbTitle.textContent = kind === "bug" ? "Report a bug" : "Leave feedback";
    el.fbLabel.textContent = kind === "bug" ? "What did you expect, and what happened instead?"
      : "What worked, what didn't, what would you want more of?";
    el.fbSend.disabled = el.fbText.value.trim().length < MIN_WORDS;
    el.feedback.hidden = false;
    el.fbText.focus();
  }
  const closeFeedback = () => { el.feedback.hidden = true; };
  el.fbText.oninput = () => { el.fbSend.disabled = el.fbText.value.trim().length < MIN_WORDS; };
  el.fbSend.onclick = () => {
    const words = el.fbText.value.trim();
    if (words.length < MIN_WORDS) return;
    window.open(feedbackURL(feedbackKind, words), "_blank", "noopener");
    el.fbText.value = "";
    closeFeedback();
  };
  el.fbCancel.onclick = closeFeedback;
  el.feedback.onclick = e => { if (e.target === el.feedback) closeFeedback(); };
  addEventListener("keydown", e => { if (e.key === "Escape" && !el.feedback.hidden) closeFeedback(); });
  el.linkBug.onclick = () => openFeedback("bug");
  el.linkFeedback.onclick = () => openFeedback("feedback");

  const ORDINAL = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"];
  const NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

  function end() {
    show("end");
    const r = Engine.rank(S);
    track(`life-end/${S.rank === 0 && S.chapter === "aspirant" ? "aspirant" : r.id}`, "Life ended");
    const KIND = { nightmare:"Died in a Nightmare", gate:"Died at a Gate", dream_realm:"Died in the Dream Realm",
      hollow:"Hollow", lost:"Lost", murdered:"Murdered", war:"Killed in the war of the Domains",
      chain:"Killed by the Chain of Nightmares", age:"Died of the years", wounds:"Died of wounds",
      ascension:"Unmade on the Path", laid_down:"Walked away" };
    const finalRankLabel = rankLabel();
    el.endRankName.textContent = S.name ? `${S.name} · ${finalRankLabel}` : finalRankLabel;
    renderPips(el.endRankPips, S.rank);
    el.endTitle.textContent = Hooks.reduce("endTitle", KIND[S.causeKind] ?? `Died ${r.common}`, S);
    const born = S.chronicle?.[0]?.y;
    const age = Engine.years(S).toLocaleString();
    el.endAge.textContent = `${born != null && born !== Engine.years(S) ? `Age ${born} to ${age}` : `Age ${age}`} · ${r.name}, ${ORDINAL[S.rank] ?? S.rank + 1} of ${NUMBER[RANKS.length] ?? RANKS.length} ranks`;
    el.endCause.textContent = S.cause ?? "The story ends here.";

    const figures = [
      [(S.trials ?? []).length, "Nightmares"],
      [S.memories.length, "Memories"],
      [(S.echoes ?? []).length, "Echoes"],
      [S.eventCount ?? S.history.length, "Decisions"],
    ];
    el.endFigures.innerHTML = figures.map(([v, k]) => `<div><b>${v}</b><span>${k}</span></div>`).join("");
    el.endRunes.innerHTML = STATS.map(d => statHTML(d, S.stats[d.id] ?? 0, "ring-lg")).join("");

    const aspect = S.aspect && ASPECTS.find(a => a.id === S.aspect);
    const achievements = buildAchievements();
    el.endAchv.innerHTML = achievements.length
      ? achievements.map(a => `<div class="achv-chip"><b>${escape(a.name)}</b><span>${escape(a.desc)}</span></div>`).join("")
      : `<p class="achv-empty">No notable feats. A life can be that too, and most of them are.</p>`;

    const origin = Engine.ORIGINS().find(o => o.id === S.origin);
    const flaw = S.flaw ? FLAWS.find(f => f.id === S.flaw) : null;
    const lineage = S.lineage ? LINEAGES.find(l => l.id === S.lineage) : null;
    const tiles = [
      ["Age at death", Engine.years(S).toLocaleString() + " years"],
      ["Final rank", S.rank === 0 && S.chapter === "aspirant" ? "Aspirant (never Awakened)" : `${r.name} (${r.common})`],
      ["Born", origin ? origin.name : "—"],
      ["Decisions made", S.eventCount ?? S.history.length],
      ["Soul fragments", Math.round(S.fragments ?? 0).toLocaleString()],
      ["Solstice region", S.region ?? "Never reached"],
      ["Soul Cores", `${Engine.soulClass(S).name} · ${Engine.soulClass(S).cores}`],
      ["Aspect", aspect ? `${aspect.name}${S.aspectRank ? ` · ${S.aspectRank} rank` : ""} — ${aspect.desc}${aspectGift(aspect)}` : "—", "wide"],
      ["Flaw", flaw ? `${flaw.name} — ${flaw.desc} ${flawCost(flaw)}.` : "Never paid for", "wide"],
      ["Lineage", lineage ? `${lineage.name}${lineage.divine ? " · divine" : ""} — ${lineage.desc}${lineageBefore(S)}` : "—", "wide"],
      ["Memories", S.memories.length
        ? S.memories.map(m => `${MEMORIES[m].name} (${MEMORIES[m].rank} ${MEMORIES[m].type}: ${memoryEffect(m)})`).join("; ") : "None", "wide"],
      ["Echoes", (S.echoes ?? []).length
        ? S.echoes.map(e => `${ECHOES[e].name} (${ECHOES[e].rank}: ${echoEffect(e)})`).join("; ") : "None bound", "wide"],
      ...(S.echoesLost ? [["Echoes lost", `${S.echoesLost} died in your place`]] : []),
      ...(S.org ? [["Your organization", orgEpilogue(S.org), "wide"]] : []),
      ...Hooks.collect("endTiles", S),
    ];
    el.endStats.innerHTML = tiles.map(([k, v, wide]) =>
      `<div class="stat-tile${wide ? " wide" : ""}"><b>${escape(k)}</b><span>${escape(String(v))}</span></div>`).join("");
    el.endExtra.innerHTML = "";
    for (const node of [...Hooks.collect("endExtraTop", S), ...Hooks.collect("endExtra", S)]) el.endExtra.appendChild(node);

    Save.clear();
  }

  /* ---------- status sheet ----------
     One builder, two places: the Status sheet (phones, tablets) and, on a
     wide screen, a panel pinned to the left of the story that stays up to
     date after every choice (issue #45: that space was empty). */
  function sheetHTML() {
    const r = Engine.rank(S);
    const a = S.aspect && ASPECTS.find(x => x.id === S.aspect);
    const f = S.flaw && FLAWS.find(x => x.id === S.flaw);
    const line = (k, v) => `<div class="sheet-line"><span>${escape(k)}</span><span>${escape(v)}</span></div>`;
    const org = Engine.ORIGINS().find(o => o.id === S.origin);
    const cl = Engine.soulClass(S);
    const span = Engine.lifespanYears(S);

    /* Left: who you are. */
    let id = `<section class="fiche-id">
      <div class="fiche-visual" aria-hidden="true"></div>
      <h2 class="fiche-name">${escape(S.name ?? rankLabel())}</h2>
      <span class="fiche-sub">${S.name ? escape(rankLabel()) + " · " : ""}Age ${Engine.years(S).toLocaleString()}${org ? ` · ${escape(org.name)}` : ""}</span>
      <p class="fiche-note">${span == null ? "No natural lifespan." : `A natural lifespan of ${span.toLocaleString()} years.`}
        ${escape(cl.name)} Class, ${cl.cores} Soul Core${cl.cores > 1 ? "s" : ""}.</p>
    </section>`;

    /* Middle: attributes as rings, then the Aspect and its Flaw. */
    let nature = `<section class="fiche-col"><h3 class="section-title">Attributes</h3>`;
    nature += STATS.map(d => `<div class="nature-row">${ringHTML(d, S.stats[d.id] ?? 0, "ring-xl")}
      <span><span class="nature-k">${escape(d.name)}</span><span class="nature-note">${escape(d.desc)}</span></span></div>`).join("");
    nature += `<div class="fiche-pair">
      <div class="fiche-box"><span class="kicker">Aspect${S.aspectRank && S.aspectRank !== "Dormant" ? ` · ${escape(S.aspectRank)} rank` : ""}</span>
        <b>${a ? escape(a.name) : "—"}</b><span>${a ? escape(a.desc + aspectGift(a)) : "Not yet Awakened"}</span>${a && f ? `<span class="fiche-rule">${escape(Natures.aspect(a.id))}</span>` : ""}</div>
      <div class="fiche-box price"><span class="kicker">Flaw</span>
        <b>${f ? escape(f.name) : "—"}</b><span>${f ? escape(`${f.desc} ${flawCost(f)}.`) : "Not yet Awakened"}</span>${f ? `<span class="fiche-rule">${escape(Natures.flaw(f.id))}</span>` : ""}</div>
    </div></section>`;

    /* Right: what you carry, then the rest of the page. */
    let carry = `<section class="fiche-col"><h3 class="section-title">Memories</h3>`;
    carry += S.memories.length ? S.memories.map(m => {
      const M = MEMORIES[m];
      const c = M.type === "Weapon" || M.type === "Armor" || M.type === "Garment" ? "var(--red)" : "var(--gold)";
      return `<div class="relic" style="--c:${c}"><i></i><span><b>${escape(M.name)}</b><span>${escape(`${M.rank} ${M.type}. ${M.desc} ${memoryEffect(m)}.`)}</span></span></div>`;
    }).join("") : `<p class="fiche-empty">None yet.</p>`;
    carry += `<h3 class="section-title">Echoes</h3>`;
    if (S.echoes && S.echoes.length) {
      carry += `<p class="sheet-note">An Echo fights beside you: +d${A.echoDie} on dangerous checks. If a fight would kill you, your strongest Echo dies in your place instead. You can also send one to fight instead of you.</p>`;
      carry += S.echoes.map(e => `<div class="relic echo"><i></i><span><b>${escape(ECHOES[e].name)} · ${escape(ECHOES[e].rank)}</b><span>${escape(`${ECHOES[e].desc} ${echoEffect(e)}.`)}</span></span></div>`).join("");
    } else carry += `<p class="fiche-empty">None bound.</p>`;

    let h = line("Soul Rank", `${r.name} · ${r.common}`);
    h += line("Age", `${Engine.years(S).toLocaleString()}`);
    h += line("Natural lifespan", r.lifespan == null ? "None" : `${r.lifespan.toLocaleString()} years`);
    if (org) h += line("Born", org.name);
    if (S.aspectRank) h += line("Spell's appraisal", `${S.aspectRank}-rank Aspect`);
    h += line("Class", `${cl.name} · ${cl.cores} Soul Core${cl.cores > 1 ? "s" : ""}`);
    h += line("Soul fragments", Math.round(S.fragments ?? 0).toLocaleString());
    if (S.region) h += line("Solstice", S.region);
    const l = S.lineage && LINEAGES.find(x => x.id === S.lineage);
    h += `<div class="sheet-section">Lineage</div>`;
    h += l ? line(l.name + (l.divine ? " (divine)" : ""), l.desc + lineageBefore(S)) : line("—", "None");
    if (S.org) {
      h += `<div class="sheet-section">Your organization</div>`;
      h += line(S.org.name, orgLine(S.org));
    }
    h += Hooks.collect("sheet", S).join("");
    carry += `<div class="sheet-section">The Spell's record</div>${h}</section>`;

    return `<div class="fiche">${id}${nature}${carry}</div>`;
  }

  const navButtons = () => document.querySelectorAll(".sb-nav button, .tabbar button");
  function markNav(which) {
    for (const b of navButtons()) {
      const on = (b.dataset.open ?? "story") === which;
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    }
  }

  function openSheet() {
    el.sheetBody.innerHTML = sheetHTML();
    el.sheet.hidden = false;
    el.sheet.querySelector(".sheet").scrollTop = 0;
    markNav("sheet");
  }
  function closeSheet() {
    el.sheet.hidden = true;
    markNav("story");
  }

  /* ---------- guide ----------
     First-launch primer, asked for in player feedback: the stat system was
     liked but hard to read. Shown once (flag kept outside the save, like the
     theme, so finishing or abandoning a life never re-triggers it) and
     reopenable from Home and the in-game toolbar. Stat and rank text is
     generated from STATS/RANKS so the guide cannot drift from the data. */
  const GUIDE_KEY = "fatelegacy.guideSeen";
  const GUIDE = [
    { title:"The Spell chose you", body:() => `
      <p>You have been infected by the Nightmare Spell. Until you survive your
      <b>First Nightmare</b> you are only an <em>Aspirant</em>.</p>
      <p>Each game is <b>one life</b>. Survive, Awaken, and climb the
      <b>Soul Ranks</b> for as long as you can — most lives end early, and
      that is part of the story.</p>
      <p>Your <b>Origin</b> is the difficulty setting: the Outskirts are hard,
      a Great Clan is gentle. You also choose a name, spend four points, and may
      keep an <b>Anchor</b>: one way back to the threshold of a Nightmare that
      killed you.</p>` },
    { title:"Choices and rolls", body:() => `
      <p>Every event offers choices. Some are plain decisions; others are
      <b>checks</b> against one of your attributes. By default the game
      doesn't tell you which: pick what your character would do, and judge
      from the situation.</p>
      <p class="guide-formula">One ten-sided die, and a number to reach</p>
      <p>Each rank has its own level. The further an attribute is above it, the
      lower the number you need; the further below, the higher. So what you raise
      gets easy, and what you neglect gets dangerous. A 1 always fails.
      Afterwards you see the die and the number, and <b>Why</b> shows the sum.</p>
      <p>If a miss can kill you, the card says so before you choose. Outside
      Nightmares the first one only half kills you. The second one doesn't stop
      there.</p>
      <p>Prefer to see the attribute and your odds before choosing? Turn on
      <b>Stat hints</b> from the home screen or the Status page: each card then
      shows what it rolls, the number you need and its chance of success.</p>
      <p>Greyed-out choices say what would have opened them. Duties get harder
      with your rank, and with the years you've lived.</p>` },
    { title:"What you have at hand", body:() => `
      <p>Above the choices, a bar holds what you can spend on a roll. Tap one
      thing to ready it: each card then shows what it changes. It is only used up
      when you roll. If you hold something that throws a failed roll again, you
      are asked after the miss.</p>
      <p><b>Abilities</b> cost Essence and work best on your Aspect's own
      attributes. <b>Memories</b> each do one thing, then rest for a few
      decisions. An <b>Echo</b> can go in your place: you take no wounds, and if
      it goes badly, you lose the Echo.</p>
      <p>Inside a Nightmare, every roll you win or lose moves the last one. And
      wounds take several scenes to close, so arrive in one piece.</p>` },
    { title:"Your attributes", body:() => `
      <p>Your attributes, as the Spell writes them. Each ring fills as the
      number grows, measured against what counts as high for your rank.
      Changes appear in gold or red after each choice.</p>
      <div class="guide-runes">${STATS.map(d => `
        <div class="guide-rune">
          ${ringHTML(d, Engine.BASE_STATS[d.id] ?? 0, "", 0)}
          <span><b>${escape(d.name)}</b> <span class="guide-code">${escape(d.short)}</span><br>${escape(d.desc)}</span>
        </div>`).join("")}
      </div>
      <p class="guide-note">The top of the screen shows ${STATS.filter(d => d.hud).map(d => escape(d.short)).join(", ")}.
      <b>Status</b> shows all of them, and what each one means.</p>` },
    { title:"Rank, lifespan, Aspect", body:() => `
      <p>Your <b>Soul Rank</b> is written above each scene, and its dots sit on
      the Status page: ${RANKS.map(r => escape(r.common)).join(" → ")}.</p>
      <p>The red <b>vortex</b> around your age is your lifespan: the part
      still lit is what you have left. Each rank lives far longer, but years
      pass faster the higher you climb, and your <b>Tether</b> to the waking
      world thins.</p>
      <p>You carry an <b>Aspect</b> (your power) from the start; survive the
      First Nightmare and the Spell adds a <b>Flaw</b>, its price: a permanent
      penalty to some attributes, shaped by how you played. Each has a rule of its own. Status shows both.
      Later you may gain Memories, Echoes, and more Soul Cores.</p>
      <p><b>Memories</b> give permanent bonuses; in a fight a Weapon also helps
      your roll and Armor softens a failed one. An <b>Echo</b> gives bonuses,
      fights beside you (+d${Engine.AID.echoDie} in a fight), and dies in your place once if
      a fight would kill you. Status lists exactly what each one gives.</p>` },
    { title:"Status, saves, the end", body:() => `
      <p><b>Status</b> (bottom of the screen, or left on a computer) opens your full Spell status page:
      Aspect, Flaw, Lineage, Memories, Echoes.</p>
      <p>The game <b>saves automatically</b> after every choice — close the tab
      and <i>Continue</i> from the home screen.</p>
      <p>When the life ends you'll see how far you got, what you achieved, and
      links to report a bug or leave feedback. Then begin again: every life
      draws a different Nightmare, Aspect and fate, in a world that remembers the
      ones before.</p>
      <p>The <b>life of the day</b>, on the home screen, is the same for everyone.
      Compare your choices with a friend's.</p>
      <p class="guide-note">This guide is always available from <b>Guide</b> in the
      toolbar or <b>How to play</b> on the home screen.</p>` },
  ];
  let guidePage = 0;

  function renderGuide() {
    const p = GUIDE[guidePage], last = guidePage === GUIDE.length - 1;
    el.guideStep.textContent = `How to play · ${guidePage + 1} / ${GUIDE.length}`;
    el.guideTitle.textContent = p.title;
    el.guideBody.innerHTML = p.body();
    el.guideDots.innerHTML = GUIDE.map((_, i) => `<i class="${i === guidePage ? "on" : ""}"></i>`).join("");
    el.guideBack.hidden = guidePage === 0;
    el.guideSkip.hidden = last;
    el.guideNext.textContent = last ? "Begin" : "Next";
    el.guideBody.scrollTop = 0;
    el.guide.querySelector(".sheet").scrollTop = 0;
  }

  function openGuide() {
    guidePage = 0;
    renderGuide();
    el.guide.hidden = false;
    el.guideNext.focus();
  }

  function closeGuide() {
    el.guide.hidden = true;
    try { localStorage.setItem(GUIDE_KEY, "1"); } catch (e) {}
  }

  el.guideNext.onclick = () => {
    if (guidePage === GUIDE.length - 1) return closeGuide();
    guidePage++; renderGuide();
  };
  el.guideBack.onclick = () => { if (guidePage > 0) { guidePage--; renderGuide(); } };
  el.guideSkip.onclick = closeGuide;
  el.guide.onclick = e => { if (e.target === el.guide) closeGuide(); };
  addEventListener("keydown", e => {
    if (el.guide.hidden) return;
    if (e.key === "Escape") closeGuide();
    else if (e.key === "ArrowRight") el.guideNext.click();
    else if (e.key === "ArrowLeft") el.guideBack.click();
  });
  $("btn-guide-home").onclick = openGuide;
  $("btn-guide-game").onclick = openGuide;

  /* ---------- boot ----------
     A new life: the Origins as arched cards, and beside them the nature
     the chosen one gives you. Pick a card, then begin. */
  const ORIGIN_TAG = { outskirts:"Hard", evacuee:"Hard", citadel:"Fair", sworn_house:"Gentle", clan:"Gentle" };
  let picked = null;

  function originStats(o) {
    const st = { ...Engine.BASE_STATS };
    for (const [id, d] of Object.entries(o.stats ?? {})) st[id] = Math.max(0, (st[id] ?? 0) + d);
    return st;
  }

  function pickOrigin(id) {
    picked = Engine.ORIGINS().find(o => o.id === id) ?? Engine.ORIGINS()[0];
    for (const b of el.originList.children) {
      const on = b.dataset.id === picked.id;
      b.classList.toggle("picked", on);
      b.setAttribute("aria-pressed", String(on));
    }
    const st = originStats(picked);
    const shown = STATS.filter(d => d.id !== "tether" && (st[d.id] || picked.stats?.[d.id]));
    el.originStats.innerHTML = shown.map(d => {
      const m = picked.stats?.[d.id] ?? 0;
      return `<div class="nature-row">${ringHTML(d, st[d.id], "ring-xl", 0)}
        <span><span class="nature-k">${escape(d.name)}${m ? `<span class="nature-mod${m < 0 ? " down" : ""}">${m > 0 ? "+" : "−"}${Math.abs(m)}</span>` : ""}</span>
        <span class="nature-note">${escape(d.desc)}</span></span></div>`;
    }).join("");
    Hooks.emit("originPicked", picked);
    el.originPicked.textContent = picked.name;
    el.originDesc.textContent = picked.desc;
  }

  function chooseOrigin() {
    show("origin");
    el.originList.innerHTML = "";
    for (const o of Engine.ORIGINS()) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tarot";
      b.dataset.id = o.id;
      const short = o.desc.split(/(?<=\.)\s/)[0];
      b.innerHTML = `<span class="tarot-stat">${escape(ORIGIN_TAG[o.id] ?? "")}</span>
        <span class="tarot-name">${escape(o.name)}</span>
        <span class="tarot-text">${escape(short)}</span>`;
      b.onclick = () => pickOrigin(o.id);
      b.ondblclick = () => startNew(o.id);
      el.originList.appendChild(b);
    }
    el.createExtra.innerHTML = "";
    for (const node of Hooks.collect("create")) el.createExtra.appendChild(node);
    pickOrigin(picked?.id ?? "citadel");
  }
  el.btnBegin.onclick = () => startNew(picked.id);

  /* Anonymous event counts for the visit counter in index.html. Optional by
     design: blocked, offline or on localhost, window.goatcounter is missing
     or ignores it, and nothing here may ever break the game. */
  function track(path, title) {
    try { window.goatcounter?.count?.({ path, title: title ?? path, event: true }); } catch (e) {}
  }

  function startNew(originId, opts) {
    S = Engine.newRun(originId, opts ?? Hooks.reduce("birth", {}, originId));
    track(`life-start/${S.seed ? "daily" : originId}`, "Life started");
    show("game");
    step();
  }

  /* For modules with their own way in (js/modules/daily.js). */
  addEventListener("fatelegacy:begin", e => {
    if (Save.read() && !confirm("Start a new life? Your current one is lost.")) return;
    startNew(e.detail.origin, e.detail.opts);
  });

  function resume(state) {
    S = Engine.migrate(state);
    show("game");
    if (S.dead) return over();
    const ev = S.current && Engine.eventById(S.current);
    if (ev) renderEvent(ev); else step();
  }

  function escape(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  }

  el.btnNew.onclick = () => {
    if (Save.read() && !confirm("Start a new life? Your current one is lost.")) return;
    chooseOrigin();
  };
  el.btnAgain.onclick = chooseOrigin;
  el.btnSheetClose.onclick = closeSheet;
  el.sheet.onclick = e => { if (e.target === el.sheet) closeSheet(); };
  addEventListener("keydown", e => { if (e.key === "Escape" && !el.sheet.hidden) closeSheet(); });
  function quit() {
    if (S?.dead && Save.read()) { closeSheet(); return end(); }
    if (!S || S.dead) { closeSheet(); Save.clear(); show("home"); return boot(); }
    if (!confirm("End this life here? It keeps its end page, its card and its place in the Hall.")) return;
    closeSheet();
    Farewell.layDown(S);
    Save.write(S);
    end();
  }
  /* The phone tab bar and the desktop sidebar carry the same four entries. */
  for (const b of navButtons()) b.onclick = () => {
    const what = b.dataset.open;
    if (what === "sheet") openSheet();
    else if (what === "guide") openGuide();
    else if (what === "quit") quit();
    else closeSheet();
  };
  el.hudVortex.onclick = openSheet;

  /* Day mode. Persisted separately from the save — it is a display
     preference, not part of any life. Set in <head> too, so the very
     first paint already matches (see index.html), and re-applied here so
     the toggle works instantly without a reload. */
  function applyTheme(light) {
    document.documentElement.dataset.theme = light ? "light" : "";
    document.querySelector('meta[name="theme-color"]').content = light ? "#e4d8b4" : "#0b0a09";
    el.themeToggle.textContent = light ? "☀" : "☾";
    for (const b of document.querySelectorAll(".theme-switch")) {
      b.textContent = `Day mode: ${light ? "on" : "off"}`;
      b.setAttribute("aria-pressed", String(light));
    }
    try { localStorage.setItem("fatelegacy.theme", light ? "light" : "dark"); } catch (e) {}
  }
  const flipTheme = () => applyTheme(document.documentElement.dataset.theme !== "light");
  el.themeToggle.onclick = flipTheme;
  for (const b of document.querySelectorAll(".theme-switch")) b.onclick = flipTheme;
  applyTheme(document.documentElement.dataset.theme === "light");

  /* Flush on the way out — mobile users leave by switching tabs. */
  addEventListener("visibilitychange", () => { if (document.hidden && S && !S.dead) Save.write(S); });
  addEventListener("beforeunload", () => { if (S && !S.dead) Save.write(S); });

  function boot() {
    const box = Save.read();
    /* The save is only cleared by the end page. A dead life still in it means
       the tab was closed before that page: Continue goes on to it. */
    if (box?.state) {
      el.btnContinue.hidden = false;
      el.btnContinue.onclick = () => resume(box.state);
      const r = RANKS[box.state.rank];
      if (box.state.dead) {
        el.saveInfo.textContent = `${box.state.name ? `${box.state.name}'s` : "This"} life is over. You haven't seen its last page yet.`;
        return;
      }
      el.saveInfo.textContent = `${box.state.name ? `${box.state.name}: a` : "A"} life in progress. ${r.common}, age ${Math.floor(box.state.ageDays / Engine.DAYS_PER_YEAR).toLocaleString()}.`;
    } else {
      el.btnContinue.hidden = true;
      el.saveInfo.textContent = "";
    }
  }
  boot();
  Hooks.emit("home", el.homeExtra);

  let guideSeen = false;
  try { guideSeen = localStorage.getItem(GUIDE_KEY) === "1"; } catch (e) {}
  if (!guideSeen) openGuide();
})();
