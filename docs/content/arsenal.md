# What you have at hand

`js/modules/arsenal.js`. One bar above the choices holds everything you can
spend on a roll: Gift Powers, Relics, Thralls and signs. You arm one
thing, the cards show what it changes, and it is paid for when you roll.

| Relic type | Use | Rests |
|---|---|---|
| Weapon | fights: two dice, the better one kept | 8 decisions |
| Armor, Garment | takes up to 6 Vitality of damage from the roll | 8 |
| Charm | a failed roll is thrown again | 10 |
| Utility | +3 on Perception and Cunning | 6 |
| Bloodline | +3 on Willpower and Essence | 10 |

**Second throws** (a Charm, the Knot) need not be readied. When a roll fails and
you hold one, the game stops on the die and asks (`Arsenal.late`, `askAgain` in
`js/ui.js`). The throw is already saved, so reloading does not change it.
Using one Charm puts all of them to rest, and a Charm that takes back your own
death breaks (`s.broken`).

The bar lists everything you own, always. What is resting, has no use here, or
would not improve any roll here (`helps`) is greyed out and says which.

The bar opens by itself when a card can kill you, even if you keep it closed.

A **Thrall** can be sent to fight in your place. It rolls with its own strength
(by rank: 12, 17, 26, 38, 50, 62, 74), you take no wounds and gain nothing
but renown, and a miss that would have killed you destroys it. The scene's own
outcome is written for somebody who was there, so a fight fought by a Thrall has
outcomes of its own (`WON`, `LOST`, `GONE`).

Other modules add tools with `Arsenal.add(s => [tool])`; the fields are listed
at the top of the file. State: `s.armed`, `s.rest`.
