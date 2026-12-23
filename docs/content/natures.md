# Aspects and Flaws that change how you play

`js/modules/natures.js`. Each of the 14 Aspects and 14 Flaws has one rule of
its own, in force from the Appraisal on. The rule is shown at the Appraisal and
on the Status page (`Natures.aspect(id)`, `Natures.flaw(id)`), so the text and
the rule live side by side in the two tables at the top of the file.

A rule may define `roll` (a roll rule), `fx` (change what happens), `heal`,
`weight` (what tends to come up), `ability`, `locked`, `after`, `note` (a line
on a card) or `tool` (something in the bar).
