import * as THREE from "three";
import { NO_IMPACT_TIME } from "./captions_data.js";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function applyTimelineAtTime(t, { scene, camera, dirLight, sets, cast, props }) {
  const allCast = Object.values(cast);
  for (const c of allCast) {
    c.root.visible = false;
    c.root.scale.setScalar(1);
    c.resetPose();
    c.setNeckLength(0.14);
  }
  props.key.visible = false;
  props.notebook.visible = false;
  props.fries.visible = false;
  props.finaleBird.root.visible = false;
  props.grandmaBirds.forEach((b) => (b.root.visible = false));
  props.blueBird.root.visible = false;
  sets.townSet.crowdGroup.visible = false;
  sets.factoryInteriorSet.cashGroup.visible = false;
  sets.factoryInteriorSet.setShrinkerActive(t, 0);
  sets.mansionInteriorSet.setHatchBurst(0);

  let setName = "town";
  let camPos = new THREE.Vector3(0, 2, 8);
  let camTarget = new THREE.Vector3(0, 1.5, 0);
  let fov = 46;
  let shakeAmp = 0;
  let shakeElapsed = 0;

  const show = (c, x, y, z, rotY = 0, neck = 0.14, expr = null, pose = "idle", poseSpeed = 7.5) => {
    c.root.visible = true;
    c.root.position.set(x, y, z);
    c.root.rotation.set(0, rotY, 0);
    c.setNeckLength(neck);
    if (expr) c.setExpression(expr);
    c.applyPose(pose, t, { speed: poseSpeed });
  };

  if (t < 1.0) {
    // Shot 01: High-Angle Town Establishing
    setName = "town";
    fov = 50;
    const u = clamp01(t / 1.0);
    camPos.set(lerp(14, 12, u), lerp(17.5, 15.5, u), lerp(22, 18.5, u));
    camTarget.set(0, 2.8, -14);
    show(cast.green_guy, -5.5, 0.14, 2, 0.3, 1.3, "unimpressed_clench");
    show(cast.star_guy, 5.5, 0.14, -4, -0.4, 4.2, "unimpressed_clench");
    show(cast.purple_girl, -5.5, 0.14, -14, 0.2, 6.8, "neutral");
    show(cast.orange_guy, 5.5, 0.14, -18, -0.25, 3.5, "neutral");
    show(cast.hero, -1.5, 0.14, 4, 0.2, 0.14, "happy", "walk");
  } else if (t < 2.62) {
    // Shot 02: Signboard Rule Reveal (Push-In, proper text aspect)
    setName = "town";
    fov = 46;
    const u = easeOutCubic((t - 1.0) / 1.62);
    const dist = lerp(7.8, 6.4, u);
    const nx = -Math.sin(0.32);
    const nz = Math.cos(0.32);
    camTarget.set(7.6, 2.24, 1.5);
    camPos.set(7.6 + nx * dist, 2.35, 1.5 + nz * dist);
  } else if (t < 3.85) {
    // Shot 03: Rule Demo #1 ("Say it once")
    setName = "town";
    fov = 46;
    const neck = t < 2.90 ? 0.15 : lerp(0.15, 0.85, easeOutBack((t - 2.90) / 0.26));
    const expr = t < 2.90 ? "neutral" : t < 3.35 ? "shocked_o" : "unimpressed_clench";
    show(cast.green_guy, -5.4, 0.14, -4.0, 0.22, neck, expr);
    camPos.set(-4.75, 1.85, -0.3);
    camTarget.set(-5.4, 1.85, -4.0);
  } else if (t < 5.75) {
    // Shot 04: Rule Demo #2 ("Say it a lot" -> shoots skyward, then HOLDS ~1.0s pause!)
    setName = "town";
    fov = 48;
    const neck = t < 4.55 ? 2.4 : lerp(2.4, 14.0, easeOutCubic((t - 4.55) / 0.30));
    const expr = t < 4.55 ? "unimpressed_clench" : "shocked_o";
    show(cast.star_guy, 5.5, 0.14, 10.0, -0.42, neck, expr);
    camPos.set(2.5, 1.35, 13.5);
    camTarget.set(5.5, 2.75, 10.0);
  } else if (t < 6.85) {
    // Shot 05: Street Trio Contrast ("Everyone says no")
    setName = "town";
    fov = 48;
    show(cast.purple_girl, -1.35, 0.14, 4.0, 0.12, 10.0, "neutral");
    show(cast.hero, 0, 0.14, 4.0, 0, 0.14, "smug", "crossed_arms");
    show(cast.green_guy, 1.35, 0.14, 4.0, -0.24, 1.3, "unimpressed_clench");
    camPos.set(0, 1.65, 9.0);
    camTarget.set(0, 1.65, 4.0);
  } else if (t < 7.80) {
    // Shot 06: Hero Intro Close-Up ("Except me!") - comfortable framing, smug -> happy
    setName = "town";
    fov = 40;
    const expr = t < 7.30 ? "smug" : "happy";
    show(cast.hero, 0, 0.14, 4.0, 0.06, 0.14, expr, "idle");
    cast.hero.headPivot.rotation.z = 0.05;
    const u = easeOutCubic((t - 6.85) / 0.25);
    camPos.set(0, 1.85, lerp(7.9, 7.4, u));
    camTarget.set(0, 1.80, 4.0);
  } else if (t < 9.45) {
    // Shot 07: Teacher in Classroom - bring Teacher completely into frame!
    setName = "classroom";
    fov = 52;
    if (t < 8.95) {
      show(cast.teacher, 1.95, 0, -2.0, -0.35, 5.2, "stern_glare", "idle");
    } else {
      const walkU = (t - 8.95) / 0.50;
      show(cast.teacher, lerp(1.95, 3.5, walkU), 0, lerp(-2.0, 0.2, walkU), Math.PI * 0.25, 5.0, "stern_glare", "walk");
    }
    camPos.set(-0.7, 3.85, 9.2);
    camTarget.set(0.65, 3.55, -2.3);
  } else if (t < 10.75) {
    // Shot 08: Teacher Ducking Through Doorway
    setName = "classroom";
    fov = 46;
    const u = clamp01((t - 9.45) / 1.3);
    show(cast.teacher, lerp(3.8, 7.1, u), 0, 2.15, Math.PI / 2, 2.6, "stern_glare", "duck_walk", 8.5);
    camPos.set(1.2, 2.05, 5.4);
    camTarget.set(5.4, 1.75, 2.15);
  } else if (t < 12.55) {
    // Shot 09: Grandma Wide Sky-High Neck + 4 Circling Birds
    setName = "town";
    fov = 52;
    show(cast.grandma, -5.5, 0.14, 12.0, 0.35, 8.5, "shocked_cute");
    const headY = 0.14 + 1.68 + 8.5 + 0.25;
    props.grandmaBirds.forEach((b, idx) => {
      b.root.visible = true;
      const a = t * 2.6 + (idx * Math.PI) / 2;
      b.root.position.set(
        -5.5 + Math.cos(a) * 1.45,
        headY + 0.35 + Math.sin(t * 4 + idx) * 0.2,
        12.0 + Math.sin(a) * 1.45
      );
      b.root.rotation.y = -a;
      b.leftWing.rotation.z = Math.sin(t * 18 + idx) * 0.55;
      b.rightWing.rotation.z = -Math.sin(t * 18 + idx) * 0.55;
    });
    camPos.set(-0.2, 1.9, 21.0);
    camTarget.set(-5.5, 5.9, 12.0);
  } else if (t < 13.80) {
    // Shot 10: Grandma & Blue Bird Close-Up
    setName = "town";
    fov = 40;
    const expr = t < 13.25 ? "shocked_cute" : "happy";
    show(cast.grandma, -5.5, 0.14, 12.0, 0.15, 8.5, expr);
    const headY = 0.14 + 1.68 + 8.5 + 0.25;
    props.blueBird.root.visible = true;
    props.blueBird.root.scale.setScalar(0.54);
    props.blueBird.root.position.set(-4.95, headY - 0.14 + Math.sin(t * 10) * 0.04, 12.42);
    props.blueBird.root.rotation.y = -1.45;
    props.blueBird.leftWing.rotation.z = Math.sin(t * 20) * 0.5;
    props.blueBird.rightWing.rotation.z = -Math.sin(t * 20) * 0.5;
    camPos.set(-4.3, headY + 0.08, 15.2);
    camTarget.set(-5.2, headY - 0.02, 12.0);
  } else if (t < 15.55) {
    // Shot 11: Mom's Sky-High Neck
    setName = "town";
    fov = 50;
    show(cast.mom, 0, 0.14, 0, 0, 26.0, "happy_calm");
    camPos.set(0, 1.5, 7.6);
    camTarget.set(0, 18.0, 0);
  } else if (t < 17.35) {
    // Shot 12: Mom Overlooking Mountain Horizon
    setName = "town";
    fov = 42;
    show(cast.mom, 0, 0.14, 0, 0.12, 26.0, "happy_calm");
    const headY = 0.14 + 1.68 + 26.0 + 0.25;
    camPos.set(0.25, headY + 0.12, 3.25);
    camTarget.set(-0.1, headY - 0.12, -6.0);
  } else if (t < 19.50) {
    // Shot 13: Mayor in the Clouds
    setName = "town";
    fov = 50;
    show(cast.mayor, 0, 0.14, -10, 0, 42.0, "stern_clench");
    const u = clamp01((t - 17.35) / 2.15);
    camPos.set(0, 2.0, 4.5);
    camTarget.set(0, lerp(16.0, 26.0, u), -10);
  } else if (t < 20.55) {
    // Shot 14: Mayor Head in the Clouds Close-Up (pulled back comfortably)
    setName = "town";
    fov = 40;
    show(cast.mayor, 0, 0.14, -10, 0.15, 42.0, "stern_clench");
    const headY = 0.14 + 1.68 + 42.0 + 0.25;
    camPos.set(0.35, headY + 0.12, -6.55);
    camTarget.set(0, headY + 0.05, -10);
  } else if (t < 21.25) {
    // Shot 15a: Protagonist Backstory CU ("Me?")
    setName = "town";
    fov = 40;
    show(cast.hero, 0, 0.14, 4.0, 0, 0.14, "smug", "crossed_arms");
    camPos.set(0.15, 1.82, 7.1);
    camTarget.set(0, 1.75, 4.0);
  } else if (t < 23.10) {
    // Shot 15b: Hero Celebratory Arms Up ("Thirteen years, not one no!")
    setName = "town";
    fov = 46;
    const hop = Math.abs(Math.sin(t * 9.0)) * 0.12;
    show(cast.hero, 0, 0.14 + hop, 4.0, 0, 0.14, "happy", "arms_up");
    camPos.set(0.25, 1.35, 7.8);
    camTarget.set(0, 1.75, 4.0);
  } else if (t < 26.20) {
    // Shot 16: Favor Montage ("Can I copy your homework? Yes! Can I have your fries? Yes!")
    setName = "town";
    fov = 52;
    const heroYes = (t >= 24.15 && t < 24.72) || t >= 25.64;
    show(cast.hero, 0, 0.14, -10, 0, 0.14, heroYes ? "happy" : "grin_wide", heroYes ? "wave" : "idle");
    show(cast.orange_guy, -1.3, 0.14, -9.6, 0.72, 0.65, t < 24.15 ? "curious_wide" : "happy", "offer_right");
    show(cast.green_guy, 1.3, 0.14, -9.6, -0.72, 0.85, t >= 24.72 && t < 25.64 ? "curious_wide" : "unimpressed_clench", "offer_right");
    if (t < 24.72) {
      props.notebook.visible = true;
      cast.orange_guy.rightHandAnchor.add(props.notebook);
    } else {
      props.fries.visible = true;
      cast.green_guy.rightHandAnchor.add(props.fries);
    }
    camPos.set(0, 1.9, -3.4);
    camTarget.set(0, 1.78, -9.8);
  } else if (t < 28.70) {
    // Shot 17a: Mayor asks Hero ("Can you clean the old factory?" -> "the mayor said")
    setName = "town";
    fov = 40;
    const expr = t < 27.72 ? "curious_wide" : "stern_clench";
    show(cast.mayor, 0, 0.14, -10, -0.1, 42.0, expr);
    const headY = 0.14 + 1.68 + 42.0 + 0.25;
    camPos.set(0.3, headY + 0.1, -6.55);
    camTarget.set(0, headY, -10);
  } else if (t < 29.60) {
    // Shot 17b: Extreme low-angle looking up Mayor's neck -> "Yes!"
    setName = "town";
    fov = 48;
    show(cast.mayor, 0, 0.14, -10, 0, 42.0, "curious_wide");
    camPos.set(0, 1.5, -2.5);
    camTarget.set(0, 18.0, -10);
  } else if (t < 30.70) {
    // Shot 17c: Hero replies "I said." (euphoric happy!)
    setName = "town";
    fov = 38;
    show(cast.hero, 0, 0.14, 4.0, 0, 0.14, "euphoric_happy", "idle");
    camPos.set(-0.2, 1.82, 6.8);
    camTarget.set(0, 1.78, 4.0);
  } else if (t < 31.95) {
    // Shot 18a: Hero walks up to Old Factory with giant gold key
    setName = "factoryExterior";
    fov = 46;
    const u = clamp01((t - 30.70) / 1.25);
    show(cast.hero, 0, 0, lerp(5.0, 1.4, u), Math.PI, 0.14, "happy", "walk");
    props.key.visible = true;
    cast.hero.rightHandAnchor.add(props.key);
    props.key.rotation.set(0, Math.PI / 2, 0);
    camPos.set(2.0, 2.35, 8.2);
    camTarget.set(0, 2.2, 0);
  } else if (t < 33.40) {
    // Shot 18b: Key into Gold Padlock Insert
    setName = "factoryExterior";
    fov = 42;
    show(cast.hero, 0.59, 0, 1.35, Math.PI, 0.14, "smug", "offer_right");
    props.key.visible = true;
    cast.hero.rightHandAnchor.add(props.key);
    const twist = t >= 32.25 ? Math.sin(clamp01((t - 32.25) / 0.38) * Math.PI) * 0.65 : 0;
    props.key.rotation.set(twist, Math.PI / 2, 0);
    sets.factoryExteriorSet.padlockGroup.rotation.z = t >= 32.45 ? 0.35 : 0;
    camPos.set(-1.15, 1.82, 2.35);
    camTarget.set(0.0, 1.65, 0.12);
  } else if (t < 35.60) {
    // Shot 19: Discovering the Neck Shrinker (gasp_o -> happy!)
    setName = "factoryInterior";
    fov = 48;
    const expr = t < 34.65 ? "gasp_o" : "happy";
    show(cast.hero, -1.9, 0, 0.2, Math.PI * 0.72, 0.14, expr, "idle");
    const u = easeOutCubic((t - 33.40) / 2.20);
    camPos.set(lerp(1.6, 1.0, u), lerp(2.2, 2.35, u), lerp(7.2, 5.4, u));
    camTarget.set(-0.2, 2.55, -2.5);
  } else if (t < 37.25) {
    // Shot 20a: Star Guy shrinks inside glowing Neck Shrinker!
    setName = "factoryInterior";
    fov = 46;
    const shrinkU = t < 36.05 ? 0 : easeInOutCubic((t - 36.05) / 0.40);
    const beamPower = t >= 35.85 && t <= 36.65 ? 1.0 : 0.0;
    sets.factoryInteriorSet.setShrinkerActive(t, beamPower);
    const neck = lerp(6.2, 0.14, shrinkU);
    const expr = t < 36.05 ? "unimpressed_clench" : t < 36.65 ? "shocked_o" : "happy";
    show(cast.star_guy, 0, 0, -2.5, 0, neck, expr, "idle");
    camPos.set(0.25, 2.25, 4.65);
    camTarget.set(0, 2.35, -2.5);
  } else if (t < 38.75) {
    // Shot 20b: Pricing Sign NECK SHRINK / $1000
    setName = "factoryInterior";
    fov = 46;
    const u = easeOutCubic((t - 37.25) / 1.5);
    camPos.set(4.3, lerp(2.85, 2.75, u), lerp(-0.6, -1.7, u));
    camTarget.set(4.3, lerp(2.8, 2.75, u), -8.7);
  } else if (t < 40.90) {
    // Shot 21a: Thousands lined up around the block
    setName = "town";
    sets.townSet.crowdGroup.visible = true;
    sets.townSet.animateCrowd(t);
    fov = 48;
    const u = clamp01((t - 38.75) / 2.15);
    camPos.set(0, 2.1, lerp(24.0, 12.0, u));
    camTarget.set(0, 2.6, -24.0);
  } else if (t < 41.95) {
    // Shot 21b: Extreme low-angle up at Mayor + crowd necks
    setName = "town";
    sets.townSet.crowdGroup.visible = true;
    sets.townSet.animateCrowd(t);
    fov = 48;
    show(cast.mayor, 0, 0.14, -10, 0, 18.0, "stern_clench");
    camPos.set(0, 1.6, -7.2);
    camTarget.set(0, 16.0, -10);
  } else if (t < 43.60) {
    // Shot 21c: High-angle Bird's-Eye Establishing of Crowd Line
    setName = "town";
    sets.townSet.crowdGroup.visible = true;
    sets.townSet.animateCrowd(t);
    fov = 50;
    const u = clamp01((t - 41.95) / 1.65);
    camPos.set(lerp(15, 12, u), lerp(25, 22, u), lerp(22, 18, u));
    camTarget.set(0, 2.0, -14);
  } else if (t < 44.85) {
    // Shot 22a: Millionaire Cash Mountain (euphoric happy!)
    setName = "factoryInterior";
    sets.factoryInteriorSet.cashGroup.visible = true;
    sets.factoryInteriorSet.animateBills(t);
    fov = 46;
    const hop = Math.abs(Math.sin(t * 8.5)) * 0.14;
    show(cast.hero, -4.2, 1.3 + hop, -2.0, 0.25, 0.14, "euphoric_happy", "arms_up");
    camPos.set(-2.5, 2.35, 3.4);
    camTarget.set(-4.2, 2.65, -2.0);
  } else if (t < 46.25) {
    // Shot 22b: Hero Excited Rich Close-Up (happy -> shocked_rich)
    setName = "factoryInterior";
    sets.factoryInteriorSet.cashGroup.visible = true;
    sets.factoryInteriorSet.animateBills(t);
    fov = 40;
    const expr = t < 45.20 ? "euphoric_happy" : "shocked_rich";
    show(cast.hero, -4.2, 1.3, -2.0, 0.1, 0.14, expr, "arms_up");
    const vib = Math.sin(t * 45) * 0.012;
    camPos.set(-3.75 + vib, 3.05, 1.0);
    camTarget.set(-4.2, 3.0, -2.0);
  } else if (t < 47.88) {
    // Shot 23a: Mansion + 6 Sports Cars
    setName = "mansionExterior";
    fov = 52;
    const u = clamp01((t - 46.25) / 1.63);
    show(cast.hero, 0, 0.1, 1.2, 0, 0.14, "euphoric_happy", "wave");
    camPos.set(lerp(-1.5, 1.5, u), 5.0, lerp(25.0, 23.0, u));
    camTarget.set(0, 3.2, -2.0);
  } else if (t < 48.95) {
    // Shot 23b: Helipad + Spinning Bubble Helicopter
    setName = "helipad";
    sets.helipadSet.animate(t);
    fov = 48;
    const u = clamp01((t - 47.88) / 1.07);
    camPos.set(lerp(8.2, 7.2, u), 4.2, lerp(9.2, 8.2, u));
    camTarget.set(-0.6, 1.85, -1.0);
  } else if (t < 50.65) {
    // Shot 23c: Private Island
    setName = "island";
    fov = 52;
    const u = clamp01((t - 48.95) / 1.70);
    show(cast.hero, 0, 0.6, 14.5, 0, 0.14, "euphoric_happy", "wave");
    camPos.set(lerp(-1.2, 0.8, u), lerp(19.0, 17.5, u), lerp(28.5, 26.5, u));
    camTarget.set(0, 1.2, 3.0);
  } else if (t < 52.65) {
    // Shot 24a: OTS from behind Hero as Bully struts in
    setName = "mansionInterior";
    fov = 48;
    const u = clamp01((t - 50.65) / 2.0);
    show(cast.hero, 1.35, 0, 1.2, 0.25, 0.14, "gasp_o", "idle");
    show(cast.bully, -0.35, 0, lerp(8.2, 4.5, u), Math.PI, 0.14, "scowl_clench", "walk", 6.5);
    camPos.set(0.35, 2.0, -0.35);
    camTarget.set(-0.2, 1.62, 4.6);
  } else if (t < 54.25) {
    // Shot 24b: Bully Threat Tight CU
    setName = "mansionInterior";
    fov = 40;
    show(cast.bully, 0, 0, 4.5, Math.PI, 0.14, "scowl_clench", "bully_threat");
    camPos.set(-0.35, 1.72, 1.75);
    camTarget.set(0, 1.68, 4.5);
  } else if (t < 56.45) {
    // Shot 25a: OTS from behind Bully looking at Hero ("Can I have all your money? ... he said.")
    setName = "mansionInterior";
    fov = 46;
    show(cast.bully, 1.15, 0, 3.5, Math.PI + 0.25, 0.14, "scowl_clench", "offer_right");
    show(cast.hero, -0.55, 0, -2.5, 0.15, 0.14, t < 55.65 ? "gasp_o" : "angry_defiant", "idle");
    camPos.set(2.05, 2.05, 5.15);
    camTarget.set(-0.45, 1.62, -2.5);
  } else if (t < 58.65) {
    // Shot 25b: Suspense push-in before climax!
    setName = "mansionInterior";
    fov = 40;
    const u = easeOutCubic((t - 56.45) / 2.20);
    if (t < 57.65) {
      show(cast.bully, 0.85, 0, 3.5, Math.PI + 0.12, 0.14, "scowl_clench", "bully_threat");
      camPos.set(0.25, 1.72, lerp(0.85, 1.35, clamp01((t - 56.45) / 1.2)));
      camTarget.set(0.85, 1.68, 3.5);
    } else {
      show(cast.hero, 0, 0, -2.5, 0, 0.14, "angry_defiant", "idle");
      camPos.set(0.15, 1.82, lerp(0.85, 0.25, u));
      camTarget.set(0, 1.78, -2.5);
    }
  } else if (t < 59.65) {
    // Shot 25c: Climax! First "NO!" launches neck straight through ceiling!
    setName = "mansionInterior";
    fov = 50;
    const hitT = NO_IMPACT_TIME;
    const after = t - hitT;
    const neck = after < 0 ? 0.14 : lerp(0.14, 15.0, easeOutCubic(after / 0.11));
    show(cast.hero, 0, 0, -3.0, 0, neck, after < 0 ? "angry_defiant" : "shocked_rich", "idle");
    show(cast.bully, -1.35, 0, -1.2, Math.PI * 0.85, 0.14, after < 0 ? "smug" : "shocked_o", "idle");
    if (after > 0) {
      sets.mansionInteriorSet.setHatchBurst(after);
      shakeAmp = 0.22;
      shakeElapsed = after;
    }
    camPos.set(-1.95, 1.45, 3.20);
    camTarget.set(0.20, 3.45, -3.0);
  } else {
    // Shot 26: Sky Finale Button ("I've never been happier!") - euphoric happy face!
    setName = "none";
    fov = 42;
    show(cast.hero, 0, 0, 0, 0.08, 42.0, "euphoric_happy", "idle");
    const headY = 1.68 + 42.0 + 0.25;
    cast.hero.headPivot.rotation.z = Math.sin(t * 5) * 0.04;
    props.finaleBird.root.visible = true;
    props.finaleBird.root.scale.setScalar(0.86);
    props.finaleBird.root.position.set(-0.62, headY - 0.04 + Math.sin(t * 7) * 0.08, 0.26);
    props.finaleBird.root.rotation.y = 0.55;
    props.finaleBird.leftWing.rotation.z = Math.sin(t * 22) * 0.55;
    props.finaleBird.rightWing.rotation.z = -Math.sin(t * 22) * 0.55;
    camPos.set(0.05, headY + 0.06, 3.35);
    camTarget.set(-0.18, headY, 0);
  }

  sets.activate(setName);

  // Impact camera shake (0.25s damped sinusoidal)
  if (shakeAmp > 0 && shakeElapsed >= 0 && shakeElapsed < 0.28) {
    const decay = Math.exp(-shakeElapsed * 12.0);
    camPos.x += Math.sin(shakeElapsed * 95) * shakeAmp * decay;
    camPos.y += Math.cos(shakeElapsed * 110) * shakeAmp * decay;
  }

  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.position.copy(camPos);
  camera.lookAt(camTarget);

  // Keep directional shadow frustum tight around camTarget for razor-sharp shadows
  dirLight.position.set(camTarget.x + 14, Math.max(26, camTarget.y + 22), camTarget.z + 12);
  dirLight.target.position.set(camTarget.x, Math.max(0, camTarget.y - 2), camTarget.z);
  dirLight.target.updateMatrixWorld();
}
