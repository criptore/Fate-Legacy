/* =============================================================
   MODULE — THE LIFE OF THE DAY
   One life a day, the same for everyone: the date is the seed. The
   Origin, the name, the Gift, the scenes and the dice all follow
   from it, so two people who choose the same things live the same
   life. What they choose is the only difference.

   It ignores everything this device remembers (past lives, recent
   Ordeals, the Anchor), and is not written into the Hall. The end
   screen gives a short result to paste somewhere, with no spoiler.
   Storage: localStorage "fatelegacy.daily" = { date, best, tries }
   See docs/content/daily.md.
   ============================================================= */
(() => {
  const KEY = "fatelegacy.daily", FIRST_DAY = Date.UTC(2026, 11, 23), DAY = 864e5;
  const URL_ = "https://criptore.github.io/Fate-Legacy/";
  const today = () => new Date().toISOString().slice(0, 10);
  const number = date => Math.round((Date.parse(date) - FIRST_DAY) / DAY) + 1;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

  /* Only the Origins everyone has: past lives can add others. */
  const COMMON = ["outskirts", "citadel", "clan", "sworn_house", "evacuee"];
  function lifeOf(date) {
    return Rng.using(`daily:${date}`, () => {
      const origins = COMMON.filter(id => ORIGINS.some(o => o.id === id));
      const pick = a => a[Math.floor(Rng.next() * a.length)];
      return { origin: pick(origins), opts: { seed: `daily:${date}`, name: Beginnings.randomName() } };
    });
  }

  const reached = s => s.rank === 0 ? (s.chapter === "aspirant" ? Lexicon.text("{{novice}}") : Lexicon.text("{{r0}}")) : RANKS[s.rank].common;
  function result(s) {
    const date = s.seed.slice(6);
    const pips = RANKS.map((_, i) => i <= s.rank ? "🟥" : "⬛").join("");
    return [`Fate Legacy · Life of the day #${number(date)}`,
      `${pips} ${reached(s)}`,
      Lexicon.text(`☾ ${Engine.years(s).toLocaleString("en-US")} years · ${(s.trials ?? []).length} {{trial}}${(s.trials ?? []).length === 1 ? "" : "s"} · ${s.eventCount} decisions`),
      URL_].join("\n");
  }

  Hooks.on("death", s => {
    if (!s.seed?.startsWith("daily:")) return;
    const date = s.seed.slice(6), old = read(), same = old.date === date;
    const score = s.rank * 1e6 + Math.min(999999, Engine.years(s));
    try { localStorage.setItem(KEY, JSON.stringify({ date, tries: (same ? old.tries : 0) + 1,
      first: same ? old.first : result(s), score: Math.max(score, same ? old.score : 0) })); } catch {}
  });

  Hooks.on("home", container => {
    const box = document.createElement("section");
    box.className = "daily";
    const d = lifeOf(today()), past = read(), done = past.date === today();
    const o = ORIGINS.find(x => x.id === d.origin);
    box.innerHTML = Lexicon.text(`<h3 class="section-title">Life of the day</h3>
      <p class="hall-sum">Number ${number(today())}. The same life for everyone until midnight UTC: born in ${o.name.replace(/^(A|The) /, m => m.toLowerCase())}, same {{gift}}, same scenes, same dice. Only the choices are yours.</p>
      <button class="btn" type="button">${done ? "Live it again" : "Live it"}</button>`);
    box.querySelector("button").onclick = () => dispatchEvent(new CustomEvent("fatelegacy:begin", { detail: lifeOf(today()) }));
    container.prepend(box);
  });

  Hooks.on("endExtraTop", s => {
    if (!s.seed?.startsWith("daily:")) return null;
    const past = read(), box = document.createElement("section");
    box.className = "daily";
    box.innerHTML = `<h3 class="section-title">Life of the day</h3><pre class="daily-result"></pre>
      <p class="hall-sum">${past.tries > 1 ? `Try number ${past.tries} today. The one that counts among friends is the first.` : "Your first try of the day."}</p>
      <button class="btn" type="button">Copy the result</button>`;
    box.querySelector("pre").textContent = result(s);
    box.querySelector("button").onclick = async e => {
      try { await navigator.clipboard.writeText(result(s)); e.target.textContent = "Copied"; } catch { e.target.textContent = "Select the text above to copy it"; }
    };
    return box;
  });

  globalThis.Daily = { lifeOf, result, today };
})();
