import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// --- HTML Elemek lekérése ---
const container = document.getElementById("canvas-container");
const rRange = document.getElementById("rRange");
const gRange = document.getElementById("gRange");
const bRange = document.getElementById("bRange");
const aRange = document.getElementById("aRange");
const colorDisplay = document.getElementById("colorDisplay");
const texScaleInput = document.getElementById("texScale");
const texOffsetInput = document.getElementById("texOffset");

// --- Three.js Alapbeállítások ---
const scene = new THREE.Scene();
scene.background = new THREE.Color("#fdf6e3");

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000,
);
camera.position.set(0, 1.2, 3);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// --- Világítás ---
scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// --- Textúra Betöltése ---
const textureLoader = new THREE.TextureLoader();
// GitHub-os teszt textúra (photo.jpg helyett, amíg az elérési út nem fix)
const discTexture = textureLoader.load("./textures/photo.jpg", () => {
  console.log("Textúra OK");
  updateSize();
});
discTexture.wrapS = THREE.RepeatWrapping;
discTexture.wrapT = THREE.RepeatWrapping;
discTexture.colorSpace = THREE.SRGBColorSpace;

// --- Kontrollerek ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI;

// --- Modell Betöltése ---
let model;
const loader = new GLTFLoader();

loader.load(
  "./models/disc.glb",
  (gltf) => {
    model = gltf.scene;

    model.traverse((node) => {
      if (node.isMesh) {
        // Alapértelmezett anyag: Átlátszó és 0 opacity (láthatatlan)
        node.material = new THREE.MeshStandardMaterial({
          map: discTexture,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          roughness: 0.4,
          metalness: 0.2,
        });
      }
    });

    scene.add(model);
    updateRGBA(); // Kezdeti állapot szinkronizálása
    updateSize();
  },
  undefined,
  (err) => console.error("Hiba:", err),
);

// --- Interaktív Funkciók ---

function updateRGBA() {
  const r = rRange.value / 255;
  const g = gRange.value / 255;
  const b = bRange.value / 255;
  const a = parseFloat(aRange.value);

  // HTML előnézet frissítése
  colorDisplay.style.backgroundColor = `rgba(${rRange.value}, ${gRange.value}, ${bRange.value}, ${a})`;

  if (model) {
    model.traverse((node) => {
      if (node.isMesh) {
        node.material.color.setRGB(r, g, b);
        node.material.opacity = a;
        node.material.needsUpdate = true;
      }
    });
  }
}

// Csúszkák eseménykezelői
[rRange, gRange, bRange, aRange].forEach((input) => {
  input.addEventListener("input", updateRGBA);
});

// Textúra transzformációk
texScaleInput.addEventListener("input", (e) => {
  const s = parseFloat(e.target.value);
  discTexture.repeat.set(s, s);
});

texOffsetInput.addEventListener("input", (e) => {
  discTexture.offset.x = parseFloat(e.target.value);
});

// Reszponzivitás
function updateSize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (w === 0 || h === 0) return;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

window.addEventListener("resize", updateSize);
setTimeout(updateSize, 200);

// --- Animáció ---
function animate() {
  requestAnimationFrame(animate);
  if (model) {
    model.rotation.y += 0.005;
  }
  controls.update();
  renderer.render(scene, camera);
}

animate();
