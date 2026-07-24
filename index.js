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
loader.load('/venice_sunset_1k.hdr', function(texture) {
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

const mercuryMat = new THREE.MeshStandardMaterial({
  color: 0xc0c0c0,
  roughness: 0.05,
  metalness: 0.95,
  side: THREE.DoubleSide,
});

renderer.localClippingEnabled = true;

const liquidR = smallR * 0.97;

function makeClipPlane() {
  return new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
}

function makeLiquidMat(clipPlane) {
  return new THREE.MeshStandardMaterial({
    color: 0xb8b8b8,
    roughness: 0.03,
    metalness: 0.97,
    side: THREE.DoubleSide,
    clippingPlanes: [clipPlane],
  });
}

const clipTop = makeClipPlane();
const clipBot = makeClipPlane();
const liquidTop = new THREE.Mesh(new THREE.SphereGeometry(liquidR, 64, 64), makeLiquidMat(clipTop));
const liquidBot = new THREE.Mesh(new THREE.SphereGeometry(liquidR, 64, 64), makeLiquidMat(clipBot));
smallSphereTop.add(liquidTop);
smallSphereBottom.add(liquidBot);

function capHeightForFraction(r, frac) {
  const totalVol = (4 / 3) * Math.PI * r * r * r;
  const target = totalVol * frac;
  for (let h = 0; h < r; h += 0.0001) {
    const capVol = Math.PI * h * h * (3 * r - h) / 3;
    if (capVol >= target) return h;
  }
  return r;
}

let fillTop = 1 / 3;
let fillBot = 0;

const numP = 200;
const pR = 0.025;
const particles = [];

for (let i = 0; i < numP; i++) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(pR, 4, 4),
    mercuryMat
  );
  m.visible = false;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = smallR * 0.6 * Math.cbrt(Math.random());
  m.position.set(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
  smallSphereTop.add(m);
  particles.push({ mesh: m, vel: new THREE.Vector3(), inTube: false, t: 0 });
}

const worldGravity = new THREE.Vector3(0, -1, 0);
const tmpQ = new THREE.Quaternion();
const localG = new THREE.Vector3();
const planeNormal = new THREE.Vector3();
const holeTopLocal = new THREE.Vector3(0, -smallR * 0.5, 0);
const holeBotLocal = new THREE.Vector3(0, smallR * 0.5, 0);

function updateMercury(dt) {
  sphere.getWorldQuaternion(tmpQ);
  localG.copy(worldGravity).applyQuaternion(tmpQ.clone().invert());

  for (const p of particles) {
    if (p.inTube) {
      const tangent = curve.getTangentAt(p.t);
      const gProj = tangent.dot(localG);
      p.t += gProj * dt * 0.003;
      p.t = Math.max(0.001, Math.min(0.999, p.t));
      const pt = curve.getPointAt(p.t);
      const parent = p.mesh.parent;
      const localPt = parent === smallSphereBottom
        ? smallSphereBottom.worldToLocal(sphere.localToWorld(pt.clone()))
        : smallSphereTop.worldToLocal(sphere.localToWorld(pt.clone()));
      p.mesh.position.copy(localPt);
      if (p.t <= 0.005) {
        p.inTube = false;
        p.vel.set(0, 0, 0);
        smallSphereTop.add(p.mesh);
        p.mesh.position.copy(smallSphereTop.worldToLocal(sphere.localToWorld(curve.getPointAt(0.005))));
        fillTop += 1 / numP;
        fillBot -= 1 / numP;
      }
      if (p.t >= 0.995) {
        p.inTube = false;
        p.vel.set(0, 0, 0);
        smallSphereBottom.add(p.mesh);
        p.mesh.position.copy(smallSphereBottom.worldToLocal(sphere.localToWorld(curve.getPointAt(0.995))));
        fillBot += 1 / numP;
        fillTop -= 1 / numP;
      }
      continue;
    }

    p.vel.add(localG.clone().multiplyScalar(dt * 3));
    p.mesh.position.add(p.vel.clone().multiplyScalar(dt));
    p.vel.multiplyScalar(0.995);

    const dist = p.mesh.position.length();
    if (dist > smallR - pR) {
      const n = p.mesh.position.clone().normalize();
      p.mesh.position.copy(n.multiplyScalar(smallR - pR));
      const vn = n.clone().multiplyScalar(p.vel.dot(n));
      p.vel.sub(vn).multiplyScalar(0.6);
    }

    const isTop = p.mesh.parent === smallSphereTop;
    const holeLocal = isTop ? holeTopLocal : holeBotLocal;
    if (p.mesh.position.distanceTo(holeLocal) < holeR * 0.7) {
      p.inTube = true;
      p.t = isTop ? 0.001 : 0.999;
      p.vel.set(0, 0, 0);
    }
  }

  fillTop = Math.max(0, Math.min(1 / 3, fillTop));
  fillBot = Math.max(0, Math.min(1 / 3, fillBot));

  planeNormal.copy(worldGravity).applyQuaternion(tmpQ.clone().invert()).normalize();
  clipTop.normal.copy(planeNormal);
  clipTop.constant = liquidR - capHeightForFraction(liquidR, fillTop);
  clipBot.normal.copy(planeNormal);
  clipBot.constant = liquidR - capHeightForFraction(liquidR, fillBot);
}

let dragging = false;
let lastMouse = { x: 0, y: 0 };
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
renderer.domElement.addEventListener('pointerdown', e => {
  if (e.button === 2) { dragging = true; lastMouse = { x: e.clientX, y: e.clientY }; }
});
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastMouse.x;
  const dy = e.clientY - lastMouse.y;
  sphere.rotation.y += dx * 0.01;
  sphere.rotation.x += dy * 0.01;
  lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', e => { if (e.button === 2) dragging = false; });

let prevTime = performance.now();

function animate() {
    const now = performance.now();
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    updateMercury(dt);
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
