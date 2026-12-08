import * as THREE from "three";
import { createCharacter } from "./characterRig.js";
import {
  createCashBundleTexture,
  createCorrugatedTexture,
  createDollarBillTexture,
  createGrassTexture,
  createTextSignTexture,
  createTileTexture,
} from "./textures.js";

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
    metalness: 0.04,
    ...opts,
  });
}

function makePitchedRoof(width, height, depth, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(geo, mat(color, { roughness: 0.6 }));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeHouse(opts) {
  const g = new THREE.Group();
  const w = opts.w || 6.5;
  const h = opts.h || 4.8;
  const d = opts.d || 6.2;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(opts.wallColor || "#80deea"));
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = makePitchedRoof(w + 0.8, opts.roofH || 2.2, d + 0.8, opts.roofColor || "#00838f");
  roof.position.y = h;
  g.add(roof);

  // Door on +Z face (which we orient toward street)
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.14), mat(opts.doorColor || "#6d4c41"));
  door.position.set(0, 1.1, d / 2 + 0.02);
  g.add(door);

  // Windows with white frames + optional shutters
  const frameMat = mat("#ffffff");
  const glassMat = mat("#64b5f6", { roughness: 0.2, metalness: 0.1 });
  const winOffsets = h > 6 ? [[-w * 0.28, 2.4], [w * 0.28, 2.4], [-w * 0.28, 5.2], [w * 0.28, 5.2]] : [[-w * 0.28, 2.4], [w * 0.28, 2.4]];
  for (const [wx, wy] of winOffsets) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.12), frameMat);
    frame.position.set(wx, wy, d / 2 + 0.02);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.15), glassMat);
    pane.position.set(wx, wy, d / 2 + 0.03);
    g.add(frame, pane);

    if (opts.shutterColor) {
      for (const s of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.25, 0.14), mat(opts.shutterColor));
        sh.position.set(wx + s * 0.78, wy, d / 2 + 0.02);
        g.add(sh);
      }
    }
  }
  return g;
}

function makePineTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.34, 1.8, 7),
    mat("#6d4c41", { roughness: 0.85 })
  );
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  g.add(trunk);

  const leafColors = ["#2e9e44", "#38b34e", "#43c65a"];
  const tiers = [
    [1.65, 2.2, 2.2],
    [1.3, 2.0, 3.4],
    [0.95, 1.8, 4.4],
  ];
  tiers.forEach(([r, h, y], i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(leafColors[i], { flatShading: true }));
    c.position.y = y;
    c.castShadow = true;
    c.receiveShadow = true;
    g.add(c);
  });
  g.scale.setScalar(scale);
  return g;
}

function makeRoundTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 2.6, 8), mat("#6d4c41"));
  trunk.position.y = 1.3;
  trunk.castShadow = true;
  g.add(trunk);

  const crownMat = mat("#26b83e", { flatShading: true, roughness: 0.7 });
  const puffs = [
    [0, 3.6, 0, 1.45],
    [-0.7, 3.1, 0.3, 1.0],
    [0.7, 3.2, -0.2, 1.05],
    [0.1, 4.3, 0.2, 0.95],
  ];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), crownMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeStreetlamp() {
  const g = new THREE.Group();
  const poleMat = mat("#90a4ae", { metalness: 0.3, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.8, 8), poleMat);
  pole.position.y = 2.4;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.14), poleMat);
  arm.position.set(0.5, 4.8, 0);
  g.add(arm);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.12, 0.28),
    new THREE.MeshBasicMaterial({ color: "#fffde7" })
  );
  head.position.set(0.95, 4.72, 0);
  g.add(head);
  return g;
}

function makeMountain(w, h) {
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(w, h, 6, 10);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const rock = new THREE.Color("#78909c");
  const snow = new THREE.Color("#f0f4f8");
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const c = y > h * 0.12 ? snow : rock;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  m.position.y = h / 2;
  g.add(m);
  return g;
}

function buildSkySet() {
  const g = new THREE.Group();
  // Sky dome shader
  const skyGeo = new THREE.SphereGeometry(240, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color("#2994f5") },
      bottomColor: { value: new THREE.Color("#9fe3ff") },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y * 1.4, 0.0, 1.0);
        gl_FragColor = vec4(mix(bottomColor, topColor, pow(h, 0.65)), 1.0);
      }
    `,
  });
  g.add(new THREE.Mesh(skyGeo, skyMat));

  // Blocky/puffy white clouds at low & high altitudes
  const cloudMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.9,
    emissive: "#ffffff",
    emissiveIntensity: 0.18,
  });
  const cloudSpots = [
    [-28, 22, -45, 2.2], [22, 26, -50, 2.5], [0, 32, -65, 3.0],
    [-40, 38, -20, 2.6], [35, 34, -15, 2.3], [15, 44, 25, 2.4],
    [-18, 48, 35, 2.2], [14, 34, -22, 1.8], [-12, 36, -18, 1.8],
    [16, 42, 4, 2.0], [-16, 40, 6, 2.0], [0, 56, -24, 2.4],
  ];
  for (const [cx, cy, cz, sc] of cloudSpots) {
    const cl = new THREE.Group();
    for (const [px, py, pz, r] of [[0, 0, 0, 1.6], [-1.3, -0.2, 0.2, 1.1], [1.3, -0.2, -0.1, 1.2], [0.2, 0.6, 0, 1.1]]) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat);
      m.position.set(px, py, pz);
      cl.add(m);
    }
    cl.position.set(cx, cy, cz);
    cl.scale.setScalar(sc);
    g.add(cl);
  }
  return g;
}

function buildTownSet() {
  const g = new THREE.Group();

  // Grass terrain
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    mat("#ffffff", { map: createGrassTexture(), roughness: 0.85 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  g.add(grass);

  // Asphalt street along Z axis
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.06, 150),
    mat("#2b2d34", { roughness: 0.85 })
  );
  road.position.set(0, 0.03, -10);
  road.receiveShadow = true;
  g.add(road);

  // Dashed white center stripes
  const stripeMat = mat("#f5f5f5");
  for (let z = -76; z <= 58; z += 4.5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 2.3), stripeMat);
    dash.position.set(0, 0.04, z);
    g.add(dash);
  }

  // Sidewalks
  const walkMat = mat("#cfd4da", { roughness: 0.75 });
  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 150), walkMat);
    sw.position.set(side * 5.8, 0.07, -10);
    sw.receiveShadow = true;
    g.add(sw);
  }

  // Streetlamps
  for (let z = -55; z <= 35; z += 18) {
    for (const side of [-1, 1]) {
      const lamp = makeStreetlamp();
      lamp.position.set(side * 4.4, 0.1, z);
      lamp.rotation.y = side === 1 ? Math.PI : 0;
      g.add(lamp);
    }
  }

  // Houses lining the street
  const houseConfigs = [
    { x: -12.2, z: -8, rotY: Math.PI / 2, wallColor: "#80deea", roofColor: "#00838f" },
    { x: 12.2, z: -10, rotY: -Math.PI / 2, wallColor: "#f5f5f5", roofColor: "#d32f2f", shutterColor: "#7e57c2" },
    { x: -12.2, z: 12, rotY: Math.PI / 2, w: 7, h: 7.4, d: 6.5, wallColor: "#81d4fa", roofColor: "#fbc02d" },
    { x: 12.2, z: 10, rotY: -Math.PI / 2, wallColor: "#f8bbd0", roofColor: "#2e7d32" },
    { x: -12.2, z: -28, rotY: Math.PI / 2, wallColor: "#ffe0b2", roofColor: "#8d6e63" },
    { x: -12.2, z: 32, rotY: Math.PI / 2, wallColor: "#fff9c4", roofColor: "#e65100" },
    { x: 12.2, z: 28, rotY: -Math.PI / 2, wallColor: "#d7ccc8", roofColor: "#5d4037" },
  ];
  for (const hc of houseConfigs) {
    const h = makeHouse(hc);
    h.position.set(hc.x, 0, hc.z);
    h.rotation.y = hc.rotY;
    g.add(h);
  }

  // BURGER BARN Storefront (right side)
  const burgerBarn = new THREE.Group();
  const bbBody = new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 6), mat("#37474f"));
  bbBody.position.y = 2.2;
  bbBody.castShadow = true;
  bbBody.receiveShadow = true;
  burgerBarn.add(bbBody);
  const bbSignTex = createTextSignTexture(
    [{ text: "BURGER BARN", color: "#d32f2f", size: 84 }],
    { width: 1024, height: 256, bgColor: "#ffffff", borderColor: "#d32f2f", borderWidth: 16 }
  );
  const bbSign = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 5.4), mat("#ffffff", { map: bbSignTex }));
  bbSign.position.set(-3.55, 3.7, 0);
  bbSign.rotation.y = -Math.PI / 2;
  // Wait: put sign plane facing street (-X)!
  const bbSignFace = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.3), mat("#ffffff", { map: bbSignTex }));
  bbSignFace.position.set(-3.56, 3.7, 0);
  bbSignFace.rotation.y = -Math.PI / 2;
  const bbDoor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 1.6), mat("#90caf9"));
  bbDoor.position.set(-3.52, 1.1, 0);
  burgerBarn.add(bbSignFace, bbDoor);
  burgerBarn.position.set(12.2, 0, -28);
  g.add(burgerBarn);

  // Distant OLD FACTORY silhouette at end of street
  const distFactory = new THREE.Group();
  const dfBody = new THREE.Mesh(
    new THREE.BoxGeometry(10, 7.5, 9),
    mat("#ffffff", { map: createCorrugatedTexture("#455a64") })
  );
  dfBody.position.y = 3.75;
  dfBody.castShadow = true;
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 12, 10), mat("#b74124"));
  stack.position.set(3.2, 6, -2);
  stack.castShadow = true;
  distFactory.add(dfBody, stack);
  distFactory.position.set(10, 0, -56);
  g.add(distFactory);

  // Town Signboard (Shot 02): EVERY / NO / = LONGER NECK
  const signGroup = new THREE.Group();
  const postMat = mat("#d7ccc8");
  for (const sx of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.16), postMat);
    post.position.set(sx, 1.55, 0);
    post.castShadow = true;
    signGroup.add(post);
  }
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 0.18), mat("#2c3e50"));
  boardBack.position.set(0, 2.1, 0);
  boardBack.castShadow = true;
  signGroup.add(boardBack);
  const signTex = createTextSignTexture(
    [
      { text: "EVERY", color: "#ffffff", size: 86, y: 112 },
      { text: "NO", color: "#ffd82b", size: 178, y: 262 },
      { text: "= LONGER NECK", color: "#ffffff", size: 64, y: 414 },
    ],
    { width: 768, height: 512, bgColor: "#1e2736", borderColor: "#90a4ae", borderWidth: 18 }
  );
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 1.84), mat("#ffffff", { map: signTex }));
  signFace.position.set(0, 2.1, 0.1);
  signGroup.add(signFace);

  // Stacked cardboard boxes beside signboard
  const boxMat = mat("#c69c6d", { roughness: 0.85 });
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), boxMat);
  b1.position.set(1.9, 0.35, -0.2);
  b1.castShadow = true;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.6, 0.65), boxMat);
  b2.position.set(1.85, 1.0, -0.2);
  b2.rotation.y = 0.25;
  b2.castShadow = true;
  signGroup.add(b1, b2);
  signGroup.position.set(7.6, 0.14, 1.5);
  signGroup.rotation.y = -0.32;
  g.add(signGroup);

  // Trees around town & rolling forest
  const roundTreeCoords = [
    [-8.2, -16], [8.2, -18], [-8.2, 4], [8.2, 20], [-8.2, 22], [8.2, -38],
  ];
  for (const [tx, tz] of roundTreeCoords) {
    const t = makeRoundTree(0.95);
    t.position.set(tx, 0, tz);
    g.add(t);
  }

  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    const rad = 42 + (i % 4) * 9;
    const tx = Math.cos(angle) * rad;
    const tz = Math.sin(angle) * rad - 10;
    if (Math.abs(tx) < 7 && tz > -65 && tz < 50) continue;
    const p = makePineTree(1.2 + (i % 3) * 0.35);
    p.position.set(tx, 0, tz);
    g.add(p);
  }

  // Snow-capped gray mountains on horizon
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 88 + (i % 2) * 14;
    const m = makeMountain(18 + (i % 3) * 6, 26 + (i % 4) * 7);
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 12);
    g.add(m);
  }

  // Shot 21 Crowd Group (44 long-neck citizens lined up along both sidewalks!)
  const crowdGroup = new THREE.Group();
  crowdGroup.visible = false;
  const shirtPalettes = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#00acc1"];
  const hairPalettes = ["#3e2723", "#1a1a1a", "#fdd835", "#6d4c41", "#b0bec5"];
  const hairStyles = ["curly_crown", "wavy_blob", "spiky_blond", "short_cap"];
  for (let i = 0; i < 44; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const idxAlong = Math.floor(i / 2);
    const zPos = -46 + idxAlong * 3.1;
    const xPos = side * (5.6 + (idxAlong % 2) * 0.35);
    const neckLen = 3.5 + ((i * 37) % 11);
    const c = createCharacter({
      id: `crowd_${i}`,
      skinColor: i % 5 === 0 ? "#8d5524" : "#f5cfa8",
      shirtColor: shirtPalettes[i % shirtPalettes.length],
      shirtStyle: i % 3 === 0 ? "hoodie" : "jacket",
      pantsColor: "#263238",
      hairStyle: hairStyles[i % hairStyles.length],
      hairColor: hairPalettes[i % hairPalettes.length],
      neckLength: neckLen,
      defaultExpr: "unimpressed_clench",
    });
    c.root.position.set(xPos, 0.14, zPos);
    c.root.rotation.y = side === -1 ? Math.PI * 0.15 : -Math.PI * 0.15;
    crowdGroup.add(c.root);
  }
  g.add(crowdGroup);

  return {
    root: g,
    crowdGroup,
    animateCrowd(t) {
      crowdGroup.children.forEach((c, idx) => {
        c.position.y = 0.14 + Math.abs(Math.sin(t * 3.2 + idx * 0.45)) * 0.045;
      });
    },
  };
}

function buildClassroomSet() {
  const g = new THREE.Group();
  const w = 15, h = 13, d = 15;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    mat("#ffffff", { map: createTileTexture("#ece8df", "#ded8cc", 6) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const wallMat = mat("#e8e2d5", { roughness: 0.8 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  backWall.receiveShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  // Right wall with doorway opening (z = 1..3.4, y = 0..2.75)
  const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 8.4), wallMat);
  rightWallBack.position.set(w / 2, h / 2, -3.3);
  const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 4.1), wallMat);
  rightWallFront.position.set(w / 2, h / 2, 5.45);
  const rightWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, h - 2.75, 2.5), wallMat);
  rightWallTop.position.set(w / 2, 2.75 + (h - 2.75) / 2, 2.15);
  g.add(backWall, leftWall, rightWallBack, rightWallFront, rightWallTop);

  // Dark corridor beyond doorway
  const corridor = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 5), mat("#1c2026"));
  corridor.position.set(w / 2 + 2.6, 2.5, 2.15);
  g.add(corridor);

  // Wooden door frame
  const woodMat = mat("#8d6e63");
  const topLintel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 2.7), woodMat);
  topLintel.position.set(w / 2, 2.75, 2.15);
  for (const dz of [0.9, 3.4]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.75, 0.2), woodMat);
    jamb.position.set(w / 2, 1.375, dz);
    g.add(jamb);
  }
  g.add(topLintel);

  // Chalkboard on back wall (1024x400 matches 6.8 x 2.7 aspect ratio cleanly!)
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.1, 0.16), woodMat);
  boardFrame.position.set(-1.0, 2.7, -d / 2 + 0.2);
  const chalkTex = createTextSignTexture(
    [{ text: "ROOM?  NO", color: "#f5f5f5", size: 120 }],
    { width: 1024, height: 400, bgColor: "#1b4d3e", chalkDust: true }
  );
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.7), mat("#ffffff", { map: chalkTex }));
  board.position.set(-1.0, 2.7, -d / 2 + 0.3);
  g.add(boardFrame, board);

  // Yellow & sky-blue school desks
  const deskTopMat = mat("#ffd54f");
  const deskBodyMat = mat("#29b6f6");
  const deskPositions = [[-3.2, -1.2], [0.4, -1.2], [-3.2, 2.5], [0.4, 2.5]];
  for (const [dx, dz] of deskPositions) {
    const desk = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 1.1), deskTopMat);
    top.position.y = 1.05;
    top.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 0.9), deskBodyMat);
    base.position.y = 0.48;
    base.castShadow = true;
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), deskBodyMat);
    chair.position.set(0, 0.325, 1.15);
    desk.add(top, base, chair);
    desk.position.set(dx, 0, dz);
    g.add(desk);
  }

  // Classroom student sitting at front-left desk with ceiling-grazing neck
  const student = createCharacter({
    id: "class_student",
    skinColor: "#f5cfa8",
    shirtColor: "#fb8c00",
    shirtStyle: "hoodie",
    pantsColor: "#2d3e50",
    hairStyle: "short_cap",
    hairColor: "#5d4037",
    neckLength: 6.5,
  });
  student.root.position.set(-3.2, 0.45, 3.65);
  student.root.rotation.y = Math.PI;
  student.applyPose("sit", 0);
  g.add(student.root);

  return { root: g };
}

function buildFactoryExteriorSet() {
  const g = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat("#78909c", { roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const wallMat = mat("#ffffff", { map: createCorrugatedTexture("#c84b1c"), roughness: 0.7 });
  const facade = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 10), wallMat);
  facade.position.set(0, 5.5, -5.2);
  facade.castShadow = true;
  facade.receiveShadow = true;
  g.add(facade);

  // Boarded-up windows (X planks)
  const plankMat = mat("#d7a86e", { roughness: 0.8 });
  const darkWin = mat("#1c2026");
  for (const wx of [-4.6, 4.6]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 0.14), darkWin);
    win.position.set(wx, 5.2, -0.15);
    g.add(win);
    for (const rot of [0.68, -0.68]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 0.18), plankMat);
      plank.position.set(wx, 5.2, -0.06);
      plank.rotation.z = rot;
      g.add(plank);
    }
  }

  // White signboard: OLD FACTORY
  const signTex = createTextSignTexture(
    [{ text: "OLD FACTORY", color: "#1c1f24", size: 96 }],
    { width: 1024, height: 256, bgColor: "#fafafa", borderColor: "#37474f", borderWidth: 16 }
  );
  const sign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 0.18), mat("#ffffff", { map: signTex }));
  sign.position.set(0, 5.2, -0.1);
  g.add(sign);

  // Double slate-blue metal doors + 3 horizontal ring loops
  const doorMat = mat("#455a64", { roughness: 0.45, metalness: 0.2 });
  for (const sx of [-1.08, 1.08]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.8, 0.16), doorMat);
    door.position.set(sx, 1.9, -0.12);
    door.castShadow = true;
    g.add(door);
  }
  const ringMat = mat("#b0bec5", { metalness: 0.6, roughness: 0.3 });
  for (const ry of [1.55, 2.0, 2.45]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), ringMat);
    loop.position.set(0, ry, -0.01);
    g.add(loop);
  }

  // Metallic gold padlock
  const padlockGroup = new THREE.Group();
  const goldMat = mat("#ffd54f", { metalness: 0.72, roughness: 0.25 });
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 16, Math.PI), ringMat);
  shackle.position.y = 0.14;
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.12), goldMat);
  lockBody.castShadow = true;
  const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.14), mat("#111111"));
  keyhole.position.y = -0.02;
  padlockGroup.add(shackle, lockBody, keyhole);
  padlockGroup.position.set(0, 1.65, 0.12);
  g.add(padlockGroup);

  return { root: g, padlockGroup };
}

function buildFactoryInteriorSet() {
  const g = new THREE.Group();
  const w = 18, h = 14, d = 18;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    mat("#ffffff", { map: createTileTexture("#cfd8dc", "#c2cdd2", 8) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const wallMat = mat("#b0bec5", { roughness: 0.75 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  backWall.receiveShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, d), wallMat);
  rightWall.position.set(w / 2, h / 2, 0);
  g.add(backWall, leftWall, rightWall);

  // Red-and-white vertical striped wall section on left (for Shot 22)
  for (let i = 0; i < 8; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, h, 1.1),
      mat(i % 2 === 0 ? "#e53935" : "#ffffff")
    );
    stripe.position.set(-w / 2 + 0.08, h / 2, -6 + i * 1.1);
    g.add(stripe);
  }

  // Concrete pillars & cardboard boxes
  const pillarMat = mat("#90a4ae");
  for (const px of [-6.5, 6.5]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.1), pillarMat);
    pil.position.set(px, h / 2, -5.5);
    pil.castShadow = true;
    g.add(pil);
  }
  const boxMat = mat("#c69c6d");
  for (const [bx, by, bz, s] of [[-5.2, 0.6, -2.5, 1.2], [-5.2, 1.65, -2.6, 0.9], [5.4, 0.55, -2.8, 1.1]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), boxMat);
    b.position.set(bx, by, bz);
    b.castShadow = true;
    g.add(b);
  }

  // Hero Prop: NECK SHRINKER Machine
  const shrinker = new THREE.Group();
  const boothMat = mat("#90caf9", { roughness: 0.4 });
  const boothBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.3), boothMat);
  boothBack.position.set(0, 1.6, -0.95);
  boothBack.castShadow = true;
  const boothLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 2.0), boothMat);
  boothLeft.position.set(-1.16, 1.6, 0);
  const boothRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 2.0), boothMat);
  boothRight.position.set(1.16, 1.6, 0);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 2.2), boothMat);
  boothRoof.position.set(0, 3.35, 0);
  shrinker.add(boothBack, boothLeft, boothRight, boothRoof);

  // Translucent cyan-white vertical tube extending to ceiling
  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: "#80deea",
    transparent: true,
    opacity: 0.48,
    roughness: 0.15,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 9.5, 20), tubeMat);
  tube.position.set(0, 8.1, 0);
  shrinker.add(tube);

  // Dark teal header sign: NECK SHRINKER
  const nsTex = createTextSignTexture(
    [{ text: "NECK SHRINKER", color: "#ffffff", size: 92 }],
    { width: 1024, height: 256, bgColor: "#00695c", borderColor: "#26a69a", borderWidth: 16 }
  );
  const nsSign = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.78, 0.25), mat("#ffffff", { map: nsTex }));
  nsSign.position.set(0, 3.85, 1.05);
  shrinker.add(nsSign);

  // 6 glowing indicator spheres
  const glowColors = ["#ff1744", "#ffd600", "#00e5ff", "#ffffff", "#ff1744", "#00e5ff"];
  glowColors.forEach((col, i) => {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshBasicMaterial({ color: col })
    );
    bulb.position.set(-1.1 + i * 0.44, 4.42, 1.05);
    shrinker.add(bulb);
  });

  // Red spherical lever on left pillar + yellow coil gears on right
  const lever = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat("#e53935"));
  lever.position.set(-1.5, 1.9, 0.5);
  shrinker.add(lever);
  const coils = [];
  for (let i = 0; i < 4; i++) {
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), mat("#fdd835"));
    coil.position.set(1.62, 1.1 + i * 0.32, 0.2);
    shrinker.add(coil);
    coils.push(coil);
  }
  shrinker.position.set(0, 0, -2.5);
  g.add(shrinker);

  // Pricing Poster: NECK SHRINK / $1000
  const priceTex = createTextSignTexture(
    [
      { text: "NECK SHRINK", color: "#111111", size: 62, y: 145 },
      { text: "$1000", color: "#d32f2f", size: 150, y: 345 },
    ],
    { bgColor: "#fff176", borderColor: "#fbc02d", borderWidth: 18 }
  );
  const pricePoster = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 0.14), mat("#ffffff", { map: priceTex }));
  pricePoster.position.set(4.3, 2.8, -8.7);
  g.add(pricePoster);

  // Cash Mountain & Flying Dollar Bills (Shot 22)
  const cashGroup = new THREE.Group();
  cashGroup.visible = false;
  const bundleMat = mat("#ffffff", { map: createCashBundleTexture() });
  const stackPositions = [
    [0, 0.65, 0, 2.2, 1.3, 2.2],
    [-2.0, 0.45, -0.4, 1.8, 0.9, 1.8],
    [2.0, 0.5, -0.3, 1.8, 1.0, 1.8],
  ];
  for (const [x, y, z, bw, bh, bd] of stackPositions) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bundleMat);
    st.position.set(x, y, z);
    st.castShadow = true;
    st.receiveShadow = true;
    cashGroup.add(st);
  }

  const billMat = mat("#ffffff", { map: createDollarBillTexture(), side: THREE.DoubleSide });
  const bills = [];
  for (let i = 0; i < 28; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.22), billMat);
    const seed = {
      x: Math.sin(i * 1.9) * 2.5,
      y: 0.8 + (i % 7) * 0.45,
      z: Math.cos(i * 2.3) * 1.8,
      speed: 1.5 + (i % 4) * 0.4,
      phase: i * 0.7,
    };
    b.userData = seed;
    cashGroup.add(b);
    bills.push(b);
  }
  cashGroup.position.set(-4.2, 0, -2.0);
  g.add(cashGroup);

  return {
    root: g,
    cashGroup,
    setShrinkerActive(t, power) {
      lever.position.y = power > 0 ? 1.45 : 1.9;
      tubeMat.opacity = 0.48 + power * (0.28 + Math.sin(t * 28) * 0.10);
      tubeMat.emissive.setHex(power > 0 ? 0x00e5ff : 0x000000);
      tubeMat.emissiveIntensity = power * 0.55;
      coils.forEach((c, idx) => {
        c.rotation.y = power > 0 ? t * (8 + idx * 2) : 0;
      });
    },
    animateBills(t) {
      for (const b of bills) {
        const u = b.userData;
        b.position.x = u.x + Math.sin(t * 2.2 + u.phase) * 0.45;
        b.position.y = u.y + ((t * u.speed + u.phase) % 3.2) - 0.8;
        b.position.z = u.z + Math.cos(t * 2.0 + u.phase) * 0.35;
        b.rotation.set(t * 3 + u.phase, t * 2.5, Math.sin(t * 4 + u.phase));
      }
    },
  };
}

function buildMansionExteriorSet() {
  const g = new THREE.Group();
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    mat("#ffffff", { map: createGrassTexture() })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  g.add(lawn);

  const driveway = new THREE.Mesh(new THREE.BoxGeometry(34, 0.08, 12), mat("#cfd8dc"));
  driveway.position.set(0, 0.04, 4);
  driveway.receiveShadow = true;
  g.add(driveway);

  // Neoclassical white mansion facade
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 8.5, 9), mat("#fafafa"));
  body.position.set(0, 4.25, -7);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.45, 9.6), mat("#ffd54f", { metalness: 0.4, roughness: 0.3 }));
  goldTrim.position.set(0, 8.6, -7);
  g.add(goldTrim);

  // Tall white columns
  for (let x = -8.5; x <= 8.5; x += 3.4) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 8.2, 12), mat("#ffffff"));
    col.position.set(x, 4.1, -2.0);
    col.castShadow = true;
    g.add(col);
  }

  // Double gold-trimmed doors + red carpet runner
  const door = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.0, 0.25), mat("#5d4037"));
  door.position.set(0, 2.0, -2.45);
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 10), mat("#d32f2f"));
  carpet.position.set(0, 0.05, 2.2);
  g.add(door, carpet);

  // 6 glossy low-poly sports cars parked side-by-side
  const carColors = ["#1b5e20", "#f5f5f5", "#546e7a", "#fb8c00", "#d32f2f", "#fdd835"];
  carColors.forEach((col, i) => {
    const car = new THREE.Group();
    const carMat = mat(col, { roughness: 0.22, metalness: 0.3 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 3.5), carMat);
    chassis.position.y = 0.55;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.7), mat("#263238", { roughness: 0.15 }));
    cabin.position.set(0, 1.05, -0.1);
    car.add(chassis, cabin);
    const wheelMat = mat("#111111");
    for (const wx of [-0.85, 0.85]) {
      for (const wz of [-1.0, 1.0]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        car.add(w);
      }
    }
    const xPos = -11.5 + i * 4.6 + (i >= 3 ? 1.2 : -1.2);
    car.position.set(xPos, 0.08, 4.4);
    car.rotation.y = 0.25;
    g.add(car);
  });

  return { root: g };
}

function buildHelipadSet() {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    mat("#ffffff", { map: createGrassTexture() })
  );
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);

  const padTex = createTextSignTexture(
    [{ text: "H", color: "#ffffff", size: 280 }],
    { bgColor: "#37474f", borderColor: "#fdd835", borderWidth: 18 }
  );
  const pad = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 10), mat("#ffffff", { map: padTex }));
  pad.position.y = 0.125;
  pad.receiveShadow = true;
  g.add(pad);

  // Sleek glossy black/navy bubble helicopter
  const heli = new THREE.Group();
  const bodyMat = mat("#1c2430", { roughness: 0.2, metalness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#4fc3f7", roughness: 0.1, metalness: 0.2 });

  const pod = new THREE.Mesh(new THREE.SphereGeometry(1.5, 22, 16), bodyMat);
  pod.scale.set(0.95, 0.85, 1.25);
  pod.position.y = 1.8;
  pod.castShadow = true;
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.18, 20, 14), glassMat);
  cockpit.scale.set(0.95, 0.88, 1.15);
  cockpit.position.set(0, 1.98, 0.72);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 4.2, 10), bodyMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 1.95, -3.1);
  tail.castShadow = true;
  heli.add(pod, cockpit, tail);

  // Skids
  const skidMat = mat("#90a4ae", { metalness: 0.5 });
  for (const sx of [-1.05, 1.05]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.0, 8), skidMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.35, 0.1);
    heli.add(skid);
  }

  // Main & Tail Rotors
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.45, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 8), skidMat);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.3), mat("#111111"));
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 7.2), mat("#111111"));
  mainRotor.add(mast, b1, b2);
  heli.add(mainRotor);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.24, 2.0, -5.05);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.16), mat("#111111"));
  tailRotor.add(tb);
  heli.add(tailRotor);

  heli.rotation.y = -0.45;
  g.add(heli);

  return {
    root: g,
    animate(t) {
      mainRotor.rotation.y = t * 18;
      tailRotor.rotation.x = t * 24;
    },
  };
}

function buildIslandSet() {
  const g = new THREE.Group();
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    mat("#29b6f6", { roughness: 0.25, metalness: 0.05 })
  );
  ocean.rotation.x = -Math.PI / 2;
  g.add(ocean);

  const sand = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.2, 0.5, 28), mat("#e6c280"));
  sand.position.y = 0.25;
  sand.receiveShadow = true;
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.8, 0.56, 24), mat("#4caf50"));
  grass.position.y = 0.28;
  grass.receiveShadow = true;
  g.add(sand, grass);

  // Wooden pier
  const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 9), mat("#8d6e63"));
  pier.position.set(0, 0.45, 13);
  pier.castShadow = true;
  g.add(pier);

  // White columned gazebo with red pyramid roof + gold finial
  const gazebo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.4, 8), mat("#ffffff"));
  base.position.y = 0.7;
  gazebo.add(base);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.6, 8), mat("#ffffff"));
    col.position.set(Math.cos(a) * 2.1, 2.1, Math.sin(a) * 2.1);
    col.castShadow = true;
    gazebo.add(col);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.9, 6), mat("#e53935"));
  roof.position.y = 4.3;
  roof.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat("#ffd54f", { metalness: 0.6 }));
  finial.position.y = 5.35;
  gazebo.add(roof, finial);
  g.add(gazebo);

  // 6 low-poly palm trees around grass circle
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const palm = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 4.2, 7), mat("#8d6e63"));
    trunk.position.y = 2.1;
    trunk.rotation.z = 0.12;
    trunk.castShadow = true;
    palm.add(trunk);
    for (let f = 0; f < 5; f++) {
      const fa = (f / 5) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.7), mat("#2e7d32"));
      frond.position.set(Math.cos(fa) * 0.9 - 0.2, 4.1, Math.sin(fa) * 0.9);
      frond.rotation.y = -fa;
      frond.rotation.z = -0.3;
      palm.add(frond);
    }
    palm.position.set(Math.cos(a) * 6.3, 0.4, Math.sin(a) * 6.3);
    g.add(palm);
  }

  return { root: g };
}

function buildMansionInteriorSet() {
  const g = new THREE.Group();
  const w = 16, h = 6.5, d = 22;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    mat("#ffffff", { map: createTileTexture("#fafafa", "#eceff1", 10), roughness: 0.3 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.04, 18), mat("#d32f2f"));
  carpet.position.set(0, 0.02, 0);
  carpet.receiveShadow = true;
  g.add(carpet);

  const wallMat = mat("#f5f5f5");
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, d), wallMat);
  rightWall.position.set(w / 2, h / 2, 0);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), wallMat);
  frontWall.position.set(0, h / 2, d / 2);
  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 0.45), mat("#5d4037"));
  frontDoor.position.set(0, 2.2, d / 2 - 0.05);
  g.add(backWall, leftWall, rightWall, frontWall, frontDoor);

  // Grid-tiled white ceiling with breakable square hatch above hero (z = -2.5)
  const ceilingGroup = new THREE.Group();
  for (let gx = -6; gx <= 6; gx += 3) {
    for (let gz = -9; gz <= 9; gz += 3) {
      if (gx === 0 && gz === -3) continue; // breakable hatch spot
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(2.92, 0.25, 2.92),
        mat("#ffffff", { roughness: 0.5 })
      );
      tile.position.set(gx, h, gz);
      ceilingGroup.add(tile);
    }
  }
  g.add(ceilingGroup);

  // Breakable hatch tile + roof rafters above it
  const hatchTile = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.25, 2.92), mat("#fafafa"));
  hatchTile.position.set(0, h, -3);
  g.add(hatchTile);

  // Yellow-and-red interior roof framing visible once hatch bursts open!
  const rafterGroup = new THREE.Group();
  for (const rx of [-1.0, 0, 1.0]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 3.6), mat("#fdd835"));
    beam.position.set(rx, h + 1.2, -3);
    rafterGroup.add(beam);
  }
  const roofUnder = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.2, 6.5), mat("#e53935"));
  roofUnder.position.set(0, h + 1.8, -3);
  const roofSides = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.9, 6.5), mat("#b71c1c", { side: THREE.BackSide }));
  roofSides.position.set(0, h + 0.9, -3);
  rafterGroup.add(roofUnder, roofSides);
  g.add(rafterGroup);

  // Flying ceiling shards when shattered
  const shards = [];
  for (let i = 0; i < 6; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.15, 0.55), mat("#ffffff"));
    sh.visible = false;
    g.add(sh);
    shards.push(sh);
  }

  // Yellow ring chandelier on right
  const chand = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), mat("#ffd54f"));
  rod.position.y = 0.7;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.14, 10, 24),
    new THREE.MeshStandardMaterial({ color: "#ffd82b", emissive: "#ffd54f", emissiveIntensity: 0.45 })
  );
  ring.rotation.x = Math.PI / 2;
  chand.add(rod, ring);
  chand.position.set(3.2, h - 1.4, -2.5);
  g.add(chand);

  return {
    root: g,
    setHatchBurst(burstElapsed) {
      if (burstElapsed <= 0) {
        hatchTile.visible = true;
        shards.forEach((s) => (s.visible = false));
      } else {
        hatchTile.visible = false;
        shards.forEach((s, i) => {
          s.visible = true;
          const a = (i / shards.length) * Math.PI * 2;
          s.position.set(
            Math.cos(a) * (0.6 + burstElapsed * 2.5),
            h + burstElapsed * 4.5 - 3.5 * burstElapsed * burstElapsed,
            -3 + Math.sin(a) * (0.6 + burstElapsed * 2.5)
          );
          s.rotation.set(burstElapsed * 6 + i, burstElapsed * 4, i);
        });
      }
    },
  };
}

export function createSets() {
  const skySet = buildSkySet();
  const townSet = buildTownSet();
  const classroomSet = buildClassroomSet();
  const factoryExteriorSet = buildFactoryExteriorSet();
  const factoryInteriorSet = buildFactoryInteriorSet();
  const mansionExteriorSet = buildMansionExteriorSet();
  const helipadSet = buildHelipadSet();
  const islandSet = buildIslandSet();
  const mansionInteriorSet = buildMansionInteriorSet();

  const toggleable = {
    town: townSet.root,
    classroom: classroomSet.root,
    factoryExterior: factoryExteriorSet.root,
    factoryInterior: factoryInteriorSet.root,
    mansionExterior: mansionExteriorSet.root,
    helipad: helipadSet.root,
    island: islandSet.root,
    mansionInterior: mansionInteriorSet.root,
  };

  return {
    skySet,
    townSet,
    classroomSet,
    factoryExteriorSet,
    factoryInteriorSet,
    mansionExteriorSet,
    helipadSet,
    islandSet,
    mansionInteriorSet,
    activate(name) {
      for (const [k, grp] of Object.entries(toggleable)) {
        grp.visible = k === name;
      }
    },
  };
}
