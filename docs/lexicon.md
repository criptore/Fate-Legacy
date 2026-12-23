# The lexicon

Every name that belongs to the world lives in `js/lexicon.js`, and nowhere else.
Texts use tokens:

| You write | The player reads |
|---|---|
| `{{a rift}} opens` | a Breach opens |
| `three {{rifts}}` | three Breaches |
| `{{A trial}}` | An Ordeal |
| `{{Monsters}}` | Gloams |
| `the {{farside}}` | the Underday |

`{{a ...}}` picks "a" or "an" by itself, an "s" at the end gives the plural, and
a capital first letter gives a capital. All capitals are not supported. Keep
"the" outside: `the {{farside}}`, not `{{the farside}}`.

## Renaming something

Change its line in `TERMS`, and that is all. If the plural is irregular, write
it after a bar: `"Breach|Breaches"`. Then run `node tools/validate.js`.

## Writing with tokens

- In events, packs and catalogues, tokens are filled in when the game loads.
- In a module or in `ui.js`, wrap the string: `Lexicon.text("Your {{gift}}")`.
- `{rival}`, `{opening}` and other names in single braces are something else:
  they are replaced during a life.
- `validate.js` fails on a token that does not exist.
- Players can tap a name to read what it means. The line is in
  `js/modules/glossary.js`, under the same key.

## Ids never change

Chapters (`awakened`), rank ids (`dormant`), flags, Gift ids, event ids and the
`rank` and `type` of a Relic are internal, and saves depend on them. They kept
their first names. `gradeName()` and `typeName()` in `ui.js` turn them into the
words the player sees.

## Old saves

Lives saved before 0.7 contain finished sentences with the old names. They are
translated once, when they are first read: `migrateRun()` for the life in
progress and `migrateLife()` for the Hall of Past Lives.
