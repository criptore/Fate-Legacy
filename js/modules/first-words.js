/* =============================================================
   MODULE — FIRST WORDS
   A figure that moves for the first time says what it is, in one line
   under the result: Essence, Renown, Tether, then the first Cinder. At
   most one line at a time, once on this device, never in the daily life.
   Storage: localStorage "fatelegacy.words" = [ids already explained]
   See docs/content/first-words.md.
   ============================================================= */
(() => {
  const KEY = "fatelegacy.words";
  const MEANING = {
    essence: "Essence is the fuel for your {{gift}}. You burn it to do more than you could.",
    tether: "Tether is how much still ties you to the people at home. Climbing wears it thin.",
    renown: "Renown is how many people know your name. Some doors open for it, and some people come looking.",
    cinder: "You've kept {{a cinder}}, a piece of what was burning inside the thing you killed. Save them up: they can make you stronger, or be made into something.",
  };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } };

  Hooks.on("choose", (s, ev, c, out) => {
    if (s.seed != null || s.dead || !out) return;
    const told = read();
    const id = Object.keys(MEANING).find(k => !told.includes(k) && (k === "cinder" ? (s.fragments ?? 0) > 0 : out.deltas?.some(d => d.id === k && Math.round(Math.abs(d.d)) > 0)));
    if (!id) return;
    (out.meanings ??= []).push(Lexicon.text(MEANING[id]));
    try { localStorage.setItem(KEY, JSON.stringify([...told, id])); } catch {}
  });
})();
