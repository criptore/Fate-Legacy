# Development

Static site: no framework, no build step, no backend.

## Running

```
python3 -m http.server 8080     # then open http://localhost:8080
node tools/validate.js          # after any content change
node tools/sim.js random citadel 8000    # policy origin n
node tools/sim.js climber citadel 8000   # or: skilled
node tools/sim.js climber+tools citadel 4000   # also uses Powers, Relics, Thralls
node tools/odds.js               # do the odds on the cards match the dice?
node tools/audit.js             # optional, see below
```

## Files

```
index.html          shell + recovery hatch (/?repair)
css/tokens.css      fonts, colour tokens, per-rank colours, day mode
fonts/              self-hosted woff2 fonts and their OFL licences
css/main.css        everything else
js/hooks.js         Hooks (feature hook points) and Pack (content registry); loaded first
js/lexicon.js       every name of the world, as tokens (see lexicon.md)
js/data.js          core content: ranks, origins, aspects, flaws, catalogues, events
js/packs/*.js       content packs: one scenario / region / event batch per file
js/modules/*.js     features built on Hooks: one per file
js/engine.js        clock, eligibility, weighted draw, checks, effects
js/save.js          versioned localStorage
js/ui.js            DOM rendering
sw.js               PWA precache, network-first shell
tools/load.js       loads every script index.html loads (packs and modules too)
tools/validate.js   event-graph checker; run after every content change
tools/audit.js      optional semantic audit (needs an API key, see below)
tools/sim.js        balance harness (see balance.md)
tools/odds.js       compares the odds shown with thousands of real rolls
```

`data.js` is the only file a writer needs to touch. Before writing anything
new, read [universe.md](universe.md), and use the tokens of
[lexicon.md](lexicon.md) for every name of the world.

**Asset versions:** `index.html`'s `?v=` strings must match `sw.js`'s
`CACHE` version. Bump both whenever a CSS or JS file changes, or returning
players keep the old file. `/?repair` clears a stuck service worker.

## Visit counter

`index.html` loads [GoatCounter](https://www.goatcounter.com/) (site code
`fatelegacy`, dashboard at https://fatelegacy.goatcounter.com). No cookies,
no personal data. Besides page views, `track()` in `js/ui.js` sends two
events: `life-start/<origin>` and `life-end/<furthest rank>`. It is a
cross-origin request, so `sw.js` (same-origin only) never touches it, and
GoatCounter ignores localhost, so local testing is not counted. Every call
is wrapped so a blocked or missing counter cannot break the game.

## Art direction, layout and day mode

The look is "Sang et os" + "Éclipse": black ground, blood red, bone, a
little gold and cobalt, with Jacquard 24 for titles, IM Fell English SC for
small caps and Crimson Pro for text. The fonts are self-hosted in `fonts/`
(SIL Open Font License, licence files beside them) and precached by `sw.js`.
Every colour is a token in `css/tokens.css`; small red text on black uses
`--red-text` (#e8452c), because the base red is under 4.5:1 at body size.

Motifs, all pure CSS: the starry sky (body background), the ring vortex
(`.vortex`, around the age: its lit part is the lifespan left, `--life`),
the eclipse (`.scene-visual`, `.eclipse-disc`), the fingerprint swirl
(inside an Ordeal and on the end screen), arched frames and the thick
double border (`.framed`). `.scene-visual` is a placeholder for the
scene's own picture: keep it free of generated art.

Layout B "Cartes": the scene is a big framed card, the choices are arched
tarot cards (`.tarot`, three across; the one you take turns red and stays
up while the outcome is read). Attributes are ring gauges (`ringHTML()` in
`js/ui.js`), filled against what is high for the current rank
(`RING_TOP`). With Stat hints on, each card shows the attribute rolled and
the odds of passing, from `Engine.odds()`; hints are off by default (player
feedback).

Phones get a header (age vortex + VIT/WIL/PER/ESS rings) and a tab bar
(Story, Status, Guide, Abandon). From 1180px wide the same entries move to
a sidebar with the last two chronicle lines, the scene and the cards sit
side by side, and Status opens as a full page (`.fiche`) beside the
sidebar. Inside an Ordeal (`body.in-trial`, from `s.currentTrial`) the
page gets a red frame and the Ordeal's name in a bar.

Day mode is an opt-in toggle (`#theme-toggle` outside a life, a button on
the Status page during one), persisted to `localStorage["fatelegacy.theme"]`
and applied via `html[data-theme="light"]`: the same engraving in ink on
bone. It is applied inline in `index.html`'s `<head>`, before either
stylesheet paints, so switching to it never flashes the dark theme first.

Display preferences live outside the save: `fatelegacy.theme`,
`fatelegacy.guideSeen` (first-launch guide) and `fatelegacy.statHints`
(choice hints, off by default).

End-screen achievements are read from `S.trials`, populated only by
`conquered:true` on an Ordeal's resolution node (`fn_resolve`, `sn_resolve`,
`tn_resolve`, and the Fourth's success branch), never at entry. A run that
dies inside an Ordeal must not be credited with conquering it;
`s.currentTrial` holds the attempt until (if) it resolves.

## Adding content

**New content goes in a content pack, not in `data.js`.** See
[content/README.md](content/README.md): one file per scenario or feature,
registered with `Pack.add` or `Hooks.on`, and loaded through its own slot in
`index.html`. The event format below is the same either way.

```js
{
  id:"unique_id",
  chapter:"awakened",          // which act; scripted nodes omit this
  weight:20, once:true, cooldown:60,   // cooldown in days, at the scale of the lowest rank
  days:30, fixedTime:true,     // time cost; fixedTime ignores rank scaling
  scripted:true,               // reachable only via another event's goto
  requires:{ stats:{ willpower:{min:12} }, flags:{ none:["shirked"] },
             // the other axes are testable too, and this is how an event
             // becomes visible only to certain runs
             aspect:["shadow"], flaw:["hunger"], lineage:["valor","song"],
             aspectRank:["Sacred","Divine"], soulClass:{ min:1 },
             fragments:{ min:8 }, house:true, signs:true,
             org:{ min:1 },                 // size of your organization
             chapter:["ascended","transcendent"] },  // for an event with no `chapter`
  title:"...", text:"...",
  variants:["...", "..."],     // optional alternate texts for a recurring event;
                               // same choices, never the same one twice in a row
  choices:[{
    label:"...", hint:"Willpower",
    text:"...",               // outcome text for a choice with no check
    requires:{ aspect:["iron"] },   // aspect/flaw-gated choices are HIDDEN from
                                    // everyone else, not greyed out
    check:{ stat:"willpower", dc:14,
            dcScale:2,        // + this per rank      (recurring duties)
            dcEra:2,          // + this per 20 years  (the world worsening)
            dcSelf:true,      // dc is the number the die must show for someone usual at this rank
            fatal:3, fatalKind:"gate", fatalText:"...", fatalCause:"..." },
    success:{ text:"...", effects:{...} },
    failure:{ text:"...", effects:{...} },
    effects:{ stats:{essence:2}, flags:{add:["x"]}, rank:1, appraisal:2,
              kill:{rank:2, size:2}, memory:"id", echo:"id", awardFlaw:true,
              later:{ id:"other_event", in:3 },   // comes back in 3 scenes
              org:{ found:"company", kind:"order", grow:1, sworn:true },
              nightmare:"second",   // stages a random scenario from that tier
              conquered:true,       // ONLY on the resolution node's success
              solstice:true,
              years:80,             // exact years of life, never rank-scaled: use it
                                    // when the text says how long something took
              chapter:"ascended", goto:"next_id", death:{text:"", kind:""} }
  }]
}
```

**What a check needs.** Every rank has a level its duties are written for (`PAR`
in `js/engine.js`, one row per attribute: Willpower grows much faster than
Vitality), whoever is asking. A check carries how hard it is as a number
on the die: for `dcSelf` checks that is `dc` itself, for the others 6 or 7, plus
or minus how far their dc is from what duty usually asks at that rank (`USUAL`).
Every few points of attribute above the level (`spreadOf`) take one off that number
and every few below add one, from 2 to 9. So an attribute the player raised makes
cards clearly easy, and one they neglected makes them dangerous. Until v0.8.0 the
bar followed the attribute, and growing bought nothing. Tools, Gifts and mods
are added after it. A 1 always fails, but when a 2 would be enough there is no roll, unless the choice can kill (then it needs a 3):
the choice simply works, and says so. Misses are counted from the number on the card.

The last roll of an Ordeal is the exception: it is measured against the player
(`docs/content/groundwork.md`).

At most 2.5 Vitality heals per scene. A success never takes your last point of
Vitality. Cards say when they can kill you, when a failure's wounds would, and
when a roll is hopeless. Outside Ordeals the first deadly miss only wounds
(`docs/content/close-call.md`).

**The throw comes first.** `Engine.throwFor` throws and stores the die in
`s.thrown`; `Engine.choose` then applies it. Choices whose text says how long
they took carry `years:n`, so the age on screen agrees.

**Two kinds of scripted event.** With `scripted:true` alone, an event is part of
a chain and every choice must lead on. Add `ambient:true` for a scene that is
queued (`later`) and then lets life go on.

**Dangerous checks.** A check with `fatal` whose `fatalKind` is `gate`,
`nightmare`, `dream_realm`, `war`, `chain` or `murdered`, and which is not `dcSelf`, is a
fight: Weapon Relics add +1 each (cap 2), a bound Thrall adds a d4, Armor and
Garment Relics take 2 Vitality each (cap 4) off the failure branch, and a
fatal miss destroys the strongest Thrall instead of the player (never leaving
you below 1 Vitality). The numbers live in `Engine.AID`, which the UI reads. See
`checkAid` in `engine.js`; `tools/sim.js` prices all of it.

**An Ordeal ends in victory or death.** No choice inside a Second or later
Ordeal may send the player back out un-ascended. A failed decisive check
is a `death`, or a `goto` to a last attempt (see `qn1_2`).

`kill.rank` is an index into the same 0-6 ladder the player is on, which for
a monster means the First Dark (0) to the Seventh Dark (6).

Choice hints that start with a stat name ("Willpower. Years of it.") have the
name stripped in-game unless the player turns Stat hints on, so keep the
flavour after the full stop meaningful on its own.

**Say how long it took, and make it take that long.** `days` is multiplied
by the rank's `timeScale`, so "Two hundred and ten years, alone" on a 300-day
Champion event used to age the character 28 years. If an outcome names a span
the character lives through, give it a matching `years:` (issue #46). Time
inside an Ordeal and figures of speech ("you will be doing the arithmetic
on that for a century") are exempt.

**Well offers wait in decisions, not days.** Any ambient event with a choice
that enters an Ordeal is an offer, and the engine keeps six decisions
between two showings of the same one (`OFFER_GAP`, or `gap:n` on the event).
At high ranks a cooldown in days ran out after two events, and players were
asked the same question four times in a row.

**Roll rules.** A feature that changes how a check is rolled (two dice, a
reroll, something fighting in your place) returns rules from the `rollRules`
hook; the list is above `rulesFor` in `engine.js`. `Engine.forecast` reads the
same rules, so the odds on the cards always match the roll.

**`once` on an offer is a trap.** If an event offers a "not yet" choice, it
must not be `once:true`, or "not yet" means never and the life is stranded at
its rank. Use a `cooldown` and a flag for the permanent refusal instead (see
`aw_second`).

Rules the validator enforces, because every one of them fails *silently*
in-game. Most were added after the thing they check actually happened:

1. **Every choice inside a `scripted` node must lead somewhere** (`goto`,
   `chapter`, `rank`, `nightmare` or `solstice`), on *both* the success and
   failure branch of a check (a failure branch may also end in `death`). A chain that breaks drops the player back into
   the ambient pool and quietly makes a whole act unreachable.
2. **Every chapter needs at least one repeatable event**, or its pool
   starves, unless every event in it always leads onward, which is what the
   two-event Marked act does.
3. **`goto` must live inside `effects`.** `success:{ goto:… }` beside
   `effects` parses fine and is silently ignored, because the engine only
   ever reads `branch.effects`. This caught three dead ends.
4. **A Price's `affinity` flags must be grantable before the Price is
   awarded.** `awardFlaw` fires once, on the First Ordeal's resolution, so
   a flag first granted in Act III can never steer the draw. This caught
   three flags that were granted nowhere at all, which made three Prices
   unreachable by behaviour.
5. **No `fatal:1` on an integer stat that also has a `failure` branch.** A
   miss means margin ≤ -1, and so does the fatal threshold, so every miss
   kills and the failure prose can never be shown. This caught 39 dead
   failure branches. Vitality is exempt: `heal()` makes it fractional.
6. **No `dcSelf` + `fatal` on a recurring event.** `dcSelf` measures you
   against your own stat, so the death chance is fixed however strong you
   get; on a repeating event that is certain death over a long lifespan.
   This caught two events that were killing every Paragon in the game before
   the Fourth Door could come up.
7. **Every choice cannot be gated behind `requires`**: a node where they all
   are leaves the player nothing to click.
8. **Catalogue integrity**: `memory`, `echo`, `lineage`, `aspect`, `flaw` and
   `aspectRank` ids must exist, Relics and Thralls must carry a `rank` on
   the Soul Rank ladder, and anything in a catalogue that no choice ever
   awards is reported as dead content.

Adding a new Ordeal or region of the Underday: write the nodes as `scripted:true`
events, then register the entry point in `NIGHTMARES` or `SOLSTICE`.

## Semantic audit (optional, authoring only)

`tools/audit.js` asks a small judgment model ([TypeSafe](https://docs.typesafe.ai)
Jev) whether a choice's *text* agrees with its *mechanics*: does the action
really lean on the stat its check declares, do the success/failure texts read
the right way round, and does a choice that grants a Price-affinity flag fit
that Price's theme. It is advisory (exit 0 unless `--strict`) and reads a key
from `TYPESAFE_API_KEY` or a git-ignored `.env`. The game itself never calls
it: the site stays static and needs no key.
