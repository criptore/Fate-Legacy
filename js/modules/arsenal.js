/* =============================================================
   MODULE — WHAT YOU HAVE AT HAND
   One bar above the choices for everything you can spend on a
   roll: Aspect Abilities, Memories, Echoes, signs. You arm one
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

   Memories: each type does one thing, then rests for a number of
   decisions. Echoes: one can be sent in your place. It rolls with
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
     last roll of a Nightmare has a floor that no bonus gets under, and a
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
      .map(t => ({ name: t.name, use: () => ({ label: t.name, ...t.rule(c, false) }) }));
  }

  /* ---------- resting ---------- */
  const restLeft = (s, id) => Math.max(0, (s.rest?.[id] ?? 0) - s.eventCount);
  function rest(s, id, n) { (s.rest ??= {})[id] = s.eventCount + Math.max(1, Hooks.reduce("restTime", n, s, id)); }
  const resting = n => `Resting: ${n} more decision${n > 1 ? "s" : ""}`;

  /* ---------- Memories ---------- */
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
    const m = MEMORIES[id], use = MEMORY_USES[m.type], left = restLeft(s, id);
    return { id: `mem:${id}`, group: "Memories", name: m.name, meta: () => use.what, why: left ? resting(left) : null,
      fits: use.fits,
      rule(c, peek) {
        if (!peek) { rest(s, id, use.rest); s.memoryUses = (s.memoryUses ?? 0) + 1; }
        return use.rule(c);
      } };
  }));

  /* ---------- Echoes ----------
     Strength by rank, set against the DCs each rank of duty rolls against
     (tools/sim.js): an Echo is very good at the rank it came from, decent
     one rank up, and a brave waste two ranks up. */
  const POWER = { Dormant: 12, Awakened: 17, Ascended: 26, Transcendent: 38, Supreme: 50, Sacred: 62, Divine: 74 };
  const powerOf = id => POWER[ECHOES[id]?.rank] ?? 12;

  providers.push(s => (s.echoes ?? []).map(id => {
    const left = restLeft(s, id);
    return { id: `echo:${id}`, group: "Echoes", name: `Send ${ECHOES[id].name}`, why: left ? resting(left) : null,
      meta: () => `Fights in your place, strength ${powerOf(id)}. You take no wounds and learn nothing.`,
      fits: c => Engine.isCombat(c),
      rule: () => ({ proxy: { name: ECHOES[id].name, power: powerOf(id) }, show: "your Echo goes, not you",
        spent(s2, out) {
          s2.echoFights = (s2.echoFights ?? 0) + 1;
          if (out.wouldKill) {
            Engine.loseEcho(s2, id, out.deltas);
            out.notes.push(Hooks.reduce("echoGoodbye", `${ECHOES[id].name} did not come back.`, s2, id, true));
          } else rest(s2, id, out.ok ? 3 : 8);
        } }) };
  }));

  /* How it went without you. The scene's own outcome is written for somebody
     who was standing there. */
  const WON = [
    "You wait outside. It takes about as long as boiling an egg. {echo} comes back and stands where it usually stands, and the thing is done.",
    "{echo} goes in, and you count, because you have to do something. At two hundred it is quiet. At two hundred and thirty {echo} is beside you again. You never see how.",
    "You hear all of it and see none of it. Then {echo} walks out past you as though you were the one who had been slow.",
    "People saw {echo} do it, and they tell you about it, all at once, with their arms. You say thank you. You are not sure who you are saying it for.",
  ];
  const LOST = [
    "{echo} comes back too soon, and not in a straight line. It did not work. You go over it afterwards for injuries and find that you do not know what counts as one.",
    "You wait for a long time. {echo} does come back, dragging a piece of what it went to stop. Only a piece. The rest got past it.",
    "There is a noise, and then people running the wrong way. {echo} is the last one out. Somebody else has to finish it, and it takes them most of the night.",
    "{echo} stands in front of you with its head down. You had not known that it could tell. It failed, and it knows that you were not in there to see it try.",
  ];
  const GONE = [
    "You wait until it gets dark, and then you wait a bit longer. The thing you sent it to stop walks out by the same door, by itself.",
    "It goes in the way it always did, without looking back at you. You are still listening for it when somebody touches your arm and says that they are closing the road.",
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

  Hooks.on("choiceBar", (S, ev) => {
    const rolls = ev.choices.filter(c => c.check && Engine.choiceAvailable(S, c));
    if (S.dead || !rolls.length) return null;
    /* All of it, always: what rests or has no use here is greyed out and goes
       last. Something that vanished from the list looked lost. */
    const all = tools(S).map(t => t.why ? t : !rolls.some(t.fits) ? { ...t, why: "No use here" } : helps(S, t, rolls) ? t : { ...t, why: "Would not help you here" });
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
        `<button type="button" class="hand-tab" data-g="${esc(g)}" aria-expanded="${g === open}">${esc(g)} ${list.filter(t => t.group === g && !t.why).length}</button>`).join("")}</div>
        <div class="hand-list">${list.filter(t => t.group === open).map(t =>
        `<button type="button" class="ability${S.armed === t.id ? " armed" : ""}" data-id="${esc(t.id)}" aria-pressed="${S.armed === t.id}"${t.why ? " disabled" : ""}>
          <span class="ability-name">${esc(t.name)}</span><span class="ability-meta">${esc(t.why ?? t.meta(ev))}</span></button>`).join("")}</div>`;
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
    ...(S.memoryUses ? [["Memories used", S.memoryUses]] : []),
    ...(S.echoFights ? [["Fights your Echoes fought", S.echoFights]] : []),
  ]);

  globalThis.Arsenal = { add: p => providers.push(p), tools, late, rest, restLeft, resting, powerOf,
    memoryUse: id => MEMORY_USES[MEMORIES[id]?.type]?.what ?? "" };
})();
