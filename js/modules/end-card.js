/* =============================================================
   MODULE — THE END CARD
   A picture of the life that just ended, drawn in the browser with
   the game's own fonts and colours (1080 x 1350), to save or share.
   Nothing is uploaded: the player gets a PNG file.
   See docs/content/end-card.md.
   ============================================================= */
(() => {
  const W = 1080, H = 1350, SITE = "criptore.github.io/Fate-Legacy";
  const C = { bg: "#0b0a09", bone: "#e4d8b4", title: "#efe3bf", body: "#d9cfb0", dim: "#b3a684", line: "#5a4e37", red: "#d9361e", redText: "#e8452c", gold: "#e0a23a" };
  const F = { title: '"Jacquard 24", Georgia, serif', sc: '"IM Fell English SC", Georgia, serif', body: '"Crimson Pro", Georgia, serif' };

  function wrap(g, text, width) {
    const lines = [];
    let line = "";
    for (const w of text.split(/\s+/)) {
      if (line && g.measureText(`${line} ${w}`).width > width) { lines.push(line); line = w; }
      else line = line ? `${line} ${w}` : w;
    }
    return line ? [...lines, line] : lines;
  }
  /* The largest size at which the text fits the width. */
  function fit(g, text, font, from, to, width) {
    let size = from;
    do { g.font = `${size}px ${font}`; } while (g.measureText(text).width > width && (size -= 4) > to);
    return size;
  }

  async function draw(s) {
    await Promise.all([document.fonts.load(`80px ${F.title}`), document.fonts.load(`30px ${F.sc}`), document.fonts.load(`30px ${F.body}`), document.fonts.load(`italic 30px ${F.body}`)]).catch(() => {});
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d"), mid = W / 2;
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = C.bone; g.globalAlpha = 0.35;
    for (let y = 40; y < H; y += 60) for (let x = (y / 60 | 0) % 2 ? 30 : 60; x < W; x += 60) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.fillStyle = C.bg; g.fillRect(44, 44, W - 88, H - 88);
    g.strokeStyle = C.bone; g.lineWidth = 4; g.strokeRect(44, 44, W - 88, H - 88);
    g.lineWidth = 2; g.strokeRect(58, 58, W - 116, H - 116);

    /* The eclipse */
    const cy = 262, glow = g.createRadialGradient(mid, cy, 96, mid, cy, 215);
    glow.addColorStop(0, C.gold); glow.addColorStop(0.1, C.red); glow.addColorStop(0.45, "#5a1a10"); glow.addColorStop(1, "rgba(11,10,9,0)");
    g.fillStyle = glow; g.fillRect(mid - 220, cy - 200, 440, 420);
    g.fillStyle = "#050505"; g.beginPath(); g.arc(mid, cy, 100, 0, 7); g.fill();

    g.textAlign = "center";
    const r = RANKS[s.rank], epithet = globalThis.Chronicle?.epithet(s);
    const rankName = s.rank === 0 ? (s.chapter === "aspirant" ? Lexicon.text("{{novice}}") : Lexicon.text("{{r0}}")) : r.common;
    const ending = globalThis.Endings?.list.find(e => e.id === s.ending?.id);
    RANKS.forEach((_, i) => {
      g.beginPath(); g.arc(mid + (i - (RANKS.length - 1) / 2) * 34, 506, 8, 0, 7);
      g.lineWidth = 2; g.strokeStyle = C.line; g.stroke();
      if (i <= s.rank) { g.fillStyle = C.gold; g.fill(); }
    });
    const name = s.name ?? rankName;
    fit(g, name, F.title, 124, 60, W - 200);
    g.fillStyle = C.title; g.fillText(name, mid, 624);
    const sub = [s.name ? rankName : null, epithet && epithet !== name ? epithet : null].filter(Boolean).join(" · ");
    fit(g, sub, F.sc, 42, 26, W - 220);
    g.fillStyle = C.redText; g.fillText(sub, mid, 690);

    const figures = [[Engine.years(s).toLocaleString("en-US"), "years"], ...[[(s.trials ?? []).length, Lexicon.text("{{trials}}").toLowerCase()], [s.memories.length, Lexicon.text("{{relics}}").toLowerCase()], [s.eventCount, "decisions"]].map(([v, k]) => [v, v === 1 ? k.replace(/s$/, "") : k])];
    g.strokeStyle = C.line; g.lineWidth = 1;
    for (const y of [742, 884]) { g.beginPath(); g.moveTo(120, y); g.lineTo(W - 120, y); g.stroke(); }
    figures.forEach(([v, k], i) => {
      const x = 120 + (W - 240) / 4 * (i + 0.5);
      g.fillStyle = C.bone; fit(g, String(v), F.sc, 60, 30, 190); g.fillText(v, x, 812);
      g.fillStyle = C.dim; g.font = `28px ${F.sc}`; g.fillText(k, x, 858);
    });

    let y = 934;
    if (ending) {
      g.fillStyle = C.gold; g.font = `50px ${F.title}`; g.fillText(ending.name, mid, y + 8);
      y += 58;
    }
    g.fillStyle = C.body; g.font = `italic 36px ${F.body}`;
    let lines = wrap(g, ending ? ending.line : s.cause ?? "", W - 260);
    for (const l of lines.slice(0, 3)) { g.fillText(l, mid, y); y += 44; }

    if (ending && s.cause && lines.length < 3) {
      g.fillStyle = C.dim; g.font = `30px ${F.body}`;
      for (const l of wrap(g, s.cause, W - 280).slice(0, 2)) { g.fillText(l, mid, y); y += 36; }
    }

    const aspect = ASPECTS.find(a => a.id === s.aspect), flaw = FLAWS.find(f => f.id === s.flaw);
    const made = [aspect?.name, aspect && s.aspectRank && `${RANKS[ASPECT_RANKS.findIndex(r => r.id === s.aspectRank)]?.name ?? s.aspectRank} grade`, flaw?.name, s.anchorUsed && "came back once"].filter(Boolean).join(" · ");
    g.fillStyle = C.dim; fit(g, made, F.sc, 30, 22, W - 220); g.fillText(made, mid, 1160);
    g.fillStyle = C.redText; g.font = `56px ${F.title}`; g.fillText("Fate Legacy", mid, 1222);
    g.fillStyle = C.dim; g.font = `28px ${F.body}`; g.fillText(SITE, mid, 1262);
    return c;
  }

  Hooks.on("endExtraTop", s => {
    const box = document.createElement("section");
    box.className = "daily end-card-box";
    box.innerHTML = `<h3 class="section-title">Your card</h3><img class="end-card-img" alt="" width="${W}" height="${H}">
      <div class="end-card-actions"><button class="btn" type="button" data-a="save">Save the image</button><button class="btn" type="button" data-a="share" hidden>Share it</button></div>`;
    (async () => {
      const canvas = await draw(s);
      const blob = await new Promise(ok => canvas.toBlob(ok, "image/png"));
      if (!blob) { box.remove(); return; }
      const url = URL.createObjectURL(blob), img = box.querySelector("img");
      img.src = url;
      img.alt = `${s.name ?? "A life"}: ${RANKS[s.rank].common}, ${Engine.years(s)} years. ${s.cause ?? ""}`;
      const file = new File([blob], `fate-legacy-${(s.name ?? "life").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, { type: "image/png" });
      box.querySelector('[data-a="save"]').onclick = () => Object.assign(document.createElement("a"), { href: url, download: file.name }).click();
      const share = box.querySelector('[data-a="share"]');
      if (navigator.canShare?.({ files: [file] })) {
        share.hidden = false;
        share.onclick = () => navigator.share({ files: [file], text: `Fate Legacy · https://${SITE}/` }).catch(() => {});
      }
    })();
    return box;
  });
})();
