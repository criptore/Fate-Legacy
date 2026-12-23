# Module: Powers

(Internal name: Aspect Abilities.) A Gift is more than a line of flavour: it has
up to four Powers that the player uses, and pays for with Essence.

## How it plays
Unlocked Powers are buttons above the choices of any event that has a roll. Tap
one to arm it, then pick a choice:

- If the choice rolls, the Power spends its Essence and adds to that roll. The
  roll line shows it.
- If the choice does not roll, nothing is spent.
- One Power per event.

| Unlocked at | Bonus on the Gift's own attributes | Otherwise | Essence |
|---|---|---|---|
| First Ordeal won (with the Price) | +2 | +1 | 1 |
| Warden | +3 | +1 | 1 |
| Champion | +4 | +1 | 2 |
| Paragon | +6 | +1 | 4 |

- **Personal trials** (`dcSelf`) take about half the bonus on the Gift's own
  attributes (+1, +2, +2, +3): they measure you, and your Gift is already
  part of you. Until v0.6.1 they took +1 whatever the tier while the button
  still advertised +6, so a Paragon paid 4 Essence for +1 without being told.
  The button now shows what the Power adds to the choices on screen, and
  every choice card shows its own number while a Power is armed.
- **Names.** Each of the 14 Gifts has its own four names (Shadow: *Out of
  the Light*, *Second Silhouette*, *Where The Light Isn't*, *The Long Dusk*; Iron:
  *Hard Grain*, *Forge Stance*, *Unbending*, *Living Bulwark*...).
- **Where it shows.** The Status page lists your Powers, and the end screen
  counts how many times you used them.

**The trade-off.** Going down a Well takes Essence. A Warden who spends it on
every roll never has enough for a Second Ordeal.

## Numbers
6000 lives per policy, `citadel` origin, against a player who arms the best
affordable Power on every dangerous roll and keeps 40 Essence in reserve:

- **random:** Paragon or higher goes from 3.0% to 3.1%.
- **skilled:** Paragon 18.8% to 17.1%, Archon 4.8% to 6.0%.
- **climber:** Archon 3.8% to 5.1%, Luminary 0.4% to 1.2%.
