import * as THREE from "three";
import { FaceController } from "./faceEngine.js";
import { createArmTexture, createPantsTexture, createShirtTexture } from "./textures.js";

function makeRoundedHeadGeo(pad = 0) {
  const pts = [
    new THREE.Vector2(0.0, -0.27 - pad),
    new THREE.Vector2(0.18 + pad * 0.7, -0.27 - pad),
    new THREE.Vector2(0.245 + pad * 0.9, -0.245 - pad * 0.7),
    new THREE.Vector2(0.265 + pad, -0.18),
    new THREE.Vector2(0.265 + pad, 0.18),
    new THREE.Vector2(0.245 + pad * 0.9, 0.245 + pad * 0.7),
    new THREE.Vector2(0.18 + pad * 0.7, 0.27 + pad),
    new THREE.Vector2(0.0, 0.27 + pad),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

const HEAD_GEO = makeRoundedHeadGeo(0);
const HEAD_OUTLINE_GEO = makeRoundedHeadGeo(0.013);
const FACE_PATCH_GEO = new THREE.CylinderGeometry(
  0.269,
  0.269,
  0.44,
  36,
  1,
  true,
  -Math.PI * 0.36,
  Math.PI * 0.72
);
const TORSO_GEO = new THREE.BoxGeometry(0.8, 0.85, 0.42);
const TORSO_OUTLINE_GEO = new THREE.BoxGeometry(0.824, 0.874, 0.444);
const ARM_GEO = new THREE.BoxGeometry(0.38, 0.85, 0.4);
const ARM_OUTLINE_GEO = new THREE.BoxGeometry(0.404, 0.874, 0.424);
const LEG_GEO = new THREE.BoxGeometry(0.39, 0.85, 0.42);
const LEG_OUTLINE_GEO = new THREE.BoxGeometry(0.414, 0.874, 0.444);
const NECK_GEO = new THREE.CylinderGeometry(0.115, 0.115, 1, 36);
const NECK_OUTLINE_GEO = new THREE.CylinderGeometry(0.124, 0.124, 1, 24, 1, true);
const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: "#11141c",
  side: THREE.BackSide,
});

function stdMat(opts) {
  return new THREE.MeshStandardMaterial({
    roughness: 0.62,
    metalness: 0.04,
    ...opts,
  });
}

function buildHair(style, hairColor = "#4e342e") {
  const g = new THREE.Group();
  const mat = stdMat({ color: hairColor, roughness: 0.7 });

  if (style === "spiky_headphones") {
    // Spiky brown hair cap + temple curl + cyan gaming headphones
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), mat);
    cap.position.set(0, 0.26, -0.02);
    cap.castShadow = true;
    g.add(cap);

    const spikes = [
      [0, 0.34, 0.08, 0.2, 0.18, 0.22, 0.3, 0, 0.1],
      [-0.16, 0.33, 0.12, 0.18, 0.16, 0.2, 0.25, 0.2, -0.25],
      [0.16, 0.33, 0.12, 0.18, 0.16, 0.2, 0.25, -0.2, 0.25],
      [0, 0.32, -0.14, 0.46, 0.18, 0.26, -0.2, 0, 0],
      [-0.22, 0.21, -0.04, 0.12, 0.2, 0.44, 0, 0, 0.1],
      [0.22, 0.21, -0.04, 0.12, 0.2, 0.44, 0, 0, -0.1],
    ];
    for (const [x, y, z, w, h, d, rx, ry, rz] of spikes) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      g.add(m);
    }
    // Side curl on viewer-left temple
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat);
    curl.position.set(-0.24, 0.15, 0.18);
    g.add(curl);

    // Oversized cyan & black gaming headphones
    const bandMat = stdMat({ color: "#1c1f24", roughness: 0.4 });
    const cyanMat = stdMat({ color: "#29b6f6", roughness: 0.35 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 10, 24, Math.PI), bandMat);
    band.position.set(0, 0.06, 0);
    band.castShadow = true;
    g.add(band);

    for (const side of [-1, 1]) {
      const cupOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 18), cyanMat);
      cupOuter.rotation.z = Math.PI / 2;
      cupOuter.position.set(side * 0.31, 0.02, 0);
      cupOuter.castShadow = true;
      g.add(cupOuter);

      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), bandMat);
      pad.rotation.z = Math.PI / 2;
      pad.position.set(side * 0.27, 0.02, 0);
      g.add(pad);
    }
    // Boom mic on right side
    const micArm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.24), bandMat);
    micArm.position.set(0.28, -0.08, 0.12);
    micArm.rotation.y = -0.35;
    micArm.rotation.x = 0.25;
    g.add(micArm);
    const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), bandMat);
    micTip.position.set(0.22, -0.11, 0.23);
    g.add(micTip);
  } else if (style === "curly_crown") {
    const puffs = [
      [0, 0.28, 0], [-0.14, 0.27, 0.1], [0.14, 0.27, 0.1],
      [-0.14, 0.26, -0.1], [0.14, 0.26, -0.1], [0, 0.32, 0.05],
      [0, 0.27, -0.16], [-0.2, 0.22, 0], [0.2, 0.22, 0],
    ];
    for (const [x, y, z] of puffs) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.135, 1), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      g.add(m);
    }
  } else if (style === "wavy_blob") {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), mat);
    cap.position.set(0, 0.25, -0.02);
    cap.castShadow = true;
    g.add(cap);
    for (let i = -2; i <= 2; i++) {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat);
      wave.position.set(i * 0.1, 0.31 + Math.abs(i % 2) * 0.03, 0.12);
      g.add(wave);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.14), mat);
    back.position.set(0, 0.08, -0.22);
    g.add(back);
  } else if (style === "teacher_bun") {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), mat);
    cap.position.set(0, 0.24, -0.02);
    cap.castShadow = true;
    g.add(cap);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.18), mat);
    back.position.set(0, 0.08, -0.2);
    g.add(back);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat);
    bun.position.set(0, 0.16, -0.34);
    bun.castShadow = true;
    g.add(bun);
  } else if (style === "grandma_silver") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.295, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), mat);
    cap.position.set(0, 0.14, -0.02);
    cap.castShadow = true;
    g.add(cap);
    for (const side of [-1, 1]) {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.24), mat);
      drape.position.set(side * 0.26, 0.06, -0.04);
      g.add(drape);
    }
    const backBun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mat);
    backBun.position.set(0, 0.05, -0.29);
    g.add(backBun);
  } else if (style === "mom_sidelocks") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), mat);
    cap.position.set(0, 0.11, -0.02);
    cap.castShadow = true;
    g.add(cap);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.26), mat);
    front.position.set(0, 0.23, 0.11);
    g.add(front);
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.54, 0.18), mat);
      lock.position.set(side * 0.27, -0.03, 0.04);
      lock.castShadow = true;
      g.add(lock);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.16), mat);
    back.position.set(0, 0.02, -0.21);
    g.add(back);
  } else if (style === "mayor_tophat") {
    // Tall glossy black top hat with bright red band + thick gray mustache
    const hatMat = stdMat({ color: "#14161a", roughness: 0.25, metalness: 0.15 });
    const bandMat = stdMat({ color: "#d32f2f", roughness: 0.4 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), hatMat);
    brim.position.set(0, 0.27, 0);
    brim.castShadow = true;
    g.add(brim);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 24), bandMat);
    band.position.set(0, 0.34, 0);
    g.add(band);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.42, 24), hatMat);
    crown.position.set(0, 0.58, 0);
    crown.castShadow = true;
    g.add(crown);

    // Side gray hair tufts
    const grayHair = stdMat({ color: "#b0bec5" });
    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.22), grayHair);
      tuft.position.set(side * 0.25, 0.14, -0.06);
      g.add(tuft);
    }
    // Thick horizontal light-gray cylindrical mustache
    const stache = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 12), grayHair);
    stache.rotation.z = Math.PI / 2;
    stache.position.set(0, -0.05, 0.27);
    stache.castShadow = true;
    g.add(stache);
  } else if (style === "spiky_blond") {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), mat);
    cap.position.set(0, 0.25, -0.02);
    g.add(cap);
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 6), mat);
      sp.position.set(i * 0.1, 0.35, 0.06);
      sp.rotation.x = 0.25;
      g.add(sp);
    }
  } else if (style === "short_cap") {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.55), mat);
    cap.position.set(0, 0.24, -0.02);
    g.add(cap);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.16), mat);
    back.position.set(0, 0.1, -0.2);
    g.add(back);
  }
  return g;
}

export function createCharacter(config) {
  const root = new THREE.Group();
  root.name = config.id || "char";

  const skinColor = config.skinColor || "#f5cfa8";
  const skinMat = stdMat({ color: skinColor, roughness: 0.58 });

  // Hip pivots at y = 0.84
  const legTex = createPantsTexture({
    color: config.pantsColor || "#2d3e50",
    shoeColor: config.shoeColor || "#1a1c20",
  });
  const legMat = stdMat({ map: legTex });

  const leftHipPivot = new THREE.Group();
  leftHipPivot.position.set(-0.205, 0.85, 0);
  const leftLeg = new THREE.Mesh(LEG_GEO, legMat);
  leftLeg.position.y = -0.425;
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  const leftLegOut = new THREE.Mesh(LEG_OUTLINE_GEO, OUTLINE_MAT);
  leftLegOut.position.y = -0.425;
  leftHipPivot.add(leftLeg, leftLegOut);
  root.add(leftHipPivot);

  const rightHipPivot = new THREE.Group();
  rightHipPivot.position.set(0.205, 0.85, 0);
  const rightLeg = new THREE.Mesh(LEG_GEO, legMat);
  rightLeg.position.y = -0.425;
  rightLeg.castShadow = true;
  rightLeg.receiveShadow = true;
  const rightLegOut = new THREE.Mesh(LEG_OUTLINE_GEO, OUTLINE_MAT);
  rightLegOut.position.y = -0.425;
  rightHipPivot.add(rightLeg, rightLegOut);
  root.add(rightHipPivot);

  // Torso pivot at y = 0.85 so torso can lean forward/back cleanly
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.85, 0);
  root.add(torsoPivot);

  const shirtTex = createShirtTexture({
    color: config.shirtColor || "#1e88e5",
    style: config.shirtStyle || "hoodie",
    innerColor: config.innerColor,
    collarColor: config.collarColor,
    tieColor: config.tieColor,
    pin: config.pin,
  });
  const torsoMat = stdMat({ map: shirtTex });
  const torsoMesh = new THREE.Mesh(TORSO_GEO, torsoMat);
  torsoMesh.position.y = 0.425; // torso center world y = 1.275
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  const torsoOut = new THREE.Mesh(TORSO_OUTLINE_GEO, OUTLINE_MAT);
  torsoOut.position.y = 0.425;
  torsoPivot.add(torsoMesh, torsoOut);

  // Shoulders at top of torso (y = 0.80 relative to torsoPivot -> 1.65 world)
  const armTex = createArmTexture({
    sleeveColor: config.sleeveColor || config.shirtColor || "#1e88e5",
    cuffColor: config.cuffColor,
    skinColor,
  });
  const armMat = stdMat({ map: armTex });

  const leftShoulderPivot = new THREE.Group();
  leftShoulderPivot.position.set(-0.59, 0.80, 0);
  const leftArm = new THREE.Mesh(ARM_GEO, armMat);
  leftArm.position.y = -0.375;
  leftArm.castShadow = true;
  leftArm.receiveShadow = true;
  const leftArmOut = new THREE.Mesh(ARM_OUTLINE_GEO, OUTLINE_MAT);
  leftArmOut.position.y = -0.375;
  const leftHandAnchor = new THREE.Group();
  leftHandAnchor.position.set(0, -0.78, 0.05);
  leftShoulderPivot.add(leftArm, leftArmOut, leftHandAnchor);
  torsoPivot.add(leftShoulderPivot);

  const rightShoulderPivot = new THREE.Group();
  rightShoulderPivot.position.set(0.59, 0.80, 0);
  const rightArm = new THREE.Mesh(ARM_GEO, armMat);
  rightArm.position.y = -0.375;
  rightArm.castShadow = true;
  rightArm.receiveShadow = true;
  const rightArmOut = new THREE.Mesh(ARM_OUTLINE_GEO, OUTLINE_MAT);
  rightArmOut.position.y = -0.375;
  const rightHandAnchor = new THREE.Group();
  rightHandAnchor.position.set(0, -0.78, 0.05);
  rightShoulderPivot.add(rightArm, rightArmOut, rightHandAnchor);
  torsoPivot.add(rightShoulderPivot);

  // Neck pivot at top of torso (y = 0.83 relative to torsoPivot -> 1.68 world)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.83, 0);
  torsoPivot.add(neckPivot);

  const neckMesh = new THREE.Mesh(NECK_GEO, skinMat);
  neckMesh.castShadow = true;
  neckMesh.receiveShadow = false; // prevent sharp shadow acne bands on cylinder neck
  const neckOut = new THREE.Mesh(NECK_OUTLINE_GEO, OUTLINE_MAT);
  neckPivot.add(neckMesh, neckOut);

  // Head pivot mounted atop neck
  const headPivot = new THREE.Group();
  neckPivot.add(headPivot);

  const headMesh = new THREE.Mesh(HEAD_GEO, skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = false; // smooth toy shading across rounded forehead/cheeks
  const headOut = new THREE.Mesh(HEAD_OUTLINE_GEO, OUTLINE_MAT);
  headPivot.add(headMesh, headOut);

  // 2D Cartoon Face Decal Patch
  const face = new FaceController({
    defaultExpr: config.defaultExpr || "neutral",
    glasses: config.glasses,
    skinColor,
  });
  const faceMat = new THREE.MeshBasicMaterial({
    map: face.texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const facePatch = new THREE.Mesh(FACE_PATCH_GEO, faceMat);
  headPivot.add(facePatch);

  // Hair / Headwear
  if (config.hairStyle) {
    const hair = buildHair(config.hairStyle, config.hairColor);
    headPivot.add(hair);
  }

  let currentNeckLen = 0.14;
  function setNeckLength(len) {
    currentNeckLen = Math.max(0.05, len);
    neckMesh.scale.y = currentNeckLen;
    neckMesh.position.y = currentNeckLen / 2;
    neckOut.scale.y = currentNeckLen;
    neckOut.position.y = currentNeckLen / 2;
    headPivot.position.y = currentNeckLen + 0.25;
  }
  setNeckLength(config.neckLength || 0.14);

  function setExpression(expr) {
    face.setExpression(expr);
  }

  function resetPose() {
    torsoPivot.rotation.set(0, 0, 0);
    torsoPivot.position.y = 0.85;
    neckPivot.rotation.set(0, 0, 0);
    headPivot.rotation.set(0, 0, 0);
    leftShoulderPivot.rotation.set(0, 0, 0);
    rightShoulderPivot.rotation.set(0, 0, 0);
    leftHipPivot.rotation.set(0, 0, 0);
    rightHipPivot.rotation.set(0, 0, 0);
  }

  function applyPose(pose, t = 0, opts = {}) {
    resetPose();
    const bob = Math.sin(t * 4.5) * 0.025;
    if (pose === "idle") {
      leftShoulderPivot.rotation.x = bob;
      rightShoulderPivot.rotation.x = -bob;
      leftShoulderPivot.rotation.z = -0.06;
      rightShoulderPivot.rotation.z = 0.06;
    } else if (pose === "crossed_arms") {
      leftShoulderPivot.rotation.set(-0.85, 0.55, 0.35);
      rightShoulderPivot.rotation.set(-0.85, -0.55, -0.35);
    } else if (pose === "walk" || pose === "duck_walk") {
      const freq = opts.speed || 7.5;
      const swing = Math.sin(t * freq) * 0.58;
      leftHipPivot.rotation.x = swing;
      rightHipPivot.rotation.x = -swing;
      leftShoulderPivot.rotation.x = -swing * 0.85;
      rightShoulderPivot.rotation.x = swing * 0.85;
      torsoPivot.position.y = 0.85 + Math.abs(Math.sin(t * freq)) * 0.04;
      if (pose === "duck_walk") {
        torsoPivot.rotation.x = 0.55;
        neckPivot.rotation.x = 0.55;
        headPivot.rotation.x = -0.95;
      }
    } else if (pose === "arms_up") {
      const wobble = Math.sin(t * 10) * 0.1;
      leftShoulderPivot.rotation.set(-2.75 + wobble, 0, -0.2);
      rightShoulderPivot.rotation.set(-2.75 - wobble, 0, 0.2);
      torsoPivot.position.y = 0.85;
    } else if (pose === "wave") {
      rightShoulderPivot.rotation.set(-2.4, 0, 0.35 + Math.sin(t * 8) * 0.25);
      leftShoulderPivot.rotation.z = -0.08;
    } else if (pose === "offer_right") {
      rightShoulderPivot.rotation.set(-1.1, 0, 0.05);
      leftShoulderPivot.rotation.z = -0.06;
    } else if (pose === "bully_threat") {
      leftShoulderPivot.rotation.set(-1.1, 0.25, -0.22);
      rightShoulderPivot.rotation.set(-1.25, -0.1, 0.15);
      torsoPivot.rotation.x = 0.08;
    } else if (pose === "sit") {
      leftHipPivot.rotation.x = -Math.PI / 2;
      rightHipPivot.rotation.x = -Math.PI / 2;
      leftShoulderPivot.rotation.x = -0.2;
      rightShoulderPivot.rotation.x = -0.2;
    }
  }

  return {
    root,
    torsoPivot,
    neckPivot,
    neckMesh,
    headPivot,
    leftShoulderPivot,
    rightShoulderPivot,
    leftHipPivot,
    rightHipPivot,
    leftHandAnchor,
    rightHandAnchor,
    setNeckLength,
    getNeckLength: () => currentNeckLen,
    setExpression,
    resetPose,
    applyPose,
  };
}
