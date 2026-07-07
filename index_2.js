import * as THREE from "three"
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    100
)
camera.position.z = 5
const render = new THREE.WebGLRenderer()
render.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(render.domElement)
const geo_kub = new THREE.BoxGeometry()
const material = new THREE.MeshBasicMaterial({color: 'blue'})
const kub = new THREE.Mesh(geo_kub, material)
scene.add(kub)

let speed = 0.01
let lastTick = Date.now()
let paused = false
let pauseStart = 0

function animate() {
   requestAnimationFrame(animate)

   const now = Date.now()

   if (paused) {
      if (now - pauseStart >= 120000) paused = false
      else { render.render(scene, camera); return }
   }

   if (now - lastTick >= 1000) {
      speed += 0.1
      if (speed > 10) {
         speed = 0.01
         paused = true
         pauseStart = now
      }
      lastTick = now
   }

   kub.rotation.x += speed
   kub.rotation.y += speed
   render.render(scene, camera)
}
animate();
