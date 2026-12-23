# Aspects and Flaws that change how you play

`js/modules/natures.js`. Each of the 14 Aspects and 14 Flaws has one rule of
its own, in force from the Appraisal on. The rule is shown at the Appraisal and
on the Status page (`Natures.aspect(id)`, `Natures.flaw(id)`), so the text and
the rule live side by side in the two tables at the top of the file.

A rule may define `roll` (a roll rule), `fx` (change what happens), `heal`,
`weight` (what tends to come up), `ability`, `locked`, `after`, `note` (a line
on a card) or `tool` (something in the bar).

**Said in words.** A rule with a value carries `say`, a sentence for the player
("You rolled Cunning last time too"). It is shown on the card when it differs
between choices, and always on a roll that can kill, with "(your Flaw)" or
"(your Aspect)" after it. The same sentence is under the die afterwards.

**The strongest tools** can be used once in each Nightmare and cost something
that stays: Burn Blood takes a twentieth of your lifespan each time, Collect
What Is Owed takes Renown. The last roll has a floor as well
([groundwork](groundwork.md)).

**Prices are rarer, bigger, and not one sentence.** The Debt collects every
fourteenth decision, The Unhoused every fourth choice without a roll. Each has a
list of lines and says all of them before one comes back (`nextLine`).
