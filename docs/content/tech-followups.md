# Technical follow-ups (v0.5.0)

Three small fixes found while building the v0.5.0 content.

## 1. A stats block that silently lost a number
Two Gift choices at Champion (Thorn and Iron) had
`stats:{ vitality:-2, renown:4, vitality:1 }`. A repeated key is legal
JavaScript and only the last value counts, so the -2 Vitality cost vanished
and the choice paid +1 Vitality instead. They now cost -1 Vitality (the
intended -2 +1).

`validate.js` now reads the source of every loaded file and fails on any
`stats:{...}` block that repeats a key, so this cannot come back.

## 2. The Second Ordeals were almost harmless
At realistic Warden stats the Lantern March, the Iron Orchard and the
Court of Debts killed 0.1–1.9% of challengers. Their decisive
checks used fixed DCs (14–17), which any Warden ready for a Second Well
clears easily.

The decisive (last-node) checks are now personal trials
(`dcSelf:true, dc:4, fatal:3`), the same as the new Noon Gate:
about 10% die, about 20% conquer at a cost, and the rest conquer cleanly.
Nothing else changed, and every failure branch still resolves the Ordeal.

Scenario test (4000 runs, Warden stats 14–21, random choices):

| | before | after |
|---|---|---|
| Lantern March | 0.1% death | 10.9% |
| Iron Orchard | 0.7% | 10.5% |
| Court of Debts | 1.9% | 10.0% |

## 3. Relics and Thralls in the choice hint
With *Stat hints* on, a fight now also shows what your Relics and Thralls
will add before you choose, e.g. *(Weapon +1, Thrall +d4)*. With hints off, nothing
changes.

## Numbers
`sim.js`, 8000 lives per policy, citadel origin:
- **skilled:** Paragon 19.3% → 16.9% (target 15–20%); Second Ordeal deaths
  now end about 8% more lives at Warden.
- **climber:** Paragon 19.5% → 17.2%.
- **random:** Champion+ 23.4% → 20.4%.
