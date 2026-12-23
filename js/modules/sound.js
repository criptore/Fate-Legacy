/* =============================================================
   MODULE — SOUND
   Made in the browser with Web Audio, no files. Off until asked
   for. Outside a Nightmare there is only the die; inside, a low
   drone that sits lower the deeper the Nightmare, and a slow
   breath of noise. A bell when a life ends.
   Storage: localStorage "fatelegacy.sound" = "1"
   See docs/content/sound.md.
   ============================================================= */
(() => {
  if (typeof window === "undefined" || !(window.AudioContext || window.webkitAudioContext)) return;
  const KEY = "fatelegacy.sound";
  let on = false, ctx = null, master = null, bed = null, state = null;
  try { on = localStorage.getItem(KEY) === "1"; } catch {}

  function wake() {      // browsers allow sound only after a tap
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  }
  const env = (peak, attack, release, at = ctx.currentTime) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);
    g.connect(master);
    return g;
  };
  function tone(freq, type, peak, attack, release, delay = 0) {
    const at = ctx.currentTime + delay, o = ctx.createOscillator();
    o.type = type; o.frequency.value = freq;
    o.connect(env(peak, attack, release, at));
    o.start(at); o.stop(at + attack + release + 0.05);
  }
  let hiss = null;
  function noise() {
    if (!hiss) {
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ctx.createBufferSource();
    n.buffer = hiss; n.loop = true;
    return n;
  }

  function die(ok) {
    for (const t of [0, 0.07, 0.12]) {
      const n = noise(), f = ctx.createBiquadFilter(), at = ctx.currentTime + t;
      f.type = "bandpass"; f.frequency.value = 1900 - t * 6000; f.Q.value = 6;
      n.connect(f); f.connect(env(0.5, 0.002, 0.05, at)); n.start(at); n.stop(at + 0.08);
    }
    if (ok) { tone(220, "sine", 0.12, 0.02, 0.9, 0.2); tone(330, "sine", 0.08, 0.02, 1.1, 0.28); }
    else tone(68, "triangle", 0.35, 0.01, 0.9, 0.2);
  }
  const bell = () => [[98, 0.4, 6], [197, 0.2, 4.5], [271, 0.12, 3.2], [417, 0.06, 2]].forEach(([f, p, r]) => tone(f, "sine", p, 0.01, r));

  const DEPTH = { first: 55, second: 49, third: 43.65, fourth: 41.2, fifth: 36.7, sixth: 32.7 };
  function drone(tier) {
    const want = on && ctx ? tier ?? null : null;
    if ((bed?.tier ?? null) === want) return;
    if (bed) {
      const old = bed;
      old.out.gain.cancelScheduledValues(ctx.currentTime);
      old.out.gain.setTargetAtTime(0, ctx.currentTime, 0.8);
      setTimeout(() => { old.nodes.forEach(n => n.stop()); old.out.disconnect(); }, 5000);
      bed = null;
    }
    if (!want) return;
    const out = ctx.createGain(), low = ctx.createBiquadFilter(), base = DEPTH[want] ?? 49, nodes = [];
    out.gain.value = 0; out.gain.setTargetAtTime(0.22, ctx.currentTime, 2.5);
    low.type = "lowpass"; low.frequency.value = 260;
    low.connect(out); out.connect(master);
    for (const [k, v] of [[1, 0.5], [1.006, 0.5], [1.5, 0.18], [2.01, 0.12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.value = base * k; g.gain.value = v;
      o.connect(g); g.connect(low); o.start(); nodes.push(o);
    }
    const n = noise(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    nf.type = "bandpass"; nf.frequency.value = 420; nf.Q.value = 0.8; ng.gain.value = 0.05;
    lfo.frequency.value = 0.09; lg.gain.value = 0.045;
    lfo.connect(lg); lg.connect(ng.gain); n.connect(nf); nf.connect(ng); ng.connect(out);
    n.start(); lfo.start(); nodes.push(n, lfo);
    bed = { tier: want, out, nodes };
  }
  const follow = () => drone(state && !state.dead ? state.currentTrial?.tier : null);

  Hooks.on("draw", s => { state = s; if (on && ctx) follow(); });
  Hooks.on("choose", (s, ev, c, out) => {
    state = s;
    if (!on) return;
    wake();
    if (out.rollInfo) die(out.ok);
    follow();
  });
  Hooks.on("death", s => { state = s; if (on && ctx) { drone(null); setTimeout(bell, 400); } });
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); });

  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch {}
    if (on) { wake(); follow(); tone(220, "sine", 0.1, 0.02, 0.5); } else if (ctx) drone(null);
    label();
  }
  const label = () => { for (const b of document.querySelectorAll(".sound-toggle")) {
    b.textContent = `Sound: ${on ? "on" : "off"}`;
    b.setAttribute("aria-pressed", String(on));
  } };
  for (const b of document.querySelectorAll(".sound-toggle")) b.onclick = () => set(!on);
  label();
  addEventListener("pagehide", () => ctx?.suspend());
})();
