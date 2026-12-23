# Balance, measured

## The two design rules

**1. Time is event-driven, not annual.** Each event declares a cost in days,
multiplied by the current rank's `timeScale`. A newly marked player's decisions are days
apart; an Archon's are centuries apart. This is what lets one run cover a
whole lifespan without ever playing a boring year.

**2. Almost nobody dies of old age.** Lifespan exists, and rising ranks buy
centuries of it, but it is not what kills you. You die in an Ordeal, at a
Breach, in the Underday, or at the hands of another Warden. Under random
play, more than one life in four ends of the years (see below; an early version had
~86%): a player who refuses every Well now runs out of time instead of meeting
the same Breach until it kills them.

## Simulation

`tools/sim.js` plays thousands of lives and reports where they end. Three
policies, because they answer three different questions:

- `random`: a floor. Picks uniformly among available choices.
- `skilled`: plays to *survive*. Prices every check honestly, including the
  personal trials, and therefore declines most of them.
- `climber`: plays to *rank up*, and takes the trials anyway. This is the
  rank ceiling; `skilled` is not, because optimal survival means not climbing.

```
random, 4000 lives
   furthest: Kindled 29.7%  Warden 52.5%  Champion 13.9%  Paragon 3.2%  Archon 0.5%
   cause:    ordeal 48.7%  age 28.5%  breach 10.4%  underday 4.7%

random, ash wards, 4000 lives
   furthest: Kindled 28.4%  Warden 57.7%  Champion 11.5%  Paragon 1.8%  Archon 0.4%
   cause:    ordeal 39.7%  age 22.4%  breach 14.9%  wounds 13.6%

skilled, 2000 lives
   furthest: Kindled 3.8%  Warden 28.3%  Champion 45.0%  Paragon 15.1%  Archon 6.0%  Luminary 1.2%  Daystar 0.4%
   cause:    ordeal 70.0%  breach 8.6%  wounds 7.7%  age 5.0%

climber, 2000 lives
   furthest: Kindled 3.8%  Warden 29.1%  Champion 43.7%  Paragon 15.0%  Archon 6.9%  Luminary 0.8%  Daystar 0.5%
   cause:    ordeal 71.3%  wounds 8.2%  breach 8.1%  age 4.2%

climber, using tools, 1200 lives
   furthest: Kindled 2.3%  Warden 18.0%  Champion 37.5%  Paragon 16.7%  Archon 13.7%  Luminary 5.0%  Daystar 6.5%
   cause:    ordeal 73.9%  wounds 8.7%  age 4.3%
```

(v0.8.0, Bastion origin unless said.) `climber+tools` also arms Powers,
Relics, Thralls and signs whenever that improves its odds, which it knows
exactly: it is the ceiling for a player who never makes a mistake. Lives still
going after 4,000 decisions are not listed under a cause.

What moved since v0.6, and why:

- **Fewer Breaches, more Ordeals.** A rank now holds six to nine new scenes
  before the next Well instead of the same Breach again and again, and a
  recurring scene comes once per rank, so Ordeals are what kills climbers.
- **Fewer certain rolls.** Nine rolls in ten used to pass on a 2 or better. The
  best choice in ordinary life now sits between 60% and 90%, and wounds take
  several scenes to heal.
- **No more hopeless endings.** The last roll of a Third Ordeal was 12% at
  best on average, whatever you had done. It is about 30% on average now, and around
  40% for whoever won the rolls before it and found something out (`RANGE` in
  `js/modules/groundwork.js`).
- **No last roll is a formality.** The die itself has to show 4 to 6 from the
  Second Ordeal on, whatever you bring (`LEAST`), and the two strongest tools
  work once in each. A player who uses everything reached Daystar in 12% of lives
  before that, and in 6.5% now.
- **Paragon is still rare**, and playing well with what you carry is what gets
  you there.

`node tools/odds.js` checks that the odds shown match the dice.

## Before v0.8.0

```
random  play, 8000 runs   furthest rank: Kindled 28.5%  Warden 49.0%
                                         Champion 19.0%  Paragon 3.3%  Archon 0.2%
        cause: breach 48.8%  ordeal 30.4%  age 7.3%  murdered 5.1%  underday 3.8%

skilled play, 8000 runs   furthest rank: Kindled 1.5%  Warden 2.4%
                                         Champion 72.0%  Paragon 19.2%  Archon 4.9%
        cause: breach 50.9%  ordeal 29.5%  wounds 9.2%  age 5.4%  murdered 2.8%

climber play, 8000 runs   furthest rank: Kindled 1.7%  Warden 2.5%
                                         Champion 71.4%  Paragon 19.7%
                                         Archon 4.1%  Luminary 0.5%
        cause: breach 50.5%  ordeal 33.2%  wounds 9.2%  murdered 3.3%  age 2.4%
```

(Bastion origin, v0.4.0.) What changed since v0.3.5, and why the numbers
moved:

- **Paragon is rarer (issue #7).** `skilled` reached Paragon in 41.6% of lives;
  it is now 19.2%, inside the 15–20% target. Three causes: the Third
  Ordeals no longer let you walk out, and failing their decisive check is
  death rather than the next rank (before, a failed final check still sent you
  to `tn_resolve`); the Sleeping Country's decisive checks are personal
  trials; and a Third Well now needs Renown 16 and comes round more slowly.
- **`skilled` stops ageing out.** Its age deaths fell from 25.6% to 5.4%,
  because the Third Well is no longer a free pass, so a survival-maximising
  player meets it less often, and the one that does is no longer offered a
  safe exit from inside it.
- **Random play lives a little longer** (age 1.8% → 7.3%). That is the
  Thralls: a Thrall now dies in your place on a fatal miss (issue #9), and a
  random player who refuses every Well now survives some Breaches they used to
  die at. Still "almost nobody", but worth watching.
- **Archon is a little more common for `skilled`** (0% → 4.9%), because
  a failed crossing of the Fourth Ordeal now leads to a last attempt
  instead of a safe trip home that ended the climb for good.

Reaching Champion or higher by origin, random play: `clan` 31.4%, `citadel` 22.5%,
`outskirts` 16.6%.

## Bloodlines of the old suns

Chance of being born with each, 200 000 draws per origin:

```
            War    Beast  Storm  Sun    Heart  Shadow   any of them at birth
ash wards   0.20%  0.19%  0.20%  0.15%  0.08%  0.11%    0.9%
citadel     1.02%  0.95%  0.99%  0.20%  0.16%  0.11%    3.4%
clan       19.8%  20.0%  17.7%   0.59%  0.31%  0.13%   58.5%
```

The Hand (`weaver`) is never inherited. It comes only from `ev_weave`, which needs a
Bloodline to devour (so "No Bloodline" can never see it) and is the
lowest-weight event in the game. 100 000 random-play lives per origin:

```
            event appears   Hand gained   (random play)
ash wards   0.016%          0.007%
citadel     0.044%          0.024%
clan        0.103%          0.062%
```

A player who always accepts it gets the Hand about as often as the event
appears (refusing can fail, and then it takes you anyway). `skilled` and
`climber` refuse it, so `tools/sim.js` reports 0% for them. In every origin
the Hand is rarer than the rarest birth Bloodline there.

Gift rank from the First Ordeal's appraisal comes out at roughly
Archon 1%, Luminary 0.2% and Daystar 0.04% of survivors.

**On `skilled` and old age.** Until v0.3.5 `skilled` died of old age in a
quarter of lives: once the personal trials are priced correctly, conquering an
Ordeal is a bad bet, so a survival-maximising player stopped climbing and
aged out on purpose. Since v0.4.0 it is about 5%, for the reasons above.
`climber` is what the ladder looks like when someone takes the bets anyway.

## Tooling bugs already fixed

Three bugs in the simulator had been quietly distorting every figure this
section used to quote:

1. `score()` ignored `dcSelf`, so the oracle believed every personal trial
   was free and walked into all of them.
2. `score()` only read `c.effects`, but every Ordeal puts its rank-up in
   `success.effects`, so the oracle saw no reason to conquer anything and
   turned around at the Fourth Ordeal every single time. Archon was
   reported as 0% for that reason alone.
3. The documented command `node tools/sim.js random 8000` passed `8000` as
   the *origin*, silently fell back to the Ash Wards, and ran the default 6000
   lives. The argument order is `policy origin n`.
