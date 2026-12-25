/* =============================================================
   MODULE — ASPECT ABILITIES
   Canon gives an Aspect a ladder of Abilities: a Dormant Ability
   from the First Nightmare, an Awakened one, an Ascended one from
   the Second Nightmare ("Ascension grants a third Aspect Ability"),
   and a Transformation at Transcendence (wiki: Aspect Ability,
   Category:Master). Advanced abilities cost Soul Essence; canon
   gives no per-ability numbers.

   Here, each unlocked Ability is a button in the bar above the choices
   (js/modules/arsenal.js). Arming
   one costs Essence when the next roll in that event is made, and
   adds to that roll: its full bonus if the roll uses one of the
   Aspect's own attributes, +1 otherwise. Personal trials (`dcSelf`)
   measure you, Aspect included, so there the full bonus is `trial`,
   about half. While an Ability is armed, every choice card says what
   it will add to that choice, so a Transformation never turns out to
   be worth +1 after it has been paid for. One Ability per event. Names, bonuses and costs are ours; none copies a canon
   character's Ability. See docs/content/aspect-abilities.md.
   ============================================================= */
(() => {
  const TIERS = [
    { id:"dormant",   rank:0, label:"Dormant",        bonus:2, trial:1, cost:1 },
    { id:"awakened",  rank:1, label:"Awakened",       bonus:3, trial:2, cost:1 },
    { id:"ascended",  rank:2, label:"Ascended",       bonus:4, trial:2, cost:2 },
    { id:"transform", rank:3, label:"Transformation", bonus:6, trial:3, cost:4 },
  ];

  /* Four names per Aspect, one per tier. */
  const NAMES = {
    shadow:  ["Out of the Light", "Second Silhouette", "Where The Light Isn't", "The Long Dusk"],
    ember:   ["Banked Coal", "Kindling Hand", "Wildfire Pulse", "Pyre-Shape"],
    thorn:   ["Barbed Skin", "Bloodbriar", "Thicket Wall", "The Bramble Crown"],
    echo:    ["Half-Heard", "The Moment Before", "Rewound Breath", "Choir Of What Was"],
    tide:    ["Undertow", "Ebb and Return", "Riptide Stance", "The Drowned Moon"],
    iron:    ["Hard Grain", "Forge Stance", "Unbending", "Living Bulwark"],
    lantern: ["Lamplight", "Shown Plainly", "Revelation", "The Bright Witness"],
    quarry:  ["Scent-Break", "False Trail", "The Hunter's Blind Spot", "Prey Ascendant"],
    salt:    ["Preserve", "Brine Ward", "Keeping Hand", "The White Shore"],
    ledger:  ["Tally", "What Is Owed", "Settling Accounts", "The Final Column"],
    hearth:  ["Warm Room", "Gathering Calm", "Hearthguard", "The Open Door"],
    gate:    ["Ajar", "Threshold", "Held Open", "The Door In Your Chest"],
    harrow:  ["Turned Earth", "Unburied", "Furrow-Line", "The Ploughed Field"],
    verdict: ["Decided", "Sentence", "Final Word", "The Closing Gavel"],
  };

  const aspectOf = s => ASPECTS.find(a => a.id === s.aspect);

  /* Canon: no Ability before the Flaw. Aspirants carry an Aspect "without the
     Flaw or Aspect Ability". */
  function unlocked(s) {
    if (!s.aspect || !s.flaw) return [];
    return TIERS.filter(t => s.rank >= t.rank).map((t, i) => ({ ...t, name: NAMES[s.aspect]?.[i] ?? `${t.label} Ability` }));
  }

  function bonusFor(s, tier, c) {
    const own = Object.keys(aspectOf(s)?.stats ?? {});
    if (!own.includes(c.check?.stat)) return 1;
    return c.check.dcSelf ? tier.trial : tier.bonus;
  }

  /* What each Ability adds to one choice. Flaws may change it. */
  const gain = (s, tier, c) => Math.max(1, Hooks.reduce("abilityBonus", bonusFor(s, tier, c), s, c));

  Arsenal.add(s => {
    const locked = Hooks.collect("abilityLocked", s)[0];
    return unlocked(s).map(t => ({
      id: t.id, group: "Abilities", name: t.name,
      why: locked ?? ((s.stats.essence ?? 0) < t.cost ? `Needs ${t.cost} Essence` : null),
      /* The same number the roll will use, not the number on the tin. */
      meta(ev) {
        const g = ev.choices.filter(c => c.check && Engine.choiceAvailable(s, c)).map(c => gain(s, t, c));
        const lo = Math.min(...g), hi = Math.max(...g);
        return `${t.label} · ${lo === hi ? `+${lo}` : `+${lo} to +${hi}`} here · ${t.cost} Essence`;
      },
      fits: () => true,
      rule(c) {
        /* Paid after the die lands: paying first would lower an Essence roll
           by its own cost, and the card would be promising too much. */
        return { value: gain(s, t, c), spent(s2) {
          s2.stats.essence = Math.max(0, s2.stats.essence - t.cost);
          s2.abilityUses = (s2.abilityUses ?? 0) + 1;
          Hooks.emit("abilityUsed", s2, t);
        } };
      },
    }));
  });

  Hooks.on("sheet", S => {
    const list = unlocked(S);
    if (!list.length) return null;
    return `<div class="sheet-section">Aspect Abilities</div>` + list.map(t =>
      `<div class="sheet-line"><span>${t.name}</span><span>${t.label} · +${t.bonus} on your Aspect's rolls, +${t.trial} in a personal trial, +1 on anything else · ${t.cost} Essence</span></div>`).join("");
  });

  Hooks.on("endTiles", S => S.abilityUses ? [["Aspect Abilities used", S.abilityUses]] : null);
})();
