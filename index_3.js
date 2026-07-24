import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import GUI from "lil-gui"

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x111122)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1
document.body.appendChild(renderer.domElement)

const pmremGenerator = new THREE.PMREMGenerator(renderer)
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture
pmremGenerator.dispose()

const ambientLight = new THREE.AmbientLight(0x404060)
scene.add(ambientLight)

const light1 = new THREE.DirectionalLight(0xffffff, 1)
light1.position.set(2, 3, 4)
scene.add(light1)

const light2 = new THREE.DirectionalLight(0x4488ff, 0.5)
light2.position.set(-3, -1, 2)
scene.add(light2)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

const R = 2
const smallR = 0.1 * R
const d = R / 2

const outerMat = new THREE.MeshPhysicalMaterial({
  transparent: true,
  opacity: 0.3,
  roughness: 0,
  metalness: 0.8,
  ior: 1.5,
  envMapIntensity: 1.5,
  color: 0xccccdd,
  side: THREE.DoubleSide,
  depthWrite: false,
  specularIntensity: 0.05,
})
const outerSphere = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), outerMat)
scene.add(outerSphere)

const sphereA = new THREE.Mesh(
  new THREE.SphereGeometry(smallR, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0x2255ff, roughness: 0.3, metalness: 0.1 })
)
sphereA.position.x = d
scene.add(sphereA)

const sphereB = new THREE.Mesh(
  new THREE.SphereGeometry(smallR, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0xff2222, roughness: 0.3, metalness: 0.1 })
)
sphereB.position.x = -d
scene.add(sphereB)

const dot = new THREE.Mesh(
  new THREE.SphereGeometry(0.06, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0x006633, emissive: 0x006633, emissiveIntensity: 1.5 })
)
scene.add(dot)

const gui = new GUI({ title: "Settings" })

const materialFolder = gui.addFolder("Material")
materialFolder.add(outerMat, "opacity", 0, 1, 0.01).name("Opacity")
materialFolder.add(outerMat, "metalness", 0, 1, 0.01).name("Metalness")
materialFolder.add(outerMat, "roughness", 0, 1, 0.01).name("Roughness")
materialFolder.add(outerMat, "ior", 1, 2.5, 0.01).name("IOR")
materialFolder.add(outerMat, "specularIntensity", 0, 1, 0.01).name("Specular")
materialFolder.addColor({ color: "#ccccdd" }, "color").name("Color").onChange(v => outerMat.color.set(v))
materialFolder.open()

const envFolder = gui.addFolder("Environment")
envFolder.add(outerMat, "envMapIntensity", 0, 3, 0.01).name("EnvMap Intensity")
envFolder.open()

const lightFolder = gui.addFolder("Lighting")
const light1State = { intensity: 1 }
const light2State = { intensity: 0.5 }
lightFolder.add(light1State, "intensity", 0, 5, 0.01).name("Light 1").onChange(v => light1.intensity = v)
lightFolder.add(light2State, "intensity", 0, 5, 0.01).name("Light 2").onChange(v => light2.intensity = v)
lightFolder.open()

const bgFolder = gui.addFolder("Background")
const bgState = { color: "#111122" }
bgFolder.addColor(bgState, "color").name("Color").onChange(v => scene.background.set(v))
bgFolder.open()

function animate() {
  requestAnimationFrame(animate)
  outerSphere.rotation.y += 0.002
  sphereA.rotation.y += 0.005
  sphereB.rotation.y -= 0.005
  controls.update()
  renderer.render(scene, camera)
}
animate()
