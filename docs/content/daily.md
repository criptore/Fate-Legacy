# The life of the day

`js/modules/daily.js`. The date (UTC) is the seed: same Origin, name, Aspect,
scenes and dice for everyone, so only the choices differ. Every draw goes
through `Rng` (`js/hooks.js`), seeded per event, so a different choice does not
shift the dice of the next scene. The end screen gives a four-line result to
paste, without spoilers.

**New code must draw from `Rng.next()`, never `Math.random()`**, or two players
stop living the same life. A release that changes content changes the life of
that day for people who have not played it yet.
