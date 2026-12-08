import * as THREE from "three";

const texCache = new Map();

function makeCanvas(w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function toSRGBTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function drawCreases(ctx, w, h, alpha = 0.08) {
  ctx.save();
  ctx.strokeStyle = `rgba(0,0,0,${alpha})`;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const y = h * (0.18 + i * 0.13);
    const x = w * (0.15 + (i % 2) * 0.25);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * 0.14, y + 10, x + w * 0.28, y - 4);
    ctx.stroke();
  }
  ctx.restore();
}

export function createShirtTexture(cfg) {
  const key = "shirt:" + JSON.stringify(cfg);
  if (texCache.has(key)) return texCache.get(key);

  const [c, ctx] = makeCanvas(512, 512);
  const base = cfg.color || "#1e88e5";
  const style = cfg.style || "hoodie";

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle top-to-bottom shading
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(255,255,255,0.12)");
  grad.addColorStop(0.5, "rgba(255,255,255,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.16)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  if (style === "hoodie") {
    // Collar neckline
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.arc(256, 20, 74, 0, Math.PI);
    ctx.fill();
    // Drawstrings
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(222, 68);
    ctx.lineTo(220, 215);
    ctx.moveTo(290, 68);
    ctx.lineTo(292, 215);
    ctx.stroke();
    // Kangaroo pocket
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(150, 325);
    ctx.lineTo(362, 325);
    ctx.lineTo(395, 450);
    ctx.lineTo(117, 450);
    ctx.closePath();
    ctx.stroke();
    // Bottom ribbing
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.fillRect(0, 466, 512, 46);
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 3;
    for (let x = 12; x < 512; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 468);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
  } else if (style === "blazer") {
    // Open dark blazer over bright inner shirt
    const inner = cfg.innerColor || "#5cb85c";
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    // Inner V panel
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(175, 0);
    ctx.lineTo(337, 0);
    ctx.lineTo(295, 512);
    ctx.lineTo(217, 512);
    ctx.closePath();
    ctx.fill();
    // Lapels
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(145, 0);
    ctx.lineTo(218, 250);
    ctx.lineTo(178, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(367, 0);
    ctx.lineTo(294, 250);
    ctx.lineTo(334, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === "star_suit") {
    // Blue suit with yellow 5-point star, yellow belt, red collar
    ctx.fillStyle = cfg.collarColor || "#e53935";
    ctx.fillRect(0, 0, 512, 42);
    // Yellow waist belt
    ctx.fillStyle = "#ffd82b";
    ctx.fillRect(0, 420, 512, 46);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 420, 512, 46);
    // Big 5-point star in center
    ctx.save();
    ctx.translate(256, 235);
    ctx.fillStyle = "#ffd82b";
    ctx.strokeStyle = "#d99b00";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 115 : 48;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (style === "suit") {
    // Formal dark suit with white shirt V & tie
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(195, 0);
    ctx.lineTo(317, 0);
    ctx.lineTo(256, 210);
    ctx.closePath();
    ctx.fill();
    // Red or dark tie
    ctx.fillStyle = cfg.tieColor || "#d32f2f";
    ctx.beginPath();
    ctx.moveTo(240, 28);
    ctx.lineTo(272, 28);
    ctx.lineTo(266, 265);
    ctx.lineTo(256, 295);
    ctx.lineTo(246, 265);
    ctx.closePath();
    ctx.fill();
    // Gold lapel pin
    if (cfg.pin) {
      ctx.fillStyle = "#ffd82b";
      ctx.beginPath();
      ctx.arc(348, 175, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    // Suit buttons
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(256, 345, 10, 0, Math.PI * 2);
    ctx.arc(256, 415, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === "cardigan") {
    // Soft pink cardigan with white inner V-shirt and buttons
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(190, 0);
    ctx.lineTo(322, 0);
    ctx.lineTo(256, 220);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 220);
    ctx.lineTo(256, 512);
    ctx.stroke();
    ctx.fillStyle = "rgba(120,40,60,0.5)";
    for (let y = 260; y <= 450; y += 62) {
      ctx.beginPath();
      ctx.arc(236, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "jacket") {
    // Collared jacket (bully red jacket)
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(249, 0, 14, 512);
    // Collar flaps
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.strokeStyle = "rgba(0,0,0,0.32)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(175, 0);
    ctx.lineTo(249, 95);
    ctx.lineTo(150, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(337, 0);
    ctx.lineTo(263, 95);
    ctx.lineTo(362, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Chest pocket flaps
    ctx.strokeRect(86, 170, 110, 75);
    ctx.strokeRect(316, 170, 110, 75);
  }

  drawCreases(ctx, 512, 512, 0.08);
  const tex = toSRGBTex(c);
  texCache.set(key, tex);
  return tex;
}

export function createArmTexture(cfg) {
  const key = "arm:" + JSON.stringify(cfg);
  if (texCache.has(key)) return texCache.get(key);

  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = cfg.sleeveColor || "#1e88e5";
  ctx.fillRect(0, 0, 256, 396);
  // Sleeve cuff
  ctx.fillStyle = cfg.cuffColor || "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 366, 256, 30);
  // Bare hand bottom
  ctx.fillStyle = cfg.skinColor || "#f5cfa8";
  ctx.fillRect(0, 396, 256, 116);
  // Subtle outline between cuff & hand
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 394, 256, 5);
  drawCreases(ctx, 256, 370, 0.06);

  const tex = toSRGBTex(c);
  texCache.set(key, tex);
  return tex;
}

export function createPantsTexture(cfg) {
  const key = "pants:" + JSON.stringify(cfg);
  if (texCache.has(key)) return texCache.get(key);

  const [c, ctx] = makeCanvas(256, 512);
  const base = cfg.color || "#2d3e50";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 435);

  // Subtle denim grain
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let i = 0; i < 400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 430;
    ctx.fillRect(x, y, 4, 2);
  }
  // Waistband + belt loops
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, 0, 256, 36);
  for (let x = 22; x < 240; x += 58) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x, 0, 14, 42);
  }
  // Pocket curve
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(40, 50, 56, 0.1, Math.PI * 0.45);
  ctx.stroke();

  drawCreases(ctx, 256, 420, 0.1);

  // Shoe cuff at bottom 15%
  ctx.fillStyle = cfg.shoeColor || "#1a1c20";
  ctx.fillRect(0, 435, 256, 77);
  ctx.fillStyle = "#e0e0e0";
  ctx.fillRect(0, 432, 256, 10);

  const tex = toSRGBTex(c);
  texCache.set(key, tex);
  return tex;
}

export function createTextSignTexture(lines, opts = {}) {
  const key = "sign:" + JSON.stringify({ lines, opts });
  if (texCache.has(key)) return texCache.get(key);

  const w = opts.width || 512;
  const h = opts.height || 512;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = opts.bgColor || "#1e2736";
  ctx.fillRect(0, 0, w, h);

  if (opts.borderColor) {
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = opts.borderWidth || 18;
    ctx.strokeRect(
      ctx.lineWidth / 2,
      ctx.lineWidth / 2,
      w - ctx.lineWidth,
      h - ctx.lineWidth
    );
  }

  if (opts.chalkDust) {
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc((i * 97) % w, (i * 59) % h, 24 + (i % 4) * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const totalLines = lines.length;
  lines.forEach((line, idx) => {
    const text = typeof line === "string" ? line : line.text;
    const color = (typeof line === "object" && line.color) || "#ffffff";
    const fontSize = (typeof line === "object" && line.size) || Math.floor(h / (totalLines + 1.2));
    const x = (typeof line === "object" && line.x !== undefined) ? line.x : w / 2;
    const y = (typeof line === "object" && line.y !== undefined)
      ? line.y
      : (h * (idx + 1)) / (totalLines + 1);

    ctx.font = `900 ${fontSize}px "Arial Black", "Montserrat", "Fredoka", sans-serif`;
    ctx.textAlign = (typeof line === "object" && line.align) || "center";
    ctx.textBaseline = "middle";
    if (opts.strokeText) {
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(4, fontSize * 0.12);
      ctx.lineJoin = "round";
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  });

  const tex = toSRGBTex(c);
  texCache.set(key, tex);
  return tex;
}

export function createGrassTexture() {
  if (texCache.has("grass")) return texCache.get("grass");
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#28b83a";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,60,0,0.07)";
    ctx.fillRect(x, y, 16 + (i % 12), 16 + ((i * 3) % 10));
  }
  const tex = toSRGBTex(c, 22, 22);
  texCache.set("grass", tex);
  return tex;
}

export function createCorrugatedTexture(baseColor = "#c84b1c") {
  const key = "corr:" + baseColor;
  if (texCache.has(key)) return texCache.get(key);
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(x, 0, 5, 256);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(x + 6, 0, 4, 256);
  }
  const tex = toSRGBTex(c, 4, 2);
  texCache.set(key, tex);
  return tex;
}

export function createTileTexture(c1 = "#e8edf2", c2 = "#dce3ea", repeat = 8) {
  const key = `tile:${c1}:${c2}:${repeat}`;
  if (texCache.has(key)) return texCache.get(key);
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = "rgba(0,0,0,0.07)";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);
  const tex = toSRGBTex(c, repeat, repeat);
  texCache.set(key, tex);
  return tex;
}

export function createDollarBillTexture() {
  if (texCache.has("dollar")) return texCache.get("dollar");
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = "#59b85d";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#1b5e20";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 108);
  ctx.fillStyle = "#2e7d32";
  ctx.beginPath();
  ctx.arc(128, 64, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8f5e9";
  ctx.font = "900 44px Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("$", 128, 66);
  const tex = toSRGBTex(c);
  texCache.set("dollar", tex);
  return tex;
}

export function createCashBundleTexture() {
  if (texCache.has("cashbundle")) return texCache.get("cashbundle");
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#388e3c";
  ctx.fillRect(0, 0, 256, 256);
  // Horizontal bill layers
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? "#66bb6a" : "#2e7d32";
    ctx.fillRect(0, y, 256, 12);
  }
  // White paper money band
  ctx.fillStyle = "#fff9c4";
  ctx.fillRect(92, 0, 72, 256);
  ctx.fillStyle = "#1b5e20";
  ctx.font = "900 42px Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("$$$", 128, 128);
  const tex = toSRGBTex(c);
  texCache.set("cashbundle", tex);
  return tex;
}
