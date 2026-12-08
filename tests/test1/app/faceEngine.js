import * as THREE from "three";

export class FaceController {
  constructor(opts = {}) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext("2d");
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.hasGlasses = opts.glasses || false;
    this.skinColor = opts.skinColor || "#f5cfa8";
    this.currentExpr = null;
    this.setExpression(opts.defaultExpr || "neutral");
  }

  setExpression(expr) {
    if (this.currentExpr === expr) return;
    this.currentExpr = expr;
    this.draw(expr);
    this.texture.needsUpdate = true;
  }

  draw(expr) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 512, 512);
    ctx.save();
    ctx.scale(2, 2); // Author in crisp 256x256 logical coordinates rendered at 512x512

    const lx = 86;
    const rx = 170;
    const ey = 114;

    const drawDotEye = (x, y, rxR = 12, ryR = 17) => {
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.ellipse(x, y, rxR, ryR, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x - rxR * 0.3, y - ryR * 0.35, 3.6, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBigShockEye = (x, y, radius = 33, pupilR = 9) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(x, y, pupilR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x - pupilR * 0.45, y - pupilR * 0.45, 2.8, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawHalfLiddedEye = (x, y, sadTilt = 0) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(x, y, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(x, y + 3, 7, 0, Math.PI * 2);
      ctx.fill();

      // Eyelid cut matching exact character skinColor!
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sadTilt);
      ctx.fillStyle = this.skinColor;
      ctx.fillRect(-26, -24, 52, 20);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-25, -4);
      ctx.lineTo(25, -4);
      ctx.stroke();
      ctx.restore();
    };

    const drawBrow = (x, y, angle = 0, len = 26) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-len / 2, 0);
      ctx.lineTo(len / 2, 0);
      ctx.stroke();
      ctx.restore();
    };

    const drawClenchedTeeth = (y = 176, w = 86, h = 28) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(128 - w / 2, y - h / 2, w, h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128 - w / 2 + 4, y);
      ctx.lineTo(128 + w / 2 - 4, y);
      for (let tx = 128 - w / 2 + w / 4; tx < 128 + w / 2 - 4; tx += w / 4) {
        ctx.moveTo(tx, y - h / 2 + 2);
        ctx.lineTo(tx, y + h / 2 - 2);
      }
      ctx.stroke();
    };

    const drawBlush = () => {
      ctx.strokeStyle = "rgba(255, 105, 135, 0.7)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const bx of [54, 186]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(bx + i * 7, 148);
          ctx.lineTo(bx + i * 7 - 5, 158);
          ctx.stroke();
        }
      }
    };

    switch (expr) {
      case "smug":
        drawHalfLiddedEye(lx, ey, 0.08);
        drawHalfLiddedEye(rx, ey, -0.08);
        drawBrow(lx, ey - 26, -0.15, 28);
        drawBrow(rx, ey - 28, 0.2, 28);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(104, 174);
        ctx.quadraticCurveTo(138, 184, 160, 164);
        ctx.stroke();
        break;

      case "happy":
      case "euphoric_happy":
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 7.5;
        ctx.lineCap = "round";
        for (const x of [lx, rx]) {
          ctx.beginPath();
          ctx.arc(x, ey + 8, 19, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
        drawBrow(lx, ey - 26, -0.14, 24);
        drawBrow(rx, ey - 26, 0.14, 24);
        if (expr === "euphoric_happy") drawBlush();
        // Wide D smile with white teeth and pink tongue
        ctx.fillStyle = "#b71c1c";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(82, 156);
        ctx.lineTo(174, 156);
        ctx.quadraticCurveTo(174, 208, 128, 208);
        ctx.quadraticCurveTo(82, 208, 82, 156);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(88, 158, 80, 13);
        ctx.fillStyle = "#ff8a80";
        ctx.beginPath();
        ctx.arc(128, 200, 19, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        break;

      case "grin_wide":
        drawDotEye(lx, ey, 13, 18);
        drawDotEye(rx, ey, 13, 18);
        drawBrow(lx, ey - 28, -0.12, 24);
        drawBrow(rx, ey - 28, 0.12, 24);
        drawClenchedTeeth(176, 94, 34);
        break;

      case "shocked_rich":
        drawBigShockEye(lx, ey, 33, 8);
        drawBigShockEye(rx, ey, 33, 8);
        drawBrow(lx, ey - 42, -0.25, 24);
        drawBrow(rx, ey - 42, 0.25, 24);
        drawClenchedTeeth(182, 92, 34);
        break;

      case "angry_defiant":
        drawBigShockEye(lx, ey, 26, 9);
        drawBigShockEye(rx, ey, 26, 9);
        drawBrow(lx, ey - 32, 0.32, 30);
        drawBrow(rx, ey - 32, -0.32, 30);
        ctx.fillStyle = "#6e1313";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(128, 182, 24, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case "gasp_o":
      case "shocked_o":
        drawBigShockEye(lx, ey, 33, 9);
        drawBigShockEye(rx, ey, 33, 9);
        drawBrow(lx, ey - 42, -0.22, 24);
        drawBrow(rx, ey - 42, 0.22, 24);
        ctx.fillStyle = "#6e1313";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(128, 182, 16, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case "unimpressed_clench":
        drawHalfLiddedEye(lx, ey, 0);
        drawHalfLiddedEye(rx, ey, 0);
        drawBrow(lx, ey - 24, 0, 26);
        drawBrow(rx, ey - 24, 0, 26);
        drawClenchedTeeth(176, 78, 24);
        break;

      case "stern_glare":
        drawHalfLiddedEye(lx, ey, 0.12);
        drawHalfLiddedEye(rx, ey, -0.12);
        drawBrow(lx, ey - 26, 0.2, 26);
        drawBrow(rx, ey - 26, -0.2, 26);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(104, 178);
        ctx.lineTo(152, 178);
        ctx.stroke();
        break;

      case "shocked_cute":
        drawBigShockEye(lx, ey, 31, 10);
        drawBigShockEye(rx, ey, 31, 10);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lx - 28, ey - 14);
        ctx.lineTo(lx - 38, ey - 22);
        ctx.moveTo(lx - 31, ey - 4);
        ctx.lineTo(lx - 42, ey - 8);
        ctx.moveTo(rx + 28, ey - 14);
        ctx.lineTo(rx + 38, ey - 22);
        ctx.moveTo(rx + 31, ey - 4);
        ctx.lineTo(rx + 42, ey - 8);
        ctx.stroke();
        ctx.fillStyle = "#b71c1c";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(128, 178, 14, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case "happy_calm":
        drawDotEye(lx, ey, 11, 15);
        drawDotEye(rx, ey, 11, 15);
        drawBrow(lx, ey - 26, -0.08, 22);
        drawBrow(rx, ey - 26, 0.08, 22);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(128, 160, 22, 0.25, Math.PI - 0.25);
        ctx.stroke();
        break;

      case "stern_clench":
        drawHalfLiddedEye(lx, ey, 0.16);
        drawHalfLiddedEye(rx, ey, -0.16);
        drawBrow(lx, ey - 25, 0.25, 28);
        drawBrow(rx, ey - 25, -0.25, 28);
        drawClenchedTeeth(182, 82, 24);
        break;

      case "curious_wide":
        drawBigShockEye(lx, ey, 28, 10);
        drawBigShockEye(rx, ey, 28, 10);
        drawBrow(lx, ey - 36, -0.1, 24);
        drawBrow(rx, ey - 36, 0.1, 24);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(106, 182);
        ctx.lineTo(150, 182);
        ctx.stroke();
        break;

      case "scowl_clench":
        drawHalfLiddedEye(lx, ey, 0.22);
        drawHalfLiddedEye(rx, ey, -0.22);
        drawBrow(lx, ey - 24, 0.34, 30);
        drawBrow(rx, ey - 24, -0.34, 30);
        drawClenchedTeeth(178, 86, 26);
        break;

      case "neutral":
      default:
        drawDotEye(lx, ey, 12, 16);
        drawDotEye(rx, ey, 12, 16);
        drawBrow(lx, ey - 26, -0.05, 24);
        drawBrow(rx, ey - 26, 0.05, 24);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 5.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(128, 162, 18, 0.3, Math.PI - 0.3);
        ctx.stroke();
        break;
    }

    if (this.hasGlasses) {
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 5;
      if (this.hasGlasses === "round") {
        ctx.beginPath();
        ctx.arc(lx, ey, 29, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx, ey, 29, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(lx + 29, ey);
        ctx.lineTo(rx - 29, ey);
        ctx.stroke();
      } else {
        ctx.strokeRect(lx - 28, ey - 20, 56, 40);
        ctx.strokeRect(rx - 28, ey - 20, 56, 40);
        ctx.beginPath();
        ctx.moveTo(lx + 28, ey - 4);
        ctx.lineTo(rx - 28, ey - 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
