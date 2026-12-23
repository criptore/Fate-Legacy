/* =============================================================
   MODULE — ASPECT ABILITIES (shown as "Powers")
   A Gift has up to four Powers: one per rank, from the First Ordeal to
   the second body of a Paragon.

   Each unlocked Power is a button in the bar above the choices
   (js/modules/arsenal.js). Arming one costs Essence when the next roll in
   that event is made, and adds to that roll: its full bonus if the roll uses
   one of the Gift's own attributes, +1 otherwise. Personal trials (`dcSelf`)
   measure you, Gift included, so there the full bonus is `trial`, about half.
   While a Power is armed, every choice card says what it will add to that
   choice, so nothing turns out to be worth +1 after it has been paid for.
   One Power per event. See docs/content/aspect-abilities.md.
   ============================================================= */
(() => {
  const TIERS = [
    { id:"dormant",   rank:0, label:"{{R0}}",      bonus:2, trial:1, cost:1 },
    { id:"awakened",  rank:1, label:"{{R1}}",      bonus:3, trial:2, cost:1 },
    { id:"ascended",  rank:2, label:"{{R2}}",      bonus:4, trial:2, cost:2 },
    { id:"transform", rank:3, label:"Second body", bonus:6, trial:3, cost:4 },
  ];

  /* Four names per Gift, one per tier. */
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

  /* No Power before the Price. */
  function unlocked(s) {
    if (!s.aspect || !s.flaw) return [];
    return TIERS.filter(t => s.rank >= t.rank).map((t, i) => ({ ...t, name: NAMES[s.aspect]?.[i] ?? Lexicon.text(`${t.label} {{power}}`) }));
  }

  function bonusFor(s, tier, c) {
    const own = Object.keys(aspectOf(s)?.stats ?? {});
    if (!own.includes(c.check?.stat)) return 1;
    return c.check.dcSelf ? tier.trial : tier.bonus;
  }

  /* What each Power adds to one choice. Prices may change it. */
  const gain = (s, tier, c) => Math.max(1, Hooks.reduce("abilityBonus", bonusFor(s, tier, c), s, c));

  Arsenal.add(s => {
    const locked = Hooks.collect("abilityLocked", s)[0];
    return unlocked(s).map(t => ({
      id: t.id, group: Lexicon.text("{{Powers}}"), name: t.name,
      why: locked ?? ((s.stats.essence ?? 0) < t.cost ? `Needs ${t.cost} Essence` : null),
      /* The same number the roll will use, not the number on the tin. */
      meta(ev) {
        const g = ev.choices.filter(c => c.check && Engine.choiceAvailable(s, c)).map(c => gain(s, t, c));
        const lo = Math.min(...g), hi = Math.max(...g);
        return `${Lexicon.text(t.label)} · ${lo === hi ? `+${lo}` : `+${lo} to +${hi}`} here · ${t.cost} Essence`;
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
    return Lexicon.text(`<div class="sheet-section">{{Powers}}</div>`) + list.map(t =>
      Lexicon.text(`<div class="sheet-line"><span>${t.name}</span><span>${t.label} · +${t.bonus} on your {{gift}}'s attributes, +${t.trial} in a personal trial, +1 on anything else · ${t.cost} Essence</span></div>`)).join("");
  });

  Hooks.on("endTiles", S => S.abilityUses ? [[Lexicon.text("{{Powers}} used"), S.abilityUses]] : null);
})();
