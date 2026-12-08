import * as THREE from "three";
import { createBlockyBird, createFriesProp, createKeyProp, createNotebookProp, createCast } from "./cast.js";
import { createSets } from "./sets.js";
import { applyTimelineAtTime } from "./timeline.js";
import { drawCaptionHUD } from "./captions.js";

const DURATION = 57.5;
const WIDTH = 1080;
const HEIGHT = 1920;

const webglCanvas = document.getElementById("gl");
const compCanvas = document.getElementById("comp");
const compCtx = compCanvas.getContext("2d");

const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 400);

// Toy-Daylight Lighting Rig
const hemi = new THREE.HemisphereLight(0x9ee0ff, 0x5c8a3c, 1.25);
scene.add(hemi);

const dirLight = new THREE.DirectionalLight(0xfff7e8, 2.25);
dirLight.position.set(18, 30, 14);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 90;
dirLight.shadow.camera.left = -24;
dirLight.shadow.camera.right = 24;
dirLight.shadow.camera.top = 24;
dirLight.shadow.camera.bottom = -24;
dirLight.shadow.bias = -0.0012;
dirLight.shadow.normalBias = 0.045;
scene.add(dirLight);
scene.add(dirLight.target);

// Back-rim fill light to cleanly separate characters from background
const rimLight = new THREE.DirectionalLight(0xeef8ff, 0.72);
rimLight.position.set(-12, 16, -16);
scene.add(rimLight);

scene.add(new THREE.AmbientLight(0xffffff, 0.38));

// Build Sets, Cast & Props
const sets = createSets();
scene.add(sets.skySet);
scene.add(sets.townSet.root);
scene.add(sets.classroomSet.root);
scene.add(sets.factoryExteriorSet.root);
scene.add(sets.factoryInteriorSet.root);
scene.add(sets.mansionExteriorSet.root);
scene.add(sets.helipadSet.root);
scene.add(sets.islandSet.root);
scene.add(sets.mansionInteriorSet.root);

const cast = createCast();
for (const c of Object.values(cast)) {
  scene.add(c.root);
}

const props = {
  key: createKeyProp(),
  notebook: createNotebookProp(),
  fries: createFriesProp(),
  grandmaBirds: ["#e53935", "#43a047", "#8e24aa", "#ffd82b"].map((col) => {
    const b = createBlockyBird(col, 0.9);
    scene.add(b.root);
    return b;
  }),
  blueBird: createBlockyBird("#29b6f6", 0.9),
  finaleBird: createBlockyBird("#ffd82b", 1.15),
};
scene.add(props.blueBird.root);
scene.add(props.finaleBird.root);

const timelineCtx = { scene, camera, dirLight, sets, cast, props };

export function renderAtTime(t) {
  const clamped = Math.max(0, Math.min(DURATION, t));
  applyTimelineAtTime(clamped, timelineCtx);
  renderer.render(scene, camera);

  // Composite WebGL frame + crisp 2D yellow/black-outlined captions
  compCtx.clearRect(0, 0, WIDTH, HEIGHT);
  compCtx.drawImage(webglCanvas, 0, 0, WIDTH, HEIGHT);
  drawCaptionHUD(compCtx, WIDTH, HEIGHT, clamped);
}

window.renderAtTime = renderAtTime;
window.DURATION = DURATION;

// Check URL params for headless batch render mode vs interactive browser preview
const params = new URLSearchParams(window.location.search);
const isRenderMode = params.get("render") === "1";

if (isRenderMode) {
  document.getElementById("ui").style.display = "none";
  const fps = parseInt(params.get("fps") || "30", 10);
  const tsParam = params.get("timestamps");
  if (tsParam) {
    const list = tsParam.split(",").map((s) => parseFloat(s));
    (async () => {
      for (let i = 0; i < list.length; i++) {
        renderAtTime(list[i]);
        const blob = await new Promise((res) => compCanvas.toBlob(res, "image/jpeg", 0.94));
        await fetch(`/frame?idx=${i}&t=${list[i].toFixed(2)}`, { method: "POST", body: blob });
      }
      await fetch("/done", { method: "POST", body: "ok" });
    })();
  } else {
    const startFrame = parseInt(params.get("start") || "0", 10);
    const totalFrames = Math.round(DURATION * fps);
    const endFrame = parseInt(params.get("end") || String(totalFrames), 10);

    (async () => {
      for (let f = startFrame; f < endFrame; f++) {
        renderAtTime(f / fps);
        const blob = await new Promise((res) => compCanvas.toBlob(res, "image/jpeg", 0.95));
        await fetch(`/frame?idx=${f}`, { method: "POST", body: blob });
      }
      await fetch("/done", { method: "POST", body: "ok" });
    })();
  }
} else {
  const playBtn = document.getElementById("playBtn");
  const scrub = document.getElementById("scrub");
  const timeLbl = document.getElementById("timeLbl");
  let playing = true;
  let currentT = 0;
  const timer = new THREE.Timer();
  timer.connect(document);

  playBtn.onclick = () => {
    playing = !playing;
    playBtn.textContent = playing ? "Pause" : "Play";
  };
  scrub.oninput = () => {
    currentT = (parseFloat(scrub.value) / 1000) * DURATION;
    playing = false;
    playBtn.textContent = "Play";
    renderAtTime(currentT);
  };

  function loop() {
    timer.update();
    const dt = Math.min(0.05, timer.getDelta());
    if (playing) {
      currentT = (currentT + dt) % DURATION;
      scrub.value = String(Math.round((currentT / DURATION) * 1000));
    }
    timeLbl.textContent = `${currentT.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
    renderAtTime(currentT);
  }
  renderAtTime(0);
  renderer.setAnimationLoop(loop);
}
