import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';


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
loader.load(import.meta.env.BASE_URL + 'venice_sunset_1k.hdr', function(texture) {
 texture.mapping = THREE.EquirectangularReflectionMapping;
 scene.background = texture;
 scene.environment = texture;
});

const R = 2;
const torusR = 1.75;
const holeR = (R - torusR) * 1.5;
const smallR = R / 3;

function createSphereWithHole(radius, holeRadius, holeCenter, segments = 200) {
  const geo = new THREE.SphereGeometry(radius, segments, segments);
  const pos = geo.attributes.position;
  const idx = geo.index;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
  const newPos = [];
  const newIdx = [];
  const vmap = new Map();
  for (let i = 0; i < idx.count; i += 3) {
    const ia = idx.getX(i), ib = idx.getX(i + 1), ic = idx.getX(i + 2);
    va.set(pos.getX(ia), pos.getY(ia), pos.getZ(ia));
    vb.set(pos.getX(ib), pos.getY(ib), pos.getZ(ib));
    vc.set(pos.getX(ic), pos.getY(ic), pos.getZ(ic));
    if (va.distanceTo(holeCenter) < holeRadius || vb.distanceTo(holeCenter) < holeRadius || vc.distanceTo(holeCenter) < holeRadius) continue;
    for (const vi of [ia, ib, ic]) {
      if (!vmap.has(vi)) {
        vmap.set(vi, newPos.length / 3);
        newPos.push(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
      }
      newIdx.push(vmap.get(vi));
    }
  }
  const result = new THREE.BufferGeometry();
  result.setAttribute('position', new THREE.Float32BufferAttribute(newPos, 3));
  result.setIndex(newIdx);
  result.computeVertexNormals();
  return result;
}

const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(R, 200, 200),
  new THREE.MeshPhysicalMaterial({
    roughness: 0,
    metalness: 0,
    transmission: 1,
    ior: 2.33,
    side: THREE.DoubleSide
  })
);

scene.add(sphere);
sphere.position.x = 1.5;
sphere.rotation.x = Math.PI / 2;

const curve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, R, 0),
  new THREE.Vector3(0, R * 0.8, 0),
  new THREE.Vector3(-R / 2, 0, 0),
  new THREE.Vector3(0, -R * 0.8, 0),
  new THREE.Vector3(0, -R, 0),
]);
const tube = new THREE.Mesh(
  new THREE.TubeGeometry(curve, 64, holeR, 16, false),
  sphere.material
);
sphere.add(tube);

const curveR = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, R, 0),
  new THREE.Vector3(0, R * 0.8, 0),
  new THREE.Vector3(R / 2, 0, 0),
  new THREE.Vector3(0, -R * 0.8, 0),
  new THREE.Vector3(0, -R, 0),
]);
const tubeR = new THREE.Mesh(
  new THREE.TubeGeometry(curveR, 64, holeR, 16, false),
  sphere.material
);
sphere.add(tubeR);

const ballMat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.1 });

const blueBall = new THREE.Mesh(
  new THREE.SphereGeometry(holeR / 1.5, 32, 32),
  ballMat(0x2255ff)
);
blueBall.position.set(-R / 2, 0, 0);
sphere.add(blueBall);

const redBall = new THREE.Mesh(
  new THREE.SphereGeometry(holeR / 1.5, 32, 32),
  ballMat(0xff2222)
);
redBall.position.set(R / 2, 0, 0);
sphere.add(redBall);

const greenBall = new THREE.Mesh(
  new THREE.SphereGeometry(R * 0.03, 32, 32),
  ballMat(0x006633)
);
sphere.add(greenBall);

const smallSphereTop = new THREE.Mesh(
  createSphereWithHole(smallR, holeR, new THREE.Vector3(0, -smallR * 0.5, 0)),
  sphere.material
);
smallSphereTop.position.set(0, R + smallR * 0.5, 0);
sphere.add(smallSphereTop);

const smallSphereBottom = new THREE.Mesh(
  createSphereWithHole(smallR, holeR, new THREE.Vector3(0, smallR * 0.5, 0)),
  sphere.material
);
smallSphereBottom.position.set(0, -(R + smallR * 0.5), 0);
sphere.add(smallSphereBottom);



let prevTime = performance.now();

function animate() {
    const now = performance.now();
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
