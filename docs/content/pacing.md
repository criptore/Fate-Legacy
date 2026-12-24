# Pacing

`js/modules/pacing.js`, with the draw rules in `nextEvent` (`js/engine.js`).

What comes next, in order:

1. what a choice or a chain put there (`goto`, an Ordeal's entry);
2. an answer to something you did, once it is due (`later:{ id, in:n }`);
3. a scene this life has not read and this rank has not dealt (a recurring scene
   comes once per rank), or, after five scenes in a rank, a Well (more and more
   likely);
4. when a rank has nothing new, the next Well, at once, if you are ready for it;
5. otherwise *The Years Between*, once: the years pass in one card, and one of
   the answers is to go looking for the next Well. If you do not, it comes next
   anyway, and the years have trained you to what it asks for. Turning it down
   brings more years, then the Well again;
6. something already seen, the least worn first. The Years Between never come
   twice running.

**The end is said before it comes.** With a tenth of a lifespan left, *The Last
Good Years* tells you how long you have: look for one more Well, stay home, go
round to everyone you owe something, or go back to work. Until then, the empty
years never take more than six tenths of what is left.

Between lives (`localStorage["fatelegacy.recent"]`): the Ordeals and
Black Noon regions of recent lives wait until the others have been dealt, scenes
of the last two lives weigh a tenth (unless they follow a flag). While Kindled,
a scene this player has never read goes before one they have. From Warden on,
a scene read in the last three lives is not dealt at all, and neither is an
answer that was queued (the `stale` hook). A rank with nothing left goes to its
Well, so a second long life is shorter instead of being the first one again.
`always:true` on an event exempts it: the byname, and the way to stop. A
returning event opens on a text you have not read. One-button steps you know
are told in a line instead of dealt. Seeded lives ignore all of it.

Measured on 700 players of three lives: scenes repeated inside a long life went
from 43% to 5%, and scenes of a third life already seen from 74% to 47%. For two
lives that both reach Paragon, the ambient scenes of the second one from Champion
on repeat only the byname scene, and the second life runs 43 decisions against
55.

## The next Well comes by itself

`DUE` in `js/modules/pacing.js` is how many scenes a rank lasts before the next
Well opens, ready or not: 11 for a Warden, 13 for a Champion, 8 for a Paragon, 6 above. The wait
trains the player up to what the Well asks. "Not yet" buys `AGAIN` (6) more. The
line above the title says how close it is ("Third Well: getting close"). What was
not dealt is left for another life.

When no Well is left to wait for (turned down for good), *The Years Between* come
twice in a rank at most. Then the rest passes in one line and *The Last Good
Years* is next.
