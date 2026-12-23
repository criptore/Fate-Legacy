# New origins: A Sworn House, The Evacuation Camps

Origin is the difficulty setting. From hardest to easiest: The Ash Wards, **The
Evacuation Camps**, A Bastion Town, **A Sworn House**, A High House.

## A Sworn House
A Lesser House that swore an oath to a High House, before you were born.

- **Stats and Bloodline.** Between a Bastion Town and a High House. Its own Trait
  is the common Bloodline (59%); a High House's blood is rare (about 2% each).
- **Before Black Noon.** Gets the family's offer to prepare you.
- **Your Grandmother's Relic** (Kindled). She gives it to you while she still can,
  or you ask her to keep it.
- **The Oath Is Called** (Warden). Go (*Kept the Oath*), send a cousin, or refuse.

## The Evacuation Camps
A Breach swallowed the region you were born in, and you grew up in a camp.

- **Stats and Bloodline.** Willpower, Perception and Cunning, at a cost in body
  and standing. Your First Ordeal is graded a little more generously (deviation
  +1; the Ash Wards get +2).
- **Letters From The Camp** (Kindled). One from every family in your row.
- **Going Back** (Warden). The Relief Army is retaking your region. Join it, go
  back to the camp and teach (*Back to the Camps*), or say no.

Your house and your region are never named.

## Code
An `ORIGINS` entry may carry a `deviation` (it adjusts the grade), read by
`awardFlaw`. The pack also sets each Bloodline's weight for the new origins
(without that, all of them would weigh 1 and the old suns' blood would be common),
adds the origins to the matching Gift biases, and sorts the list by difficulty.

## Numbers
`sim.js random <origin> 6000`, share of lives reaching Champion or higher: Ash
Wards 16%, Camps 21%, Bastion Town 23%, Sworn House 29%, High House 32%.
