/* =============================================================
   MODULE — ENDINGS
   Every life ends in exactly one of these. They are kept on this
   device, with the feats you have seen, and the home screen shows
   what is still missing: a hint, never the way.

   The first test that passes wins, so the list goes from the
   strangest to the plainest. Adding one is one line here.
   Storage: localStorage "fatelegacy.feats" = { endings:{id:date}, feats:{flag:date} }
   See docs/content/endings.md.
   ============================================================= */
(() => {
  const has = (s, f) => s.flags.includes(f);
  const E = (id, name, line, hint, test, rare) => ({ id, name: Lexicon.text(name), line: Lexicon.text(line), hint: Lexicon.text(hint), test, rare });
  const ENDINGS = [
    E("woven", "Woven In", "You aren't a person any more. You're one of the rules the world runs on.", "Become one of the world's own rules.", s => s.causeKind === "woven", true),
    E("beyond", "Over The Edge", "You walked to the end of the world, and you didn't stop.", "Find the end of everything, and take a step.", s => s.causeKind === "beyond", true),
    E("enough", "Enough", "You mended a gate on a hill for a farmer, and then you got a job looking after the village clocks.", "Get past the Fifth {{trial}}, and take a job on a hill.", s => s.farewell === "fw_enough", true),
    E("ferry", "The Other Side", "You rowed people across a river for the rest of your life. There was a bridge. They came anyway.", "Get past the Fifth {{trial}}, and buy something second-hand.", s => s.farewell === "fw_ferry", true),
    E("funeral", "Standing At The Back", "Four hundred thousand people came to bury you. You thought the music was good.", "Get past the Fifth {{trial}}, and don't correct a mistake.", s => s.farewell === "fw_funeral", true),
    E("laid_down", "Tea Going Cold", "You left your cup on the table, half full, and walked out. Nobody ever found out where you went.", "Walk away from a life before it's over.", s => s.causeKind === "laid_down"),
    E("divine", "A Short Day", "You were a sun. For a sun, you didn't last long.", "Reach the last rank, and still die.", s => s.rank >= 6, true),
    E("written", "Written Out", "The last thing you wrote was signed by somebody else.", "Let something else write with your hand until it's done.", s => /^Written out/.test(s.cause ?? ""), true),
    E("overreach", "Not Your Size", "It was made for somebody a rank above you, and it showed.", "Die where you shouldn't have been able to go.", s => s.overreach && s.causeKind === "nightmare", true),
    E("twice", "Twice In The Same Place", "You went back in, and it killed you again.", "Spend your Anchor, and then die in that same {{trial}}.", s => s.anchorUsed && s.currentTrial?.name === s.anchorUsed, true),
    E("dynasty", "The House Goes On", "They hang your portrait on the stairs. It doesn't look much like you. Everyone touches the frame on the way down.", "Die of old age, and leave a house that doesn't need you.", s => s.causeKind === "age" && s.house && !s.house.fallen && s.house.strength >= 5, true),
    E("ancient", "The Slow Road", "It took you longer than anyone alive, but you got there.", "Reach {{r3}} without the Third {{trial}}.", s => has(s, "ancient_path") && s.rank >= 3, true),
    E("ruin", "Everything You Built", "Your people were gone, your house had fallen, and you were still there.", "Outlive all that you founded.", s => (s.house?.fallen || s.org?.gone) && s.causeKind === "age", true),
    E("spirit", "Out Of The World", "Nobody knew how to bury what you'd become, so they lit a lamp for you.", "Die past the rank of {{r4}}.", s => s.rank === 5, true),
    E("sovereign", "An Empty Throne", "Seven cities asked for the body. There wasn't one.", "Die {{a r4}}.", s => s.rank === 4),
    E("echoes", "They Went First", "Everything that ever fought for you died before you did.", "Lose three {{thralls}}, and then yourself.", s => (s.echoesLost ?? 0) >= 3),
    E("chain", "The {{disaster}}", "Every {{rift}} opened at once, and you were standing near one.", "Be alive when the {{rifts}} open together.", s => s.causeKind === "chain"),
    E("war", "Other People's War", "Both sides counted you as one of theirs.", "Die in a war you didn't start.", s => s.causeKind === "war"),
    E("unmade", "Unmade", "You tried to become something more, and your body couldn't take it.", "Fail an ascension.", s => s.causeKind === "ascension"),
    E("hollow", "Nobody Home", "Your body came home. It's polite, and it doesn't know its own name.", "Lose your soul, and leave your body behind.", s => s.causeKind === "hollow"),
    E("lost", "No Way Back", "Somewhere in the {{farside}} there's a person looking for a door.", "Die at home while your mind is still in the {{farside}}.", s => s.causeKind === "lost"),
    E("murdered", "It Was A Person", "You survived all those {{monsters}}, and then a person killed you.", "Be killed by one of your own.", s => s.causeKind === "murdered"),
    E("saint_bed", "Nine Hundred Years", "You lived so long that nobody remembered the name of what killed you.", "Die of old age, as {{a r3}}.", s => s.causeKind === "age" && s.rank === 3),
    E("master_bed", "Three Hundred Winters", "You were in your own bed. You had to be told whose century it was.", "Die of old age, as {{a r2}}.", s => s.causeKind === "age" && s.rank === 2),
    E("awakened_bed", "An Ordinary Miracle", "You were {{a r1}}, and you got old. People came from other cities to ask you how.", "Die of old age, as {{a r1}}.", s => s.causeKind === "age"),
    E("eighth", "The Eighth Regent", "There used to be seven of them on that mountain.", "Die at the foot of the Empty Throne.", s => s.causeKind === "nightmare" && s.currentTrial?.id === "qn_crown", true),
    E("between", "Nothing To Bury", "Between one light and the next there's a cold place with no floor. You're still falling through it.", "Die in the Dark Between.", s => s.causeKind === "nightmare" && s.currentTrial?.id === "qn_quiet", true),
    E("saint_fall", "The Fall Of {{a r3}}", "It was seen from four hundred miles away. Children were told that it was weather.", "Die {{a r3}}, on your feet.", s => s.rank === 3),
    E("first", "Never Woke", "Something in your First {{trial}} killed you. Back home, your body looks as if it's only asleep.", "Don't survive the First {{trial}}.", s => s.rank === 0 && s.chapter === "aspirant"),
    E("winter", "The Longest Night", "You came back from the first {{trial}}. The {{farside}} kept you.", "Don't survive the winter.", s => s.rank === 0),
    E("so_close", "All But The Last Thing", "You'd won everything in there, one thing after another. There was one left.", "Die on the last roll of {{a trial}} after winning the ones before it.", s => s.causeKind === "nightmare" && (s.ground ?? 0) >= 2),
    E("third_door", "In Pencil", "There's a list of {{r3s}} in the registrar's desk, and your name's on it in pencil. She hasn't rubbed it out.", "Die in a Third {{trial}} before you ever get to the end of it.", s => s.causeKind === "nightmare" && s.currentTrial?.tier === "third" && !Groundwork.isLast(Engine.eventById(s.current))),
    E("minutes", "Struck From The Minutes", "The motion was carried. Somebody has written your name at the bottom, and spelled it wrong.", "Die in the Assembly of Mouths.", s => s.causeKind === "nightmare" && s.currentTrial?.id === "tn_assembly"),
    E("asleep", "Don't Wake It", "A whole country turned over in its sleep, and you were on the side it turned to.", "Die in the Sleeping Country.", s => s.causeKind === "nightmare" && s.currentTrial?.id === "tn_continent"),
    E("overboard", "Ten Thousand And One", "There are ten thousand ships out there, and every one of them rang its bell for you. They couldn't stop.", "Die with the Endless Fleet.", s => s.causeKind === "nightmare" && s.currentTrial?.id === "tn_fleet"),
    E("second", "One Door Too Many", "You'd walked out of one of those before. You thought it would help.", "Die in a later {{trial}}.", s => s.causeKind === "nightmare"),
    E("gate", "On Duty", "The phone rang, and you went. That's all it says on the plaque.", "Die at {{a rift}}.", s => s.causeKind === "gate"),
    E("wounds", "A Thousand Small Ones", "No single wound killed you. All of them together did.", "Simply run out of blood.", () => true),
  ];

  const KEY = "fatelegacy.feats";
  const read = () => { try { const b = JSON.parse(localStorage.getItem(KEY)); return { endings: b?.endings ?? {}, feats: b?.feats ?? {} }; } catch { return { endings: {}, feats: {} }; } };
  const write = b => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
  const of = s => ENDINGS.find(e => e.test(s));

  /* Found when the end screen shows it, not at the death: with an Anchor a
     death may still be taken back. */
  function record(s) {
    if (s.ending) return s.ending;
    const box = read(), e = of(s), today = new Date().toISOString().slice(0, 10);
    const fresh = s.flags.filter(f => ACHIEVEMENTS[f] && !box.feats[f]);
    s.ending = { id: e.id, isNew: !box.endings[e.id], feats: fresh };
    box.endings[e.id] ??= today;
    for (const f of fresh) box.feats[f] = today;
    write(box);
    paint();
    return s.ending;
  }

  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  Hooks.on("endExtraTop", s => {
    const r = record(s), e = ENDINGS.find(x => x.id === r.id), n = Object.keys(read().endings).length;
    const box = document.createElement("section");
    box.className = "ending";
    box.innerHTML = `<span class="kicker">${r.isNew ? "New ending" : "Ending"}${e.rare ? " · rare" : ""} · ${n} of ${ENDINGS.length} found</span>
      <h3 class="ending-name">${esc(e.name)}</h3><p>${esc(e.line)}</p>
      ${r.feats.length ? `<p class="ending-new">First time: ${r.feats.map(f => esc(ACHIEVEMENTS[f].name)).join(", ")}.</p>` : ""}`;
    return box;
  });

  let home = null;
  function paint() {
    if (!home) return;
    const box = read(), found = Object.keys(box.endings).length;
    if (!found) { home.innerHTML = ""; return; }
    const feats = Object.entries(ACHIEVEMENTS), seen = feats.filter(([f]) => box.feats[f]);
    home.innerHTML = `<h3 class="section-title">What you've seen</h3>
      <details class="found"><summary>Endings: ${found} of ${ENDINGS.length}</summary><ul>${ENDINGS.map(e => box.endings[e.id]
        ? `<li><b>${esc(e.name)}</b><span>${esc(e.line)}</span></li>` : `<li class="hid"><b>?</b><span>${esc(e.hint)}</span></li>`).join("")}</ul></details>
      <details class="found"><summary>Feats: ${seen.length} of ${feats.length}</summary><ul>${seen.map(([, a]) =>
        `<li><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></li>`).join("")}${seen.length < feats.length ? `<li class="hid"><b>?</b><span>${feats.length - seen.length} more that you haven't done.</span></li>` : ""}</ul></details>`;
  }
  Hooks.on("home", container => {
    home = document.createElement("section");
    home.className = "daily";
    container.appendChild(home);
    paint();
  });

  globalThis.Endings = { list: ENDINGS, of, record };
})();
