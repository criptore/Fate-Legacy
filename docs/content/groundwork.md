# The last roll of a Nightmare

`js/modules/groundwork.js`. The last roll used to ignore everything before it.

- **Ground.** Each success inside a Nightmare gains ground and each failure
  loses it (`s.ground`, −2 to +3). It is added to the last roll.
- **What you know.** Some endings are easier for someone who did a particular
  thing earlier (`BOONS`).
- **STEP and RANGE.** The last roll starts harder (`STEP`), but what it needs on
  the die, before ground and knowledge, always stays inside a range by tier:
  5 to 9 in a Second Nightmare, 8 to 10 in a Third. Growing moves you inside the
  range, what you did in there takes you below it. Before that, a Third could
  need a 12 on a d10 however well you had prepared.
- **What it keeps.** Conquering on a failed last roll costs a stat for good
  (`SCAR`), and the outcome says so.

The card says how each roll can go before you take it: win, get out at a price
(a near miss), or die (by how many points). `Engine.forecast` gives that number
as `from`. From the Third Nightmare on, any miss at the end is death, and the
card says that instead. The Ward cannot be used there.

Every last scene keeps at least two choices open to everyone.

The road to Saint without a Third Nightmare (`ms_ancient`) is a personal trial
now: with a fixed difficulty it had become the safe way.
