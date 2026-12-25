# Putting a life down

`js/modules/farewell.js`. Two ways to stop that are not dying, both with
`causeKind: "laid_down"`:

- **Abandon this life**, at the bottom of Status, now ends the life properly: end page, card, place in
  the Hall, and a house for the next life if one is standing.
- **Enough**: three decisions after the Fifth Ordeal, a scene asks whether the
  story stops there. There are three (a gate and a village's clocks, a rowing
  boat, your own funeral), and a player gets the one they have gone longest
  without (`localStorage["fatelegacy.farewells"]`). After that, *The Years
  Between* keeps the answer open.

Each has its own ending (`js/modules/endings.js`). An Anchor does not apply: it
is for an Ordeal that kills you, not for a life you put down.
