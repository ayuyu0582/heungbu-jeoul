// 영상용 화면: 1번 「쌀 무게 재기」 장면을 30초, 여섯 컷으로 보여 줘요. 조작은 없고 카메라만 움직여요.
// 주소 뒤에 ?film=1 을 붙이면 아래 줄과 「다시 보기」 버튼을 감춰요 (화면 녹화용). ?still=1 은 점검용으로, 저절로 돌지 않아요.
import '@fontsource/gothic-a1/korean-700.css'
import '@fontsource/gothic-a1/korean-800.css'
import '@fontsource/gothic-a1/latin-700.css'
import '@fontsource/gothic-a1/latin-800.css'
import './style.css'
import './cinema.css'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { GradeShader, part } from './look.js'
import { buildStage, makeDoe } from './stage.js'
import { makeChars } from './chars.js'
import { drawDial } from './scale.js'
import { WHO } from './data.js'

const $ = (s) => document.querySelector(s)
const params = new URLSearchParams(location.search)
const FILM = params.has('film'), STILL = params.has('still'), LOW = params.get('q') === 'low'
const box = $('#cine'), canvas = $('#gl'), sayEl = $('#say'), fadeEl = $('#fade'), barEl = $('#bar i'), againEl = $('#again'), creditEl = $('#credit')
if (FILM || STILL) box.classList.add('film')

// 눈 깜박임이 볼 때마다 같게 (어느 순간을 다시 찍어도 같은 그림이 나오게)
let seed = 7
Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const CUT = 5, LEN = 30 // 한 컷 5초, 모두 30초
const GRAMS = 1200 // 1 kg 200 g: 바늘이 눈금 글자를 가리지 않는 자리
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
const nb = (t) => t.replace(/(\d) (kg|g)/g, '$1\u00a0$2').replace(/(kg|g) (을|은|이|과|으로)/g, '$1\u00a0$2')

// ── 3D 준비 (놀이와 같은 무대·인물·색 보정을 그대로 써요) ──
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: STILL })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false // 그림자는 미리 계산해 두고 계속 써요
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x8fc7ea)
const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 200)
const stage = buildStage(scene)
const chars = makeChars()
for (const k in chars) scene.add(chars[k].group)
const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new OutputPass())
const grade = new ShaderPass(GradeShader)
composer.addPass(grade)

// 자리: 흥부는 저울 왼쪽에서 저울을 보고, 하늘·도담은 오른쪽 앞에서 지켜봐요
const SC = stage.scalePos, PAN_Y = stage.scale.panTop * stage.scale.group.scale.x
const H = [-0.74, 1.0]
const DOE_REST = new THREE.Vector3(-0.1, 0.05, 1.9)
// 흥부가 올라서는 나무 디딤판 (접시가 높아서 올라서서 부어요)
const STEP_H = 0.24
const stepBox = part(new THREE.BoxGeometry(0.66, STEP_H, 0.66), 0x9a6b43)
stepBox.position.set(H[0], STEP_H / 2, H[1])
scene.add(stepBox)
const doe = makeDoe()
doe.scale.setScalar(1.15)
doe.rotation.order = 'YXZ'
scene.add(doe)
const doeRice = doe.children[1], doeRiceY = doeRice.scale.y

// 저울 접시 위에 쌓이는 쌀
const mound = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), stage.scale.pan.material.clone())
mound.material.color.set(0xfffdf2)
mound.position.set(SC.x, PAN_Y - 0.005, SC.z)
mound.castShadow = false
scene.add(mound)
// 쏟아지는 쌀알
const N = 150
const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 6, 5), new THREE.MeshLambertMaterial({ color: 0xfffdf2, emissive: 0x554a3a }), N)
grains.frustumCulled = false; grains.castShadow = false
scene.add(grains)
const jit = Array.from({ length: N }, (_, i) => { const a = i * 2.399, r = 0.03 + 0.2 * Math.sqrt(((i * 37) % N) / N); return [Math.cos(a) * r, Math.sin(a) * r, ((i * 53) % N) / N] })

// 흥부 팔 (어깨에서 돌려요)
const inner = chars.heungbu.group.children[0]
const arms = inner.children.filter((c) => c.isGroup && c.children.length === 2 && Math.abs(Math.abs(c.position.x) - 0.25) < 1e-3)

// 눈금판을 또렷하게: 가까이 찍어도 숫자가 흐리지 않게 큰 그림으로 바꿔요
const dialCv = document.createElement('canvas')
dialCv.width = dialCv.height = 1024
const dialTex = new THREE.CanvasTexture(dialCv)
dialTex.colorSpace = THREE.SRGBColorSpace; dialTex.anisotropy = 8
stage.scale.setDial('two')
const dialFace = stage.scale.group.children.find((m) => m.isMesh && m.geometry.type === 'CircleGeometry')
dialFace.material.map = dialTex

// ── 컷마다 카메라가 가는 길: p 는 카메라 자리, t 는 보는 곳 (처음 → 끝) ──
const SHOTS = [
  { p: [[8.5, 13, 14], [2.9, 5.0, 8.6]], t: [[0, 0.3, -0.6], [0.1, 0.7, 0.9]], fov: 34, far: 1 }, // 1 마당 드론샷
  { p: [[-1.5, 2.1, 5.6], [-1.0, 1.95, 5.1]], t: [[0.3, 0.72, 1.0], [0.3, 0.76, 1.0]], fov: 30, far: 0.5 }, // 2 흥부 어깨 너머
  { p: [[1.45, 1.8, 2.75], [1.2, 1.68, 2.45]], t: [[-0.05, 1.12, 0.95], [-0.05, 1.12, 0.95]], fov: 30, far: 0.3 }, // 3 쌀이 쏟아지는 접시
  { p: [[0.62, 0.62, 3.95], [0.4, 0.55, 3.45]], t: [[0.15, 0.42, 1.19], [0.15, 0.42, 1.19]], fov: 22, far: 0.2 }, // 4 저울 바늘
  { p: [[0.95, 1.25, 4.7], [0.72, 1.18, 4.35]], t: [[-0.5, 0.64, 1.0], [-0.52, 0.66, 1.0]], fov: 28, far: 0.4 }, // 5 흥부 얼굴
  { orbit: { c: [0.2, 0.75, 1.0], r: [4.9, 4.4], y: [2.4, 1.95], th: [-1.0, 0.1] }, fov: 32, far: 0.8 }, // 6 저울을 돌아보는 마무리
]
const LINES = [
  [0.6, 4.6, null, '흥부네 박에서 쌀이 와르르 쏟아졌어요!'],
  [5.4, 9.6, 'heungbu', '어디, 쌀이 얼마나 되나 재어 볼까?'],
  [10.5, 14.6, null, '쌀을 저울 접시에 솔솔 부어요'],
  [15.4, 19.6, null, '작은 눈금 한 칸은 100 g 이에요'],
  [20.4, 24.6, 'heungbu', '1 kg 200 g 이구나!'],
  [25.4, 29.6, null, '무게는 kg 과 g 으로 재요'],
]
const EVENTS = [
  [5.5, () => chars.heungbu.talk(2.2)],
  [20.0, () => chars.heungbu.jumpTo(-0.95, 1.8, 0.8, 4.2)], // 컷이 바뀌는 사이에 디딤판에서 내려와 앞을 봐요
  [20.5, () => chars.heungbu.talk(1.8)],
  [22.6, () => { chars.haneul.cheer(1.5); chars.dodam.cheer(1.5) }],
  [25.3, () => { chars.heungbu.cheer(1.6); chars.haneul.cheer(1.6); chars.dodam.cheer(1.6) }],
  [27.6, () => { chars.haneul.cheer(1.6); chars.dodam.cheer(1.6); chars.wife.cheer(1.6) }],
]

let T = 0, needle = { v: 0, vel: 0 }, shadowBakes = 3, lineNo = -2, lastCut = -1
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), tg = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3()

function reset() {
  T = 0; seed = 7; needle = { v: 0, vel: 0 }; lineNo = -2; lastCut = -1; shadowBakes = 3
  for (const k in chars) { chars[k].talk(0); chars[k].cheer(0); chars[k].flinch(0) }
  chars.heungbu.sit(false)
  chars.heungbu.jumpTo(...H, SC.x, SC.z, STEP_H)
  chars.haneul.jumpTo(1.75, 2.15, SC.x, SC.z)
  chars.dodam.jumpTo(2.45, 1.5, SC.x, SC.z)
  chars.wife.jumpTo(...stage.wifeHome, 0.5, 6)
  const G = stage.gate
  ;['granny', 'uncle', 'kid'].forEach((k, n) => chars[k].jumpTo(...G.queue[n], ...G.look))
  againEl.hidden = true
}

// 시간을 dt 만큼 보내요 (그리지는 않아요)
function step(dt) {
  const before = T
  T = Math.min(LEN, T + dt)
  for (const [at, fn] of EVENTS) if (before < at && T >= at) fn()

  // 저울 바늘: 쌀이 쌓이는 만큼 올라가고, 마지막 한 줌이 떨어지면 출렁이다 멈춰요
  const target = 900 * smooth(10.9, 14.6, T) + (T >= 14.9 ? GRAMS - 900 : 0)
  needle.vel += ((target - needle.v) * 42 - needle.vel * 3.2) * dt
  needle.v += needle.vel * dt
  stage.scale.setGrams(needle.v)

  for (const k in chars) chars[k].update(dt, T)

  // 흥부 팔과 됫박: 5초부터 됫박을 들고 있다가 접시 위로 올려 기울여요
  const holding = T >= CUT && T < CUT * 4
  const lift = smooth(7.4, 9.3, T)
  const armX = holding ? -(1.15 + 1.3 * lift) : 0
  for (const a of arms) a.rotation.x = armX
  if (holding) { arms[0].rotation.z = 0.32; arms[1].rotation.z = -0.32 } // 두 손을 모아 됫박을 잡아요
  if (holding) {
    chars.heungbu.group.updateWorldMatrix(true, true)
    arms[0].children[1].getWorldPosition(v1); arms[1].children[1].getWorldPosition(v2)
    const yaw = chars.heungbu.group.rotation.y, tilt = 0.95 * smooth(10.1, 10.9, T)
    doe.position.copy(v1).add(v2).multiplyScalar(0.5)
    const reach = 0.1 + 0.03 * lift
    doe.position.x += Math.sin(yaw) * reach; doe.position.z += Math.cos(yaw) * reach
    doe.position.y += -0.04 + 0.05 * tilt
    doe.rotation.set(tilt, yaw, 0)
  } else {
    doe.position.copy(DOE_REST); doe.rotation.set(0, 0.5, 0)
  }
  const left = T < CUT * 4 ? 1 - smooth(10.9, 14.9, T) : 0 // 됫박에 남은 쌀
  doeRice.visible = left > 0.03
  doeRice.scale.y = doeRiceY * (0.25 + 0.75 * left)

  // 접시에 쌓이는 쌀
  const grown = smooth(10.8, 14.95, T)
  mound.visible = grown > 0.01
  mound.scale.set(0.3 + 0.7 * grown, 0.12 + 0.48 * grown, 0.3 + 0.7 * grown)

  // 쌀알: 됫박 끝에서 접시 한가운데로 떨어져요
  const flowing = T > 10.75 && T < 15.05
  grains.visible = flowing
  if (flowing) {
    doe.updateWorldMatrix(true, false)
    v1.set(0, 0.17, 0.12).applyMatrix4(doe.matrixWorld)
    const landY = PAN_Y + 0.02 + 0.13 * grown
    for (let i = 0; i < N; i++) {
      const [jx, jz, ph] = jit[i]
      const u = ((T - 10.75) / 0.34 + ph) % 1, born = T - u * 0.34
      const on = born > 10.75 && born < 14.9 ? 1 : 0
      const spread = 0.25 + 0.75 * u
      v2.set(v1.x + (SC.x - v1.x) * u * 0.75 + jx * spread * 0.55, v1.y + (landY - v1.y) * u * u, v1.z + (SC.z - v1.z) * u * 0.75 + jz * spread * 0.55)
      q.setFromEuler(new THREE.Euler(i, i * 1.7, u * 6))
      m4.compose(v2, q, sc.set(on, on * 0.7, on * 1.7))
      grains.setMatrixAt(i, m4)
    }
    grains.instanceMatrix.needsUpdate = true
  }
}

// 지금 시간(T)의 카메라·자막·화면 전환을 맞추고 한 장 그려요
function draw(dt = 0.033) {
  const n = Math.min(SHOTS.length - 1, Math.floor(T / CUT)), s = SHOTS[n], u = Math.min(1, (T - n * CUT) / CUT)
  const k = 0.5 * u + 0.5 * u * u * (3 - 2 * u) // 처음과 끝에서도 멈추지 않고 부드럽게
  if (s.orbit) {
    const o = s.orbit, L = (a) => a[0] + (a[1] - a[0]) * k, th = L(o.th), r = L(o.r)
    tg.set(...o.c)
    camera.position.set(o.c[0] + Math.sin(th) * r, L(o.y), o.c[2] + Math.cos(th) * r)
  } else {
    tg.set(...s.t[0]).lerp(v1.set(...s.t[1]), k)
    camera.position.set(...s.p[0]).lerp(v1.set(...s.p[1]), k)
  }
  // 세로 화면에서는 뒤로 물러나 양옆이 잘리지 않게
  const fit = Math.min(2.7, Math.max(1, 1.45 / camera.aspect))
  if (fit > 1) camera.position.sub(tg).multiplyScalar(1 + (fit - 1) * (0.7 + 0.3 * s.far)).add(tg)
  // 손으로 든 카메라처럼 아주 조금 흔들려요
  const d = camera.position.distanceTo(tg) * 0.0022
  camera.position.x += Math.sin(T * 1.1) * d; camera.position.y += Math.sin(T * 1.7 + 1) * d
  camera.fov = s.fov
  camera.updateProjectionMatrix()
  camera.lookAt(tg)

  if (stage.update(n === lastCut ? dt : 9, camera, tg)) shadowBakes = Math.max(shadowBakes, 1)
  if (n !== lastCut) { lastCut = n; shadowBakes = Math.max(shadowBakes, 2) }
  if (shadowBakes > 0) { renderer.shadowMap.needsUpdate = true; shadowBakes-- }
  if (LOW) renderer.render(scene, camera); else composer.render(dt)

  // 컷이 바뀔 때 잠깐 종이 빛으로 흐려졌다가 나타나요
  let f = Math.max(1 - T / 0.5, (T - (LEN - 0.5)) / 0.5, 0)
  for (let c = 1; c < SHOTS.length; c++) f = Math.max(f, 0.9 * (1 - Math.abs(T - c * CUT) / 0.22))
  fadeEl.style.opacity = Math.min(1, f).toFixed(3)

  const i = LINES.findIndex(([a, b]) => T >= a && T < b)
  if (i !== lineNo) {
    lineNo = i
    if (i >= 0) {
      const [, , who, text] = LINES[i]
      sayEl.innerHTML = `${who ? `<b class="who">${WHO[who]}</b>` : ''}<span class="line">${nb(text)}</span>`
    }
  }
  // 자막은 부드럽게 나타났다 사라져요 (시간에 맞춰 계산해서, 녹화해도 똑같아요)
  const show = i >= 0 ? smooth(LINES[i][0], LINES[i][0] + 0.25, T) * (1 - smooth(LINES[i][1] - 0.25, LINES[i][1], T)) : 0
  sayEl.style.opacity = show.toFixed(3)
  sayEl.style.transform = `translateY(${((1 - show) * 0.4).toFixed(3)}rem)`
  creditEl.style.opacity = smooth(26.5, 27.1, T).toFixed(3)
  barEl.style.width = `${(T / LEN) * 100}%`
}

function resize() {
  const w = box.clientWidth, h = box.clientHeight
  if (!w || !h) return
  renderer.setPixelRatio(LOW ? 1 : Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h, false)
  composer.setPixelRatio(renderer.getPixelRatio())
  composer.setSize(w, h)
  grade.uniforms.uRes.value.set(w, h)
  camera.aspect = w / h
  shadowBakes = Math.max(shadowBakes, 1)
  if (ready) draw()
}
let ready = false
new ResizeObserver(resize).observe(box)

// 점검·녹화용: seek(초) 는 처음부터 그 시간까지 빠르게 보낸 뒤 한 장 그려요. advance(초) 는 그만큼만 더 보내고 그려요.
function seek(to) {
  reset()
  const FPS = 60
  for (let i = 0, n = Math.round(to * FPS); i < n; i++) step(1 / FPS)
  lineNo = -2
  draw(); draw(); draw() // 그림자·걷힌 지붕이 자리 잡게 몇 번 그려요
}
function advance(dt) { step(dt); draw(dt) }
window.__cinema = { seek, advance, LEN, get T() { return T }, renderer, camera }

const clock = new THREE.Clock()
let slowFrames = 0, frames = 0
function tick() {
  requestAnimationFrame(tick)
  const dt = Math.min(clock.getDelta(), 0.05)
  if (T >= LEN) return
  step(dt); draw(dt)
  frames++; if (dt > 0.042) slowFrames++
  if (T >= LEN && !FILM) againEl.hidden = false
}
againEl.onclick = () => { reset(); clock.getDelta() }
window.__cinema.stats = () => ({ frames, slowFrames })

Promise.all([document.fonts.load("800 40px 'Gothic A1'", '1500 g kg'), document.fonts.ready]).then(() => {
  drawDial(dialCv.getContext('2d'), 1024, 'two')
  dialTex.needsUpdate = true
  ready = true
  reset(); resize()
  $('#boot').remove()
  if (STILL) seek(+params.get('t') || 0)
  else { clock.getDelta(); tick() }
})
