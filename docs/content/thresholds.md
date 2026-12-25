# Thresholds

`js/packs/thresholds.js`. The four moments every life goes through used to be
one screen with one button each, identical in every life. Playtesters quoted
them as the first thing they skipped in a second life.

| Moment | Scenes | Replaces |
|---|---|---|
| Last hour awake | `ln_*` (7) | `as_lastnight` |
| Waking from the First Ordeal | `wk_*` (7, one for each `ln_*`) | `fn_resolve` |
| Leaving on Black Noon | `nn_*` (5) | `sl_solstice` |
| Coming home a Warden | `hm_*` (5) | `sl_return`, once a life has reached Warden |

- `data.js` and the Ordeals still point at the old ids. `swap()` changes
  `s.pending` right after a choice, so an Ordeal pack needs nothing special: end
  it on `fn_resolve` or `sl_return` as before.
- A last hour and its waking scene are a pair. Flags `ln_*` say what was done
  before falling asleep, and the waking scene answers it.
- `born` limits a last hour to some Origins: `town`, `tents` or `house`.
- What was already shown is kept in `localStorage`, key
  `fatelegacy.thresholds`. A scene does not come back until the others of its
  kind have been shown. Lives with a seed ignore it.
- `{spark}` and `{warden}` give the full explanation until a life has got that
  far, and one line afterwards. `sl_after`, the page about the winter, follows the
  waking scene until the player has read it once.
- `{told home}`, `{told nobody}`, `{new hands}`, `{down the well}` and
  `{leaving the keys}` (`STEP`) are the outcomes that every life passes through,
  each in several versions. A life never gets the one this device saw last.
- `{price moment}` describes the player's Price arriving, one line for each
  Price. Also used by `aw_flaw` and `aw_flaw_aspect`.

Later scenes that answer these are in `calls.js`: `th_ennis_again`,
`th_shoes_again`, `th_nadia_again`, `th_luka_again`.
