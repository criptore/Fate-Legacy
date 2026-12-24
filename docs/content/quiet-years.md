# The quiet years

`js/packs/quiet-years.js`. Thirty-five scenes for the time between two
Nightmares, for the Awakened, Ascended and Transcendent chapters. Each happens
at most once per life.

**Why.** Players leave during the years between Nightmares, where the same few
duty events came back with the same text. They also asked for people: the
rival was the only named person who lasted.

**The cast.** Four people are drawn when a life begins and kept in `s.cast`,
so they are saved with the run: whoever raised you (depends on the Origin), a
partner, a boy on the roof of a bus, and the dispatcher who reads you your
calls. Write them as `{home}`, `{homeRole}`, `{mate}`, `{mateFirst}`, `{kid}`
and `{clerk}` in any event text, not in a choice's label.

**Lines that depend on an earlier choice.** `{?flag:shown if you have it|shown
if not}` works in any event or outcome text. It cannot be nested.

**Threads that come back:**

| First scene | Later scenes |
|---|---|
| `qy_partner` | `qy_stairs`, `qy_wedding`, `qm_mate_last` |
| `qy_bus` | `qy_kid_infected`, `qy_kid_wakes` or `qy_kid_lost`, `qm_kid_grown`, `qs_school` |
| `qy_clerk` | `qy_clerk_last`, `qs_list` |
| `qy_dinner` | `qy_ill`, then `qm_favour` if you went to a clan |
| `qy_widow` | `qm_merrow` |
| `qy_mill` | `qm_mill` or `qm_mill_gone` |
| `qm_eleven_days` | `qs_wall` |
| `qm_runaway` | `qs_brandt` |

**Ages.** `under_N` and `past_N` (35, 40, 60, 70, 80, 100, 150, 220) are flags
kept up to date by this pack, so that an ordinary person is never two hundred
years old. Always ask for them with `none` (`none:["under_80"]` means 80 or
more): a scene that names a flag in `all` or `any` is treated as the sequel of
a choice, and keeps its full weight from one life to the next.

**Checks.** Personal ones use `dcSelf`, so the odds stay between 50 and 70%
however strong you are. Fights scale with rank and years like any other Gate.

## Small hours

`js/packs/small-hours.js`. Twenty more scenes, unconnected but for two pairs
(`sh_tiny` and `sh_tiny_again`, `sh_impostor` and `sh_impostor_again`), two
Memories and an Echo. They exist for variety: two lives in a row should not be
filled with the same evenings.

The person at home is introduced with their role the first time they are named,
and again whenever eight scenes have gone by without them.
