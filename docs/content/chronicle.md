# The Chronicle

A module (`js/modules/chronicle.js`) that writes each life's history as it
happens, and shows it as a timeline on the end screen.

## What it records

After each choice it compares the state with the previous one and writes down
what changed. It needs nothing from the packs, so it records their content too
(new Ordeals, Relics, Thralls, achievements, the rival).

| Moment | Example |
|---|---|
| Birth | `Born in the Ash Wards.` |
| An Ordeal entered or won | `Entered an Ordeal: The Iron Orchard.` / `Won The Iron Orchard.` |
| The Gift and the Price | `Given a Gift, Ember, and a Price, The Unspent.` |
| Black Noon | `Taken to the Underday: The Ruined Belfry.` |
| A rank | `Became a Champion.` |
| A Relic, a Thrall, a Thrall lost | `An Orchard Gardener died in your place.` |
| A Spark, a company, a Bloodline | `Founded the Second Watch.` |
| An achievement | its name and description |
| A deadly roll passed by 0 or 1 | a line naming the event |
| The death | the cause, as on the end screen |

The list is capped at 120 entries. When it is full, the oldest entry after the
birth line is dropped. A life saved before the module existed starts its
chronicle at the next choice, with a line saying so.

## Where it shows

- **End screen:** the full timeline, with **Copy as text** and
  **Download .txt** buttons.
- **End screen tile:** *Remembered as*, an epithet for the life. It is chosen
  from how the life ended (*the Betrayed*, *Who Became Light*), then from what
  happened in it (*Founder*), then from the highest attribute (*the Unbending*,
  *the Quiet Knife*).
- **Status page:** the last five entries.

## Numbers

From 3,000 random lives:

- a life has 13 entries at the median and 39 at most;
- there are about 1.2 close calls per life.
