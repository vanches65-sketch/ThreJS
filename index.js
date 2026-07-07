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

function animate() {
   requestAnimationFrame(animate)
   kub.rotation.x += 0.01
   kub.rotation.y += 0.01
   render.render(scene, camera)
}
animate();
