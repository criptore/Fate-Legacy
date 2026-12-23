# Pacing

`js/modules/pacing.js`, with the draw rules in `nextEvent` (`js/engine.js`).

What comes next, in order:

1. what a choice or a chain put there (`goto`, a Nightmare's entry);
2. an answer to something you did, once it is due (`later:{ id, in:n }`);
3. a scene this life has not read and this rank has not dealt (a recurring scene
   comes once per rank), or, after five scenes in a rank, a Seed (more and more
   likely);
4. when a rank has nothing new, the next Seed, at once, if you are ready for it;
5. otherwise *The Years Between*: the years pass in one card, longer each time,
   and one of the answers is to go looking for the next Seed, which trains you to
   what it asks for and takes years;
6. something already seen, the least worn first.

Between lives (`localStorage["fatelegacy.recent"]`): the Nightmares and
solstice regions of recent lives wait until the others have been dealt, scenes
of the last two lives weigh a tenth (unless they follow a flag). A scene this
player has never read always goes before one they have. A
returning event opens on a text you have not read. One-button steps you know
are told in a line instead of dealt. Seeded lives ignore all of it.

Measured on 700 players of three lives: scenes repeated inside a long life went
from 43% to 5%, and scenes of a third life already seen from 74% to 47%.
