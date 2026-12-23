# The Rival

A module (`js/modules/rival.js`) that gives some lives a rival: someone who came
home from Black Noon the same winter as you, and who stays in your life for as
long as you both live.

## How it works
- **When.** *Someone Else Who Made It* (`rv_meet`) is an ordinary Warden event,
  drawn at most once. The rival only exists once it is drawn.
- **Who.** A name, a background and a Gift that is not yours.
- **Standing.** From -3 (would kill you) to +3 (would die for you). It starts at
  -1, and your choices move it.
- **Rank.** Each time you go up, they have a 60% chance to follow. They never go
  above Paragon, because only three people were Archons before the player. When
  they are ahead of you, the `rival_ahead` flag is set.

## Events

| id | when | what |
|---|---|---|
| `rv_meet` | Warden, random, once | first meeting |
| `rv_gate` | Warden or Champion, recurring | the same Breach, two Gifts |
| `rv_news` | recurring | you hear how they are doing |
| `rv_duel` | standing -2 or less, once | they come for you (fatal, `murdered`) |
| `rv_rescue` | standing 2 or more, once, up to Paragon | they come back for you |
| `rv_fall` | once | they die somewhere you were not |

Achievements: *Only One of You* and *Saved by a Rival*. The Status page and the
end screen both show the rival.

## Numbers
6,000 random lives: 46% of the lives that reach Warden meet one (34% of all
lives), at a median age of 36. About 0.2% of all lives are killed by their rival.
