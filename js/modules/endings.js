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
  const E = (id, name, line, hint, test, rare) => ({ id, name, line, hint, test, rare });
  const ENDINGS = [
    E("woven", "Woven In", "You are not in the world any more. You are one of the reasons it works.", "Become a law.", s => s.causeKind === "woven", true),
    E("beyond", "Over The Edge", "You kept walking after the last thing there was.", "Find the end of everything, and take a step.", s => s.causeKind === "beyond", true),
    E("enough", "Enough", "You closed a small gate on a hill, and went down to see about the clocks.", "Go past the Fifth Nightmare, and choose to stop.", s => s.causeKind === "laid_down" && s.rank >= 5, true),
    E("laid_down", "Tea Going Cold", "You left your cup on the table, half full, and walked out. Nobody ever found out where you went.", "Walk away from a life before it's over.", s => s.causeKind === "laid_down"),
    E("divine", "A God, Briefly", "Briefly, for a god.", "Reach the last rank, and still die.", s => s.rank >= 6, true),
    E("written", "Written Out", "They were very fine last words. They were not yours.", "Let something finish its sentence.", s => /^Written out/.test(s.cause ?? ""), true),
    E("overreach", "Not Your Size", "It was meant for somebody a rank above you, and it could tell.", "Die where you should not have been able to go.", s => s.overreach && s.causeKind === "nightmare", true),
    E("twice", "Twice In The Same Place", "You went back, and it had waited.", "Spend your Anchor, and then die in that same Nightmare.", s => s.anchorUsed && s.currentTrial?.name === s.anchorUsed, true),
    E("dynasty", "The House Goes On", "They hang your portrait on the stairs. The likeness is poor. Everyone touches the frame on the way down.", "Die of old age, and leave a house that does not need you.", s => s.causeKind === "age" && s.house && !s.house.fallen && s.house.strength >= 5, true),
    E("ancient", "The Slow Road", "It took you longer than anyone alive. You were the only one who enjoyed the view.", "Reach Saint without the Third Nightmare.", s => has(s, "ancient_path") && s.rank >= 3, true),
    E("ruin", "Everything You Built", "Your people were gone, your house had fallen, and you had not.", "Outlive all that you founded.", s => (s.house?.fallen || s.org?.gone) && s.causeKind === "age", true),
    E("spirit", "Out Of The World", "There are no graves for what you had become. They put up a lamp.", "Die past the rank of Sovereign.", s => s.rank === 5, true),
    E("sovereign", "An Empty Throne", "Seven cities asked for the body. There was not one.", "Die a Sovereign.", s => s.rank === 4),
    E("echoes", "They Went First", "Everything that ever fought for you is on the other side of the door already.", "Lose three Echoes, and then yourself.", s => (s.echoesLost ?? 0) >= 3),
    E("chain", "The Chain", "It came all at once, everywhere, and you were somewhere.", "Be alive when the Gates open together.", s => s.causeKind === "chain"),
    E("war", "Other People's War", "Both sides claimed you in the count.", "Die in a war you did not start.", s => s.causeKind === "war"),
    E("unmade", "Unmade", "You reached for the next thing, and your hand arrived without you.", "Fail an ascension.", s => s.causeKind === "ascension"),
    E("hollow", "Nobody Home", "The body walked back. It is polite. It does not know its name.", "Lose the soul first.", s => s.causeKind === "hollow"),
    E("lost", "No Way Back", "Somewhere in the Dream Realm there is a person looking for a door.", "Lose the body first.", s => s.causeKind === "lost"),
    E("murdered", "It Was A Person", "All those Creatures, and it was somebody with a surname.", "Be killed by one of your own.", s => s.causeKind === "murdered"),
    E("saint_bed", "Nine Hundred Years", "You had outlived the word for the thing you died of.", "Die of old age, as a Saint.", s => s.causeKind === "age" && s.rank === 3),
    E("master_bed", "Three Hundred Winters", "You were in your own bed. You had to be told whose century it was.", "Die of old age, as a Master.", s => s.causeKind === "age" && s.rank === 2),
    E("awakened_bed", "An Ordinary Miracle", "You were Awakened, and you got old. People came from other cities to ask you how.", "Die of old age, as an Awakened.", s => s.causeKind === "age"),
    E("saint_fall", "The Fall Of A Saint", "It was seen from four hundred miles away. Children were told that it was weather.", "Die a Saint, on your feet.", s => s.rank === 3),
    E("first", "Never Woke", "On the far side, something killed you. On this side you only look as if you are asleep.", "Do not survive the first night.", s => s.rank === 0 && s.chapter === "aspirant"),
    E("winter", "The Longest Night", "You came back from the first dream. It was the second one.", "Do not survive the winter.", s => s.rank === 0),
    E("second", "One Door Too Many", "You had walked out of one of those before. You had thought that it would help.", "Die in a later Nightmare.", s => s.causeKind === "nightmare"),
    E("gate", "On Duty", "It rang, and you went. That is all that the plaque says.", "Die at a Gate.", s => s.causeKind === "gate"),
    E("wounds", "A Thousand Small Ones", "None of them was the one that killed you. That was rather the point.", "Simply run out of blood.", () => true),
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
    home.innerHTML = `<h3 class="section-title">What you have seen</h3>
      <details class="found"><summary>Endings: ${found} of ${ENDINGS.length}</summary><ul>${ENDINGS.map(e => box.endings[e.id]
        ? `<li><b>${esc(e.name)}</b><span>${esc(e.line)}</span></li>` : `<li class="hid"><b>?</b><span>${esc(e.hint)}</span></li>`).join("")}</ul></details>
      <details class="found"><summary>Feats: ${seen.length} of ${feats.length}</summary><ul>${seen.map(([, a]) =>
        `<li><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></li>`).join("")}${seen.length < feats.length ? `<li class="hid"><b>?</b><span>${feats.length - seen.length} more that you have not done.</span></li>` : ""}</ul></details>`;
  }
  Hooks.on("home", container => {
    home = document.createElement("section");
    home.className = "daily";
    container.appendChild(home);
    paint();
  });

  globalThis.Endings = { list: ENDINGS, of, record };
})();
