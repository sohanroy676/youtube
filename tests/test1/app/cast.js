import * as THREE from "three";
import { createCharacter } from "./characterRig.js";

export function createCast() {
  const hero = createCharacter({
    id: "hero",
    skinColor: "#f5cfa8",
    shirtColor: "#1e88e5",
    shirtStyle: "hoodie",
    pantsColor: "#2d3e50",
    hairStyle: "spiky_headphones",
    hairColor: "#5c3820",
    defaultExpr: "smug",
  });

  const green_guy = createCharacter({
    id: "green_guy",
    skinColor: "#8d5524",
    shirtColor: "#263238",
    innerColor: "#5cb85c",
    shirtStyle: "blazer",
    sleeveColor: "#263238",
    pantsColor: "#212529",
    hairStyle: "curly_crown",
    hairColor: "#1a1a1a",
    defaultExpr: "unimpressed_clench",
  });

  const star_guy = createCharacter({
    id: "star_guy",
    skinColor: "#f5cfa8",
    shirtColor: "#1976d2",
    shirtStyle: "star_suit",
    collarColor: "#e53935",
    sleeveColor: "#1976d2",
    cuffColor: "#e53935",
    pantsColor: "#1565c0",
    hairStyle: "wavy_blob",
    hairColor: "#6d4c41",
    defaultExpr: "unimpressed_clench",
  });

  const purple_girl = createCharacter({
    id: "purple_girl",
    skinColor: "#f5cfa8",
    shirtColor: "#7e6bc4",
    shirtStyle: "hoodie",
    pantsColor: "#263238",
    hairStyle: "mom_sidelocks",
    hairColor: "#5d4037",
    defaultExpr: "neutral",
  });

  const orange_guy = createCharacter({
    id: "orange_guy",
    skinColor: "#f5cfa8",
    shirtColor: "#fb8c00",
    shirtStyle: "hoodie",
    pantsColor: "#2b4c7e",
    hairStyle: "spiky_blond",
    hairColor: "#fdd835",
    glasses: "rect",
    defaultExpr: "neutral",
  });

  const teacher = createCharacter({
    id: "teacher",
    skinColor: "#f5cfa8",
    shirtColor: "#7e6bc4",
    innerColor: "#ffffff",
    shirtStyle: "blazer",
    pantsColor: "#262a33",
    hairStyle: "teacher_bun",
    hairColor: "#5d4037",
    glasses: "round",
    defaultExpr: "stern_glare",
  });

  const grandma = createCharacter({
    id: "grandma",
    skinColor: "#fae0c8",
    shirtColor: "#f4a7b9",
    shirtStyle: "cardigan",
    pantsColor: "#37474f",
    hairStyle: "grandma_silver",
    hairColor: "#eceff1",
    defaultExpr: "shocked_cute",
  });

  const mom = createCharacter({
    id: "mom",
    skinColor: "#f5cfa8",
    shirtColor: "#ab47bc",
    shirtStyle: "cardigan",
    pantsColor: "#2d3e50",
    hairStyle: "mom_sidelocks",
    hairColor: "#5d4037",
    defaultExpr: "happy_calm",
  });

  const mayor = createCharacter({
    id: "mayor",
    skinColor: "#fae0c8",
    shirtColor: "#1c1f24",
    shirtStyle: "suit",
    tieColor: "#d32f2f",
    pin: true,
    pantsColor: "#1c1f24",
    hairStyle: "mayor_tophat",
    defaultExpr: "stern_clench",
  });

  const bully = createCharacter({
    id: "bully",
    skinColor: "#f5cfa8",
    shirtColor: "#e53935",
    shirtStyle: "jacket",
    pantsColor: "#212121",
    hairStyle: "curly_crown",
    hairColor: "#3e2723",
    defaultExpr: "scowl_clench",
  });

  return {
    hero,
    green_guy,
    star_guy,
    purple_girl,
    orange_guy,
    teacher,
    grandma,
    mom,
    mayor,
    bully,
  };
}

export function createBlockyBird(color = "#ffd82b", scale = 1) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const beakMat = new THREE.MeshStandardMaterial({ color: "#ff8f00", roughness: 0.45 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#111111" });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.36), bodyMat);
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), bodyMat);
  head.position.set(0, 0.16, 0.12);
  head.castShadow = true;
  g.add(head);

  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), beakMat);
  beak.position.set(0, 0.13, 0.28);
  g.add(beak);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.04), eyeMat);
    eye.position.set(s * 0.09, 0.2, 0.23);
    g.add(eye);
  }

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.22), bodyMat);
  leftWing.position.set(-0.24, 0.04, 0);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.22), bodyMat);
  rightWing.position.set(0.24, 0.04, 0);
  g.add(leftWing, rightWing);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.12), bodyMat);
  tail.position.set(0, 0.08, -0.2);
  tail.rotation.x = 0.4;
  g.add(tail);

  g.scale.setScalar(scale);
  return { root: g, leftWing, rightWing };
}

export function createKeyProp() {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#ffd54f",
    metalness: 0.72,
    roughness: 0.25,
  });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.042, 10, 18), goldMat);
  bow.castShadow = true;
  g.add(bow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 10), goldMat);
  shaft.rotation.z = -Math.PI / 2;
  shaft.position.set(0.36, 0, 0);
  shaft.castShadow = true;
  g.add(shaft);
  for (const x of [0.46, 0.55]) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), goldMat);
    tooth.position.set(x, -0.07, 0);
    g.add(tooth);
  }
  return g;
}

export function createNotebookProp() {
  const g = new THREE.Group();
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.46, 0.06),
    new THREE.MeshStandardMaterial({ color: "#1e88e5", roughness: 0.6 })
  );
  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(0.33, 0.43, 0.045),
    new THREE.MeshStandardMaterial({ color: "#fafafa", roughness: 0.8 })
  );
  pages.position.x = 0.015;
  g.add(cover, pages);
  return g;
}

export function createFriesProp() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.28, 0.12),
    new THREE.MeshStandardMaterial({ color: "#e53935", roughness: 0.5 })
  );
  g.add(box);
  const fryMat = new THREE.MeshStandardMaterial({ color: "#ffd82b", roughness: 0.55 });
  for (let i = -2; i <= 2; i++) {
    const fry = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.22 + (Math.abs(i) % 2) * 0.05, 0.036), fryMat);
    fry.position.set(i * 0.042, 0.18, (i % 2) * 0.018);
    fry.rotation.z = i * -0.07;
    g.add(fry);
  }
  return g;
}
