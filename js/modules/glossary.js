/* =============================================================
   MODULE — WHAT A WORD MEANS
   The first time one of this world's words appears in a text, it is
   underlined, and tapping it shows one line that says what it is.
   WORDS is keyed by the names in js/lexicon.js, so renaming one there
   renames it here too.

   Glossary.mark(html)  underlines the words of an escaped text
   Glossary.list()      every word with its line, for the guide
   See docs/content/glossary.md.
   ============================================================= */
(() => {
  /* One sentence or two, in words a new player already knows. */
  const WORDS = {
    caller:   "Whatever put the sun out. It marks people and sends them into {{trials}}. Nobody knows what it wants.",
    trial:    "A strange place you wake up in, with something wrong in it. End what's wrong and you come home stronger. Fail and you die.",
    novice:   "Someone with the fingerprint on their wrist who hasn't been through {{a trial}} yet.",
    noon:     "The winter day when the sun goes out. Everyone who has survived one {{trial}} is taken to the {{farside}}.",
    gift:     "The power the {{caller}} gave you. Nobody else has the same one.",
    power:    "Something your {{gift}} lets you do. You can spend Essence to use it on a roll.",
    price:    "The weakness that came with your {{gift}}. You keep it for life.",
    core:     "The small fire under your ribs that holds your Essence. {{Monsters}} have at least one too.",
    cinder:   "A piece of a dead {{monster}}'s {{core}}. Collect enough and you can grow a second {{core}}, or have something made from them.",
    blood:    "What your family passed on to you. It has nothing to do with your {{gift}}.",
    relic:    "An object you brought back. It raises your attributes, and you can use it on a roll.",
    thrall:   "A copy of something you killed. It fights for you, and it can die in your place.",
    farside:  "The dark country under the {{homeside}}. {{Monsters}} live there, and so do a few towns of people.",
    homeside: "The normal world, where you were born.",
    rift:     "A hole between the two worlds. {{Monsters}} come out of it until somebody closes it.",
    crossing: "A way home from the {{farside}}. You find one and walk through it.",
    well:     "A pit in the {{farside}} with a harder {{trial}} at the bottom. Winning it takes you up a rank.",
    fort:     "A walled town where people are safe, more or less.",
    realm:    "The lands and people that belong to {{a r4}}.",
    deadsun:  "The battlefield where one of the old suns fell. Its bones are as big as mountains.",
    house:    "One of the three families that run most of the world.",
    lesser:   "A smaller family that works for one of the {{houses}}.",
    husk:     "A body that's still walking around with nobody left inside.",
    stranded: "Someone whose body died at home while they were in the {{farside}}. They can't come home until they're {{a r2}}.",
    disaster: "The day {{wells}} started opening everywhere at once.",
    monster:  "A monster from the {{farside}}. The deeper it comes from, the worse it is.",
    dark1: "The weakest sort of monster. A trained person with a good knife can kill one.",
    dark2: "A monster that kills soldiers. {{A r1}} can beat one, if nothing goes wrong.",
    dark3: "A monster that a dozen {{r1s}} can't stop. It takes someone who has won two {{trials}}.",
    dark4: "A monster that can empty a town in one night. There are about seven people alive who can fight one.",
    dark5: "A monster that can empty a city. Everybody runs from it, and so should you.",
    dark6: "A monster the size of the place it lives in. Three people in the world could fight one.",
    dark7: "The worst there is. Almost nobody has seen one and lived.",
    r0: "The first rank: someone who survived one {{trial}}.",
    r1: "The second rank: someone who came home from the {{noon}}. {{R1s}} are the ones who get called when {{a rift}} opens.",
    r2: "The third rank. {{R2s}} have won a Second {{trial}}, and live for about three hundred years.",
    r3: "The fourth rank. There are only seven {{r3s}} alive. They have a second, much bigger body.",
    r4: "The fifth rank. Only three people had reached it before you.",
    r5: "The sixth rank: a small sun that used to be a person.",
    r6: "The seventh and last rank: a real sun.",
  };
  /* Words of the game itself, which are not in the lexicon. */
  const PLAIN = {
    Essence: "What fuels your {{powers}}. It's the {{core}}'s fire, and killing {{monsters}} gives you more.",
    Tether:  "What still ties you to home and to the people there. It gets thinner as you climb.",
    Anchor:  "A way back. If {{a trial}} kills you, it takes you to the start of that {{trial}}, once in a life.",
  };

  const capital = t => t[0].toUpperCase() + t.slice(1);
  const meaning = {};          // every form a text may use -> [name, line]
  const names = [];            // in the order above, for the guide
  for (const [k, line] of Object.entries(WORDS)) {
    const name = capital(Lexicon.text(`{{${k}}}`)), many = capital(Lexicon.text(`{{${k}s}}`));
    const entry = [name, Lexicon.text(line)];
    names.push(entry);
    for (const form of [name, many, Lexicon.text(`{{${k}}}`), Lexicon.text(`{{${k}s}}`)]) meaning[form] = entry;
  }
  for (const [name, line] of Object.entries(PLAIN)) names.push(meaning[name] = [name, Lexicon.text(line)]);

  /* Longest first, so "Lesser House" is not read as a "House". "Well," and
     "Well." at the start of a sentence are the ordinary word. */
  const WORD = new RegExp(`(?<![\\w-])(${Object.keys(meaning).sort((a, b) => b.length - a.length).join("|")})(?![\\w-])(?!(?<=\\bWell)[,.…])`, "g");

  /* `html` is text that has been through escape(): no tags but <br>. Each
     word is underlined once per text. */
  function mark(html) {
    const done = new Set();
    return html.replace(WORD, form => {
      const entry = meaning[form];
      if (done.has(entry)) return form;
      done.add(entry);
      return `<button type="button" class="term" data-term="${form}">${form}</button>`;
    });
  }

  if (typeof document !== "undefined") {
    let tip = null, from = null;
    const close = () => { tip?.remove(); from?.setAttribute("aria-expanded", "false"); tip = from = null; };
    function open(b) {
      const [name, line] = meaning[b.dataset.term];
      close();
      from = b;
      b.setAttribute("aria-expanded", "true");
      tip = document.createElement("div");
      tip.className = "term-tip";
      tip.setAttribute("role", "status");
      const strong = document.createElement("b");
      strong.textContent = name;
      tip.append(strong, " ", line);
      document.body.appendChild(tip);
      /* Under the word, or above it when there is no room, inside the screen. */
      const r = b.getBoundingClientRect(), gap = 8;
      const x = Math.max(gap, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, innerWidth - tip.offsetWidth - gap));
      const below = r.bottom + gap + tip.offsetHeight < innerHeight - 60;
      tip.style.left = `${x + scrollX}px`;
      tip.style.top = `${scrollY + (below ? r.bottom + gap : Math.max(gap, r.top - gap - tip.offsetHeight))}px`;
    }
    document.addEventListener("click", e => {
      const b = e.target.closest?.(".term");
      if (b && b !== from) open(b); else close();
    });
    addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  globalThis.Glossary = { mark, list: () => names };
})();
