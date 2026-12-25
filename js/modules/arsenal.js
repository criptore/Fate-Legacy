/* =============================================================
   MODULE — WHAT YOU HAVE AT HAND
   One bar above the choices for everything you can spend on a
   roll: Gift Powers, Relics, Thralls, signs. You arm one
   thing at a time; the choice cards then show what it changes,
   and it is paid for when the roll is made.

   Other modules add to it with Arsenal.add(s => [tool, ...]):
     id     unique; kept in s.armed while armed
     group  the tab it sits under
     name, meta(ev)   what the button says (meta may depend on the event)
     why    set when it cannot be used now: shown instead of meta
     fits(c)          whether it does anything for this choice
     rule(c, peek)    the roll rule (see "roll rules" in engine.js);
                      with peek true it must not change anything

   Relics: each type does one thing, then rests for a number of
   decisions. Thralls: one can be sent in your place. It rolls with
   its own strength, you take no wounds and learn nothing, and a
   miss that would have killed you destroys it instead.
   See docs/content/arsenal.md.
   ============================================================= */
(() => {
  const providers = [];
  const tools = s => providers.flatMap(p => p(s) ?? []);
  const armedTool = s => s.armed ? tools(s).find(t => t.id === s.armed && !t.why) : null;

  Hooks.on("draw", s => { s.armed = null; });

  Hooks.on("rollRules", (s, c, peek) => {
    const t = armedTool(s);
    if (!t || !t.fits(c)) return null;
    const rule = t.rule(c, peek);
    if (!peek) s.armed = null;
    return rule && { label: t.name, show: true, ...rule };
  });

  /* Paying for nothing: said before, not found out after. */
  Hooks.on("cardNote", (s, c) => {
    const t = c.check && armedTool(s);
    if (!t || !t.fits(c) || !t.rule(c, true)?.value) return null;
    const armed = s.armed, win = Engine.odds(s, c);
    s.armed = null;
    const without = Engine.odds(s, c);
    s.armed = armed;
    return win > without ? null : `${t.name} would change nothing here`;
  });

  /* Whether arming it would do anything at all for one of these rolls. The
     last roll of an Ordeal has a floor that no bonus gets under, and a
     button that takes your Essence for nothing should not be offered. */
  function helps(s, t, rolls) {
    const armed = s.armed;
    const at = (id, c) => { s.armed = id; return Engine.forecast(s, c); };
    const yes = rolls.some(c => {
      if (!t.fits(c)) return false;
      const rule = t.rule(c, true);
      if (!rule || rule.proxy || rule.soak || rule.reroll) return !!rule;
      const without = at(null, c), and = at(t.id, c);
      return and.win > without.win || and.die < without.die || and.warned < without.warned;
    });
    s.armed = armed;
    return yes;
  }

  /* Something that throws a failed roll again need not be readied in advance:
     nobody did. After a miss, whatever of the kind you still hold is offered
     (js/ui.js), and used only if you say so. */
  function late(s, c) {
    if (!c.check || s.thrown?.ok !== false || s.thrown.rerolls) return [];
    return tools(s).filter(t => !t.why && t.id !== s.armed && t.fits(c) && t.rule(c, true)?.reroll)
      .map(t => ({ name: t.name, breaks: !!t.breaks && s.thrown.kills, use: () => ({ label: t.name, ...t.rule(c, false) }) }));
  }

  /* ---------- resting ---------- */
  const restLeft = (s, id) => Math.max(0, (s.rest?.[id] ?? 0) - s.eventCount);
  function rest(s, id, n) { (s.rest ??= {})[id] = s.eventCount + Math.max(1, Hooks.reduce("restTime", n, s, id)); }
  const resting = n => `Resting: ${n} more decision${n > 1 ? "s" : ""}`;

  /* ---------- Relics ---------- */
  const MEMORY_USES = {
    Weapon:  { rest: 8, what: "Fights: roll two dice, keep the better", fits: c => Engine.isCombat(c),
               rule: () => ({ adv: true, show: "two dice, best kept" }) },
    Armor:   { rest: 8, what: "Takes up to 6 Vitality of damage from this roll", fits: c => c.failure?.effects?.stats?.vitality < 0 || c.success?.effects?.stats?.vitality < 0,
               rule: () => ({ soak: 6, show: "wounds −6" }) },
    Charm:   { rest: 10, what: "If the roll fails, throw it again", fits: () => true,
               rule: () => ({ reroll: true, show: "one second throw" }) },
    Utility: { rest: 6, what: "+3 on Perception and Cunning", fits: c => ["perception", "cunning"].includes(c.check.stat),
               rule: () => ({ value: 3 }) },
    Lineage: { rest: 10, what: "+3 on Willpower and Essence", fits: c => ["willpower", "essence"].includes(c.check.stat),
               rule: () => ({ value: 3 }) },
  };
  MEMORY_USES.Garment = MEMORY_USES.Armor;

  providers.push(s => s.memories.filter(id => MEMORY_USES[MEMORIES[id]?.type]).map(id => {
    const m = MEMORIES[id], use = MEMORY_USES[m.type], left = restLeft(s, id), breaks = m.type === "Charm";
    return { id: `mem:${id}`, group: Lexicon.text("{{relics}}"), name: m.name, meta: () => use.what, why: s.broken?.includes(id) ? "Broken" : left ? resting(left) : null,
      fits: use.fits, breaks,
      rule(c, peek) {
        if (peek) return use.rule(c);
        rest(s, id, use.rest);
        s.memoryUses = (s.memoryUses ?? 0) + 1;
        if (!breaks) return use.rule(c);
        /* One second throw at a time, whatever you own. The one that takes back
           your death breaks. */
        for (const other of s.memories) if (MEMORIES[other]?.type === "Charm") rest(s, other, use.rest);
        const saved = s.thrown && !s.thrown.ok && s.thrown.kills;
        if (saved) (s.broken ??= []).push(id);
        return { ...use.rule(c), spent: (s2, out) => { if (saved) out.notes.push(`${m.name} broke. It won't work again.`); } };
      } };
  }));

  /* ---------- Thralls ----------
     Strength by rank, set against the DCs each rank of duty rolls against
     (tools/sim.js): a Thrall is very good at the rank it came from, decent
     one rank up, and a brave waste two ranks up. */
  const POWER = { Dormant: 12, Awakened: 17, Ascended: 26, Transcendent: 38, Supreme: 50, Sacred: 62, Divine: 74 };
  const powerOf = id => POWER[ECHOES[id]?.rank] ?? 12;

  providers.push(s => (s.echoes ?? []).map(id => {
    const left = restLeft(s, id);
    return { id: `echo:${id}`, group: Lexicon.text("{{thralls}}"), name: `Send ${ECHOES[id].name}`, sends: ECHOES[id].name, why: left ? resting(left) : null,
      meta: () => `Fights in your place, strength ${powerOf(id)}. You take no wounds and learn nothing.`,
      fits: c => Engine.isCombat(c),
      rule: () => ({ proxy: { name: ECHOES[id].name, power: powerOf(id) }, show: Lexicon.text("your {{thrall}} goes, not you"),
        spent(s2, out) {
          s2.echoFights = (s2.echoFights ?? 0) + 1;
          if (out.wouldKill) {
            Engine.loseEcho(s2, id, out.deltas);
            out.notes.push(Hooks.reduce("echoGoodbye", `${ECHOES[id].name} didn't come back.`, s2, id, true));
          } else rest(s2, id, out.ok ? 3 : 8);
        } }) };
  }));

  /* How it went without you. The scene's own outcome is written for somebody
     who was standing there. */
  const WON = [
    "You wait outside. It takes about as long as boiling an egg. Then {echo} comes back, and it's done.",
    "{echo} goes in, and you count, because you need something to do. At two hundred it goes quiet. At two hundred and thirty {echo} is next to you again.",
    "You hear all of it and see none of it. Then {echo} walks out and carries on past you, as if you were the slow one.",
    "People saw {echo} do it, and they all tell you about it at once. You say thank you, and you pass it on.",
  ];
  const LOST = [
    "{echo} comes back too soon, and it can't walk straight. It didn't work.",
    "You wait for a long time. {echo} does come back, dragging a piece of what it went to stop. The rest got past it.",
    "There's a crash, and then people running the wrong way. {echo} is the last one out. Somebody else has to finish the job, and it takes them most of the night.",
    "{echo} comes back and stands in front of you with its head down. It failed, and it knows.",
  ];
  const GONE = [
    "You wait until it gets dark, and then you wait a bit longer. The thing you sent it to stop walks out of the same door, alone.",
    "It goes in without looking back, the way it always does. You're still waiting when somebody touches your arm and says they're closing the road.",
  ];
  Hooks.on("proxyText", (s, proxy, out) => {
    const list = out.ok ? WON : out.wouldKill ? GONE : LOST, n = (s.echoTold ??= {});
    const key = out.ok ? "won" : "lost", i = n[key] ?? (s.eventCount % list.length);
    n[key] = i + 1;
    const line = list[i % list.length], name = proxy.name;
    return line.replace(/(^|[.!?] )\{echo\}/g, (m, before) => before + name[0].toUpperCase() + name.slice(1))
      .replace(/\{echo\}/g, name.replace(/^(A|An|The) /, m => m.toLowerCase()));
  });

  /* ---------- the bar ---------- */
  const esc = v => String(v ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const TAB_KEY = "fatelegacy.handTab";
  let tab = null;
  try { tab = localStorage.getItem(TAB_KEY); } catch {}

  /* What pressing it did: the scene stays the same, and it looked broken. */
  const ready = t => t.sends ? `${esc(t.sends)} will go in, not you.` : `Ready: ${esc(t.name)}.`;

  Hooks.on("choiceBar", (S, ev) => {
    const rolls = ev.choices.filter(c => c.check && Engine.choiceAvailable(S, c));
    if (S.dead || !rolls.length) return null;
    /* All of it, always: what rests or has no use here is greyed out and goes
       last. Something that vanished from the list looked lost. */
    const all = tools(S).map(t => t.why ? t : !rolls.some(t.fits) ? { ...t, why: "No use here" } : helps(S, t, rolls) ? t : { ...t, why: "Wouldn't help here" });
    const list = [...all.filter(t => !t.why), ...all.filter(t => t.why)];
    if (!list.length) return null;
    const groups = [...new Set(list.map(t => t.group))];
    const bar = document.createElement("div");
    bar.className = "ability-bar";

    /* Closed by habit, open when something here can kill you. */
    let shut = tab === "" && !rolls.some(c => Engine.forecast(S, c).die > 0 || Engine.wouldBleedOut(S, c));
    const paint = () => {
      const open = shut ? "" : groups.includes(tab) ? tab : groups[0];
      bar.innerHTML = `<div class="hand-tabs" role="group" aria-label="What you have at hand"><span class="hand-k">At hand</span>${groups.map(g =>
        `<button type="button" class="hand-tab" data-g="${esc(g)}" aria-expanded="${g === open}">${esc(g)} ${list.filter(t => t.group === g && !t.why).length || "(no use here)"}</button>`).join("")}</div>
        <div class="hand-list">${list.filter(t => t.group === open).map(t =>
        `<button type="button" class="ability${S.armed === t.id ? " armed" : ""}" data-id="${esc(t.id)}" aria-pressed="${S.armed === t.id}"${t.why ? " disabled" : ""}>
          <span class="ability-name">${esc(t.name)}</span><span class="ability-meta">${esc(t.why ?? t.meta(ev))}</span></button>`).join("")}</div>
        ${list.some(t => t.id === S.armed) ? `<p class="hand-ready">${ready(list.find(t => t.id === S.armed))} Now pick one of the cards with a gold line.</p>` : ""}`;
      for (const b of bar.querySelectorAll(".hand-tab")) b.onclick = () => {
        shut = b.dataset.g === open;
        tab = shut ? "" : b.dataset.g;
        try { localStorage.setItem(TAB_KEY, tab); } catch {}
        paint();
      };
      for (const b of bar.querySelectorAll(".ability")) b.onclick = () => {
        S.armed = S.armed === b.dataset.id ? null : b.dataset.id;
        paint();
        dispatchEvent(new Event("fatelegacy:armed"));
      };
    };
    paint();
    return bar;
  });

  Hooks.on("endTiles", S => [
    ...(S.memoryUses ? [[Lexicon.text("{{relics}} used"), S.memoryUses]] : []),
    ...(S.echoFights ? [[Lexicon.text("Fights your {{thralls}} fought"), S.echoFights]] : []),
  ]);

  globalThis.Arsenal = { add: p => providers.push(p), tools, late, rest, restLeft, resting, powerOf,
    memoryUse: id => MEMORY_USES[MEMORIES[id]?.type]?.what ?? "" };
})();
