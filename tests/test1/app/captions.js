import { CAPTIONS } from "./captions_data.js";

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function getActiveCaption(t) {
  for (let i = 0; i < CAPTIONS.length; i++) {
    const c = CAPTIONS[i];
    if (t >= c.start && t < c.end) return c;
  }
  return null;
}

export function drawCaptionHUD(ctx, width, height, t) {
  const cap = getActiveCaption(t);
  if (!cap) return;

  const dt = Math.max(0, t - cap.start);
  const popP = Math.min(1, dt / 0.07);
  const scale = 1.14 - 0.14 * easeOutBack(popP);

  ctx.save();
  ctx.translate(width / 2, height * 0.74);
  ctx.scale(scale, scale);

  const fontSize = Math.round(width * 0.078); // ~56px at 720w
  ctx.font = `900 ${fontSize}px "Fredoka", "Montserrat", "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  // Soft drop shadow
  ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;

  // Thick black outer stroke
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(10, Math.round(width * 0.016));
  ctx.strokeText(cap.text, 0, 0);

  // Crisp bright yellow fill (#FFD82B)
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#FFD82B";
  ctx.fillText(cap.text, 0, 0);
  ctx.restore();
}
