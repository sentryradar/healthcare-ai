(function () {
  const canvas = document.getElementById("hero-ai-dots") || document.getElementById("hero-globe");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  const SAMPLE_W = 400;
  const SAMPLE_H = 260;
  const offCanvas = document.createElement("canvas");
  offCanvas.width = SAMPLE_W;
  offCanvas.height = SAMPLE_H;
  const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

  const POOL_SIZE = 3400;

  function seededShuffle(arr) {
    let seed = 421337;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const PALETTES = {
    "전체": {
      dark: [[45, 212, 191], [52, 211, 153]],
      light: [[15, 118, 110], [5, 150, 105]]
    },
    "질환예측": {
      dark: [[248, 113, 113], [251, 113, 133]],
      light: [[185, 28, 28], [190, 18, 60]]
    },
    "의료영상": {
      dark: [[56, 189, 248], [96, 165, 250]],
      light: [[2, 132, 199], [29, 78, 216]]
    },
    "디지털치료제": {
      dark: [[192, 132, 252], [244, 114, 182]],
      light: [[126, 34, 206], [190, 24, 93]]
    },
    "임상운영": {
      dark: [[129, 140, 248], [96, 165, 250]],
      light: [[67, 56, 202], [37, 99, 235]]
    },
    "신약탐색": {
      dark: [[52, 211, 153], [45, 212, 191]],
      light: [[5, 150, 105], [15, 118, 110]]
    },
    "의료규제": {
      dark: [[251, 191, 36], [56, 189, 248]],
      light: [[180, 83, 9], [3, 105, 161]]
    }
  };

  function renderShape(name) {
    const w = SAMPLE_W;
    const h = SAMPLE_H;
    const cx = w * 0.5;
    const cy = h * 0.5;
    offCtx.clearRect(0, 0, w, h);
    offCtx.globalCompositeOperation = "source-over";
    offCtx.fillStyle = "#ffffff";
    offCtx.strokeStyle = "#ffffff";
    offCtx.lineCap = "round";
    offCtx.lineJoin = "round";

    if (name === "질환예측") {
      // ECG heartbeat waveform inside subtle ring
      offCtx.lineWidth = 6;
      offCtx.beginPath();
      offCtx.arc(cx, cy, 82, 0, Math.PI * 2);
      offCtx.stroke();
      offCtx.lineWidth = 10;
      offCtx.beginPath();
      offCtx.moveTo(cx - 102, cy + 4);
      offCtx.lineTo(cx - 42, cy + 4);
      offCtx.lineTo(cx - 24, cy - 34);
      offCtx.lineTo(cx - 2, cy + 54);
      offCtx.lineTo(cx + 22, cy - 58);
      offCtx.lineTo(cx + 42, cy + 16);
      offCtx.lineTo(cx + 58, cy + 4);
      offCtx.lineTo(cx + 102, cy + 4);
      offCtx.stroke();
      return;
    }

    if (name === "의료영상") {
      // Radiology scan frame + crosshairs + target circle
      const s = 128;
      const c = 34;
      offCtx.lineWidth = 10;
      const corners = [
        [cx - s * 0.5, cy - s * 0.5, 1, 1],
        [cx + s * 0.5, cy - s * 0.5, -1, 1],
        [cx - s * 0.5, cy + s * 0.5, 1, -1],
        [cx + s * 0.5, cy + s * 0.5, -1, -1]
      ];
      for (const [x, y, dx, dy] of corners) {
        offCtx.beginPath();
        offCtx.moveTo(x + dx * c, y);
        offCtx.lineTo(x, y);
        offCtx.lineTo(x, y + dy * c);
        offCtx.stroke();
      }
      offCtx.lineWidth = 7;
      offCtx.beginPath();
      offCtx.arc(cx, cy, 42, 0, Math.PI * 2);
      offCtx.stroke();
      offCtx.beginPath();
      offCtx.moveTo(cx - 56, cy);
      offCtx.lineTo(cx + 56, cy);
      offCtx.moveTo(cx, cy - 56);
      offCtx.lineTo(cx, cy + 56);
      offCtx.stroke();
      return;
    }

    if (name === "디지털치료제") {
      // Tilted pill capsule + digital wave arcs
      offCtx.save();
      offCtx.translate(cx - 10, cy + 6);
      offCtx.rotate(-Math.PI / 5);
      offCtx.lineWidth = 11;
      offCtx.beginPath();
      offCtx.roundRect(-72, -28, 144, 56, 28);
      offCtx.stroke();
      offCtx.fillRect(0, -28, 72, 56);
      offCtx.restore();
      offCtx.lineWidth = 6;
      for (const r of [24, 42]) {
        offCtx.beginPath();
        offCtx.arc(cx + 54, cy - 42, r, -Math.PI * 0.55, Math.PI * 0.1);
        offCtx.stroke();
      }
      return;
    }

    if (name === "임상운영") {
      // Clinical clipboard + horizontal data bars
      offCtx.lineWidth = 9;
      offCtx.strokeRect(cx - 58, cy - 66, 116, 146);
      offCtx.fillRect(cx - 28, cy - 82, 56, 26);
      offCtx.lineWidth = 10;
      for (const [ry, wBar] of [[-24, 72], [8, 56], [40, 68]]) {
        offCtx.beginPath();
        offCtx.moveTo(cx - 36, cy + ry);
        offCtx.lineTo(cx - 36 + wBar, cy + ry);
        offCtx.stroke();
      }
      return;
    }

    if (name === "신약탐색") {
      // Hexagonal molecular benzene lattice
      const hex = (ox, oy, r) => {
        offCtx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const px = ox + Math.cos(a) * r;
          const py = oy + Math.sin(a) * r;
          if (i === 0) offCtx.moveTo(px, py);
          else offCtx.lineTo(px, py);
        }
        offCtx.closePath();
        offCtx.stroke();
      };
      offCtx.lineWidth = 9;
      hex(cx - 36, cy - 12, 42);
      hex(cx + 36, cy + 28, 42);
      offCtx.lineWidth = 6;
      hex(cx - 36, cy - 12, 24);
      offCtx.beginPath();
      offCtx.arc(cx + 72, cy - 28, 12, 0, Math.PI * 2);
      offCtx.fill();
      offCtx.beginPath();
      offCtx.moveTo(cx + 36, cy - 14);
      offCtx.lineTo(cx + 72, cy - 28);
      offCtx.stroke();
      return;
    }

    if (name === "의료규제") {
      // Regulatory shield + checkmark
      offCtx.lineWidth = 11;
      offCtx.beginPath();
      offCtx.moveTo(cx, cy - 82);
      offCtx.lineTo(cx + 68, cy - 52);
      offCtx.lineTo(cx + 60, cy + 16);
      offCtx.quadraticCurveTo(cx + 48, cy + 62, cx, cy + 86);
      offCtx.quadraticCurveTo(cx - 48, cy + 62, cx - 60, cy + 16);
      offCtx.lineTo(cx - 68, cy - 52);
      offCtx.closePath();
      offCtx.stroke();
      offCtx.lineWidth = 12;
      offCtx.beginPath();
      offCtx.moveTo(cx - 28, cy + 2);
      offCtx.lineTo(cx - 6, cy + 26);
      offCtx.lineTo(cx + 34, cy - 22);
      offCtx.stroke();
      return;
    }

    // Default ("전체"): medical cross + outer pulse ring
    offCtx.lineWidth = 8;
    offCtx.beginPath();
    offCtx.arc(cx, cy, 80, 0, Math.PI * 2);
    offCtx.stroke();
    offCtx.fillRect(cx - 18, cy - 52, 36, 104);
    offCtx.fillRect(cx - 52, cy - 18, 104, 36);
  }

  function sampleOffscreenPixels(minAlpha) {
    const data = offCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
    const pts = [];
    const step = 2;
    for (let y = 0; y < SAMPLE_H; y += step) {
      for (let x = 0; x < SAMPLE_W; x += step) {
        const a = data[(y * SAMPLE_W + x) * 4 + 3];
        if (a > minAlpha) {
          pts.push({
            nx: (x - SAMPLE_W * 0.5) / (SAMPLE_W * 0.5),
            ny: (y - SAMPLE_H * 0.5) / (SAMPLE_H * 0.5)
          });
        }
      }
    }
    if (!pts.length) return [{ nx: 0, ny: 0 }];
    seededShuffle(pts);
    return pts;
  }

  const targetCache = {};
  let currentLab = "전체";

  function getTargets(name) {
    if (!targetCache[name]) {
      renderShape(name);
      targetCache[name] = sampleOffscreenPixels(80);
    }
    return targetCache[name];
  }

  const particles = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    particles.push({
      nx: (Math.random() - 0.5) * 1.4,
      ny: (Math.random() - 0.5) * 1.2,
      tnx: 0,
      tny: 0,
      r: 45,
      g: 212,
      b: 191,
      tr: 45,
      tg: 212,
      tb: 191,
      seed: i * 0.31,
      size: 1.35 + (i % 3) * 0.16
    });
  }

  function applyTargets(labName, instant) {
    currentLab = PALETTES[labName] ? labName : "전체";
    const targets = getTargets(currentLab);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const pair = PALETTES[currentLab][isDark ? "dark" : "light"];
    const c1 = pair[0];
    const c2 = pair[1];

    for (let i = 0; i < POOL_SIZE; i++) {
      const p = particles[i];
      const tgt = targets[i % targets.length];
      p.tnx = tgt.nx;
      p.tny = tgt.ny;
      const mix = Math.min(1, Math.max(0, (tgt.nx + 1) * 0.5));
      p.tr = lerp(c1[0], c2[0], mix);
      p.tg = lerp(c1[1], c2[1], mix);
      p.tb = lerp(c1[2], c2[2], mix);
      if (instant) {
        p.nx = p.tnx;
        p.ny = p.tny;
        p.r = p.tr;
        p.g = p.tg;
        p.b = p.tb;
      }
    }
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let phase = 0;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const stageRect = canvas.getBoundingClientRect();
    const textEl = document.querySelector(".hero-text-col--briefing");
    const textRect = textEl ? textEl.getBoundingClientRect() : null;
    const isStacked = width < 960;
    let spanX, spanY, cx, cy;
    if (isStacked) {
      const gap = 18;
      const textBottom = textRect ? (textRect.bottom - stageRect.top) + gap : height * 0.42;
      const availH = Math.max(140, height - textBottom - gap);
      spanX = Math.min(width * 0.36, availH * 0.66, 134);
      spanY = spanX * (SAMPLE_H / SAMPLE_W);
      cx = width * 0.50;
      cy = textBottom + availH * 0.50;
    } else {
      const textRight = textRect ? (textRect.right - stageRect.left) + 28 : width * 0.58;
      const availW = Math.max(220, width - textRight - 16);
      spanX = Math.min(availW * 0.46, height * 0.62, 178);
      spanY = spanX * (SAMPLE_H / SAMPLE_W);
      cx = Math.max(textRight + spanX, width * 0.76);
      cy = Math.max(spanY + 20, height * 0.53);
    }

    const pair = PALETTES[currentLab][isDark ? "dark" : "light"];
    const c1 = pair[0];
    const maxSafeGlow = Math.max(24, Math.min(cx, width - cx, cy, height - cy) * 0.92);
    const glowR = Math.min(spanX * 1.05, maxSafeGlow);
    const glow = ctx.createRadialGradient(cx, cy, glowR * 0.08, cx, cy, glowR);
    glow.addColorStop(0, "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + "," + (isDark ? "0.14" : "0.15") + ")");
    glow.addColorStop(0.55, "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + "," + (isDark ? "0.045" : "0.05") + ")");
    glow.addColorStop(1, "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + ",0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    const baseAlpha = isDark ? 0.88 : 0.93;
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = particles[i];
      const wobbleX = reducedMotion ? 0 : Math.sin(phase * 1.4 + p.seed) * 0.38;
      const wobbleY = reducedMotion ? 0 : Math.cos(phase * 1.2 + p.seed * 1.3) * 0.38;
      const sx = cx + p.nx * spanX + wobbleX;
      const sy = cy + p.ny * spanY + wobbleY;
      const shimmer = 0.88 + 0.12 * Math.sin(phase * 2 + p.seed);
      ctx.fillStyle = "rgba(" + Math.round(p.r) + "," + Math.round(p.g) + "," + Math.round(p.b) + "," + (baseAlpha * shimmer).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick() {
    phase += 0.03;
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = particles[i];
      p.nx += (p.tnx - p.nx) * 0.13;
      p.ny += (p.tny - p.ny) * 0.13;
      p.r += (p.tr - p.r) * 0.09;
      p.g += (p.tg - p.g) * 0.09;
      p.b += (p.tb - p.b) * 0.09;
    }
    drawFrame();
    window.requestAnimationFrame(tick);
  }

  window.SentryRadarAiDots = {
    focusLab: function (labName) {
      applyTargets(labName || "전체", reducedMotion);
      drawFrame();
    }
  };

  resize();
  applyTargets("전체", true);
  drawFrame();

  if (!reducedMotion) window.requestAnimationFrame(tick);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(function () { resize(); drawFrame(); }).observe(canvas);
  } else {
    window.addEventListener("resize", function () { resize(); drawFrame(); });
  }
  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(function () { applyTargets(currentLab, true); drawFrame(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
})();
