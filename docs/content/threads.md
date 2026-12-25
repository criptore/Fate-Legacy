# Threads

`js/packs/threads.js`. One long story per life, from the first scenes of a
Champion. It comes back every three or four scenes, it asks for a decision each
time, and it ends. There are three, and a player gets the next one in each new
life (`localStorage["fatelegacy.thread"]`; the first is drawn at random, and the
daily life draws its own from the seed).

| id | Story | Scenes |
|---|---|---|
| `count` | Minnie Hatch files the Breaches nobody admits to | `tc_basement`, `tc_thursday` or `tc_village`, `tc_map`, then `tc_handwriting`, `tc_dinner` or `tc_everybody_knows`, `tc_last_card` |
| `boy` | A child on the other side, one year older each time | `ob_seven`, `ob_eight`, `ob_nine`, `ob_twelve`, `ob_seventeen` |
| `second` | Pip Crane, who has always come second | `sp_well`, `sp_bath`, `sp_turn`, `sp_second_cup`, `sp_last` |

- Each choice queues the next scene with `later`. A scene can come at any rank
  from Champion to Luminary, so its text never says which rank you are.
- `%since%` is the time since the last scene of the story, `%whole%` since the
  first one, in words. `%hatch%` introduces whoever keeps the binder now.
- A last choice has an `end`: one line, shown on the Status page and on the last
  page (`afterwards.js`).
- Adding a story: a list of scenes made with `scene(...)`, an entry in `ORDER`,
  `FIRST`, `TITLE` and `OPEN`.

In *The binder*, only somebody who picks up the pencil gets the years of circles.
A failed attempt to draw the circle round the Archon's own table leads to
`tc_again`, where she offers it a second time.
