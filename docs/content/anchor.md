# The Anchor

`js/modules/anchor.js`, asked for in issue #52. Optional, chosen when the life
begins. The state is kept each time you enter a Nightmare; if you die inside,
you are asked, once per life, whether to go back to its threshold. The
chronicle, the end screen and the end card say that you did. The death you took
back leaves no entry in the Hall of Past Lives. Whether you have one is written under the option, and again above the choices of
every scene in a Nightmare. The life of the day has no
Anchor.

**The second time through** is not the same pages again. After coming back,
`s.recall` holds what was tried and where you died:

- each page opens on what you remember of it (`LINES`: the threshold, the way,
  the place where you died, and the pages you never reached), followed by the end
  of the scene only. Pages you never reached are shown whole;
- every choice you tried says how it went last time;
- the threshold has one choice that only somebody who died in here could make
  (`MEMORY`, one per Nightmare). It gains two points of ground and teaches what the
  last roll asks about.
