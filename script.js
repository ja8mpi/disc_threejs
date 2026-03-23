import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// --- Konfiguráció és Elemek ---
const container = document.getElementById("canvas-container");
const colorInput = document.getElementById("discColor");
const colorDisplay = document.getElementById("colorDisplay");
const texScaleInput = document.getElementById("texScale");
const texOffsetInput = document.getElementById("texOffset");

// --- Színtér Alapok ---
const scene = new THREE.Scene();
scene.background = new THREE.Color("#fdf6e3");

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000,
);
camera.position.set(0, 1.5, 3.5); // Kicsit távolabb és fentről, hogy jobban látszódjon a 3D

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
// Fontos a helyes színekhez (sRGB)
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// --- Világítás ---
scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// --- Textúra Betöltése ---
const textureLoader = new THREE.TextureLoader();
// Megbízható GitHub-os teszt kép
const discTexture = textureLoader.load(
  "./textures/photo.jpg",
  () => {
    console.log("Textúra sikeresen betöltve!");
  },
  undefined,
  (err) => {
    console.error("Textúra hiba történt.");
  },
);

// Ismétlődés beállítása
discTexture.wrapS = THREE.RepeatWrapping;
discTexture.wrapT = THREE.RepeatWrapping;
discTexture.colorSpace = THREE.SRGBColorSpace; // Hogy ne legyen sötét

// --- Kontrollerek ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
// Engedélyezzük, hogy teljesen átfordulhasson a kamera a korong alatt is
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
        // Új, kétoldalas anyag létrehozása
        node.material = new THREE.MeshStandardMaterial({
          map: discTexture,
          color: new THREE.Color(colorInput.value),
          side: THREE.DoubleSide, // Emiatt látszik a hátulja is!
          roughness: 0.4,
          metalness: 0.2,
        });
        node.material.needsUpdate = true;
      }
    });

    // Ha a korong éle néz felénk, itt állíthatjuk fel:
    // model.rotation.x = Math.PI / 2;

    scene.add(model);
    updateSize();
  },
  undefined,
  (err) => console.error("Modell hiba:", err),
);

// --- Funkciók és Események ---

function updateModelColor(hex) {
  if (!model) return;
  model.traverse((n) => {
    if (n.isMesh) n.material.color.set(hex);
  });
}

colorInput.addEventListener("input", (e) => {
  const val = e.target.value;
  updateModelColor(val);
  colorDisplay.style.backgroundColor = val;
});

texScaleInput.addEventListener("input", (e) => {
  const s = parseFloat(e.target.value);
  discTexture.repeat.set(s, s);
});

texOffsetInput.addEventListener("input", (e) => {
  discTexture.offset.x = parseFloat(e.target.value);
});

function updateSize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (w === 0 || h === 0) return;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

window.addEventListener("resize", updateSize);
// Biztonsági frissítés az induláskor
setTimeout(updateSize, 200);

// --- Animáció ---
function animate() {
  requestAnimationFrame(animate);

  if (model) {
    // Lassú forgatás az Y tengely körül
    model.rotation.y += 0.005;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
