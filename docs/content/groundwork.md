# The last roll of an Ordeal

`js/modules/groundwork.js`. The last roll used to ignore everything before it.

- **Ground.** Each success inside an Ordeal gains ground and each failure
  loses it (`s.ground`, −2 to +3). It is added to the last roll.
- **What you know.** Some endings are easier for someone who did a particular
  thing earlier (`BOONS`).
- **STEP and RANGE.** The last roll starts harder (`STEP`), but what it needs on
  the die, before ground and knowledge, always stays inside a range by tier:
  5 to 9 in a Second Ordeal, 7 to 9 in a Third, 8 to 10 in a Fifth. Growing moves you inside the
  range, what you did in there takes you below it. Before that, a Third could
  need a 12 on a d10 however well you had prepared.
- **A floor.** From the Second Ordeal on, the die itself has to show 4
  or 5 on that roll (`LEAST`, by tier), whatever is added to it. A big enough bonus
  used to turn a Fifth into "2 or more" and take the danger off the card. Two
  dice, a second throw or a Gift that wins on a 9 still help, because they
  change the die. A tool that would change nothing here is greyed out, and the
  floor is only named in the sum under a roll.
- **What it keeps.** Conquering on a failed last roll costs a stat for good
  (`SCAR`), and the outcome says so.

On the card, what each bonus is worth is behind "What counts on each roll".

The card says how each roll can go before you take it: win, get out at a price
(a near miss), or die (by how many points). `Engine.forecast` gives that number
as `from`. From the Third Ordeal on, any miss at the end is death, and the
card says that instead. The Ward cannot be used there.

`die` counts wounds. When a miss would cost more Vitality than you have, every
miss kills, the card gives that one figure, and dying of a near miss has its own
text (the `bledOut` hook) instead of "you got out".

Every last scene keeps at least two choices open to everyone.

The road to Paragon without a Third Ordeal (`ms_ancient`) is a personal trial
now: with a fixed difficulty it had become the safe way.

## No last roll is lost in advance

`MOST` is what the best way out still open can need on the die at worst (6 in a
First Ordeal, 7 after that). The other ways out can need 2 more. So whatever went
wrong before, one choice keeps at least 40%.
