import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import GUI from 'lil-gui';


const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

renderer.setClearColor(0xFEFEFE);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const orbit = new OrbitControls(camera, renderer.domElement);
camera.position.set(6, 8, 14);
orbit.update();

const loader = new RGBELoader();
loader.load('/venice_sunset_1k.hdr', function(texture) {
 texture.mapping = THREE.EquirectangularReflectionMapping;
 scene.background = texture;
 scene.environment = texture;
});

const params = {
  R: 2,
  r: 1.75,
  radialSegments: 30,
  tubularSegments: 300,
};

const material = new THREE.MeshPhysicalMaterial({
  roughness: 0,
  metalness: 0,
  transmission: 1,
  ior: 2.33,
  side: THREE.DoubleSide
});

let torus = new THREE.Mesh(
  new THREE.TorusGeometry(params.R, params.r, params.radialSegments, params.tubularSegments),
  material
);

scene.add(torus);
torus.position.x = 1.5;
torus.rotation.x = Math.PI / 2;

function rebuildTorus() {
  scene.remove(torus);
  torus.geometry.dispose();
  torus = new THREE.Mesh(
    new THREE.TorusGeometry(params.R, params.r, params.radialSegments, params.tubularSegments),
    material
  );
  scene.add(torus);
  torus.position.x = 1.5;
  torus.rotation.x = Math.PI / 2;
}

const info = document.createElement('div');
info.style.cssText = 'position:fixed;top:10px;left:10px;color:#333;font:14px monospace;background:rgba(255,255,255,0.85);padding:8px 12px;border-radius:6px;pointer-events:none;z-index:10;';
document.body.appendChild(info);

function updateInfo() {
  const R = params.R, r = params.r;
  const volume = 2 * Math.PI * Math.PI * R * r * r;
  const area = 4 * Math.PI * Math.PI * R * r;
  info.innerHTML =
    `Диаметр: ${(R * 2).toFixed(2)}<br>` +
    `Толщина: ${(r * 2).toFixed(2)}<br>` +
    `Объём: ${volume.toFixed(2)}<br>` +
    `Площадь: ${area.toFixed(2)}`;
}

const gui = new GUI({ title: 'Тор' });
gui.add(params, 'R', 0.5, 5, 0.01).name('Диаметр (R)').onChange(() => { rebuildTorus(); updateInfo(); });
gui.add(params, 'r', 0.05, 2, 0.01).name('Толщина (r)').onChange(() => { rebuildTorus(); updateInfo(); });
gui.add(params, 'radialSegments', 8, 128, 1).name('Сегменты рад').onChange(() => { rebuildTorus(); });
gui.add(params, 'tubularSegments', 16, 400, 1).name('Сегменты трубы').onChange(() => { rebuildTorus(); });

updateInfo();



function animate() {
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
