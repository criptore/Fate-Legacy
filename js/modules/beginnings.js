/* =============================================================
   MODULE — BEGINNINGS
   What you decide before the first scene: a name, four points of
   your own, and whether to keep an Anchor (js/modules/anchor.js).

   Points are small on purpose. Their real weight is elsewhere: the
   Gift you are born with leans toward the attributes you put
   them in (awardAspect in engine.js).
   See docs/content/beginnings.md.
   ============================================================= */
(() => {
  const TOTAL = 4, MOST = 3, STAT_IDS = ["vitality", "willpower", "perception", "cunning"];
  const FIRST = ["Ada", "Alder", "Amara", "Anouk", "Bastian", "Brisa", "Caspian", "Dalia", "Dorian", "Edda", "Emeka", "Farah",
    "Gideon", "Hana", "Idris", "Imre", "Isolde", "Jonah", "Kaveh", "Keiko", "Leander", "Lior", "Maeve", "Marek", "Mina", "Nadir",
    "Odalys", "Orson", "Priya", "Rafe", "Runa", "Salome", "Soren", "Tariq", "Thea", "Umar", "Vesna", "Yara", "Zeno", "Zofia"];
  const LAST = ["Ashgrove", "Bellweather", "Calder", "Dace", "Ember", "Farrow", "Gant", "Harrow", "Ives", "Jessamy", "Kestrel", "Lorne",
    "Marlow", "Nightingale", "Orchard", "Pell", "Quarrier", "Reeve", "Sallow", "Thorne", "Underhill", "Vance", "Wick", "Yarrow"];
  /* Rng, so that the life of the day has the same name everywhere. */
  const any = a => a[Math.floor(Rng.next() * a.length)];
  const randomName = () => `${any(FIRST)} ${any(LAST)}`;
  const clean = t => t.replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim().slice(0, 28);

  const KEY = "fatelegacy.beginning";
  let draft = { points: {}, anchor: false };
  try { draft.anchor = JSON.parse(localStorage.getItem(KEY))?.anchor === true; } catch {}

  Hooks.on("birth", opts => ({ ...opts, name: clean(draft.name ?? "") || randomName(), points: { ...draft.points }, anchor: draft.anchor }));
  Hooks.on("newRun", (s, opts) => { if (opts?.anchor) s.anchorKept = true; });

  /* Lives without a name on them (saves from before, tools) stay nameless. */
  Hooks.on("text", (str, s) => str && s?.name ? str.replace(/\{name\}/g, s.name) : str);

  Hooks.on("create", () => {
    draft.name = randomName();
    draft.points = {};
    const box = document.createElement("div");
    box.className = "begin";
    box.innerHTML = Lexicon.text(`
      <label class="label-sc" for="begin-name">Your name</label>
      <div class="begin-name"><input class="field" id="begin-name" type="text" maxlength="28" autocomplete="off" spellcheck="false">
        <button class="btn" type="button" id="begin-roll">Another</button></div>
      <div class="begin-head"><span class="label-sc">Points of your own</span><span class="begin-left" id="begin-left" aria-live="polite"></span></div>
      <div class="begin-points">${STAT_IDS.map(id => {
        const d = STATS.find(x => x.id === id);
        return `<div class="begin-row" data-id="${id}"><span>${d.name}</span>
          <button class="btn" type="button" data-d="-1" aria-label="One less ${d.name}">−</button><b>0</b>
          <button class="btn" type="button" data-d="1" aria-label="One more ${d.name}">+</button></div>`;
      }).join("")}</div>
      <p class="create-note">The {{gift}} the {{caller}} gives you leans toward what you put them in.</p>
      <label class="begin-anchor"><input type="checkbox" id="begin-anchor">
        <span><b>Keep an Anchor</b><span>If {{a trial}} kills you, you can go back to the start of it, once in this life. Your life story will mention it.</span></span></label>
      <p class="anchor-line" id="begin-with" aria-live="polite"></p>`);
    const name = box.querySelector("#begin-name"), left = box.querySelector("#begin-left"), anchor = box.querySelector("#begin-anchor");
    name.value = draft.name;
    name.oninput = () => { draft.name = name.value; };
    box.querySelector("#begin-roll").onclick = () => { name.value = draft.name = randomName(); };
    anchor.checked = draft.anchor;
    const withOrWithout = () => { box.querySelector("#begin-with").textContent = anchor.checked
      ? "This life will have an Anchor." : "This life will have no Anchor. If you die, it's over."; };
    withOrWithout();
    anchor.onchange = () => {
      withOrWithout();
      draft.anchor = anchor.checked;
      try { localStorage.setItem(KEY, JSON.stringify({ anchor: draft.anchor })); } catch {}
    };
    const spent = () => Object.values(draft.points).reduce((n, v) => n + v, 0);
    const paint = () => {
      const n = TOTAL - spent();
      left.textContent = n ? `${n} left` : "all spent";
      for (const row of box.querySelectorAll(".begin-row")) {
        const v = draft.points[row.dataset.id] ?? 0;
        row.querySelector("b").textContent = v;
        row.querySelector('[data-d="-1"]').disabled = !v;
        row.querySelector('[data-d="1"]').disabled = !n || v >= MOST;
      }
    };
    for (const b of box.querySelectorAll("[data-d]")) b.onclick = () => {
      const id = b.closest(".begin-row").dataset.id;
      draft.points[id] = (draft.points[id] ?? 0) + +b.dataset.d;
      paint();
    };
    paint();
    return box;
  });

  /* Someone born into a house carries its name (js/packs/houses.js). */
  const takeSurname = last => {
    draft.name = `${(draft.name ?? randomName()).split(" ")[0]} ${last}`;
    const field = document.getElementById("begin-name");
    if (field) field.value = draft.name;
  };
  globalThis.Beginnings = { randomName, takeSurname };
})();
