# What a word means

`js/modules/glossary.js`. In a scene and in its outcome, the first use of each
word of this world is underlined. Tapping it shows one line that says what it
is; tapping anywhere or Escape closes it. The guide, reopened from the
home screen or the toolbar, lists them all.

`WORDS` is keyed by the names in `js/lexicon.js`, so a renamed word keeps its
line. A new name in the lexicon needs a line here if players will read it in a
scene. A few words of the game itself (Essence, Tether, Anchor) are in `PLAIN`.

Choice cards are not underlined: the whole card is already a button.

## The guide

One page on first launch, in `js/ui.js`. The rest is folded under it when the
guide is reopened. Playtesters skipped the six pages it used to have.
