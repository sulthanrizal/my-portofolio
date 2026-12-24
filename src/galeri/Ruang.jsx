/* eslint-disable react-hooks/immutability, react-hooks/use-memo -- objek Three.js memang diubah tiap frame */
import { MeshReflectorMaterial, useTexture } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useLanguage } from '../LanguageContext'
import { useTheme } from '../ThemeContext'
import { FONT, bahanDinding, bungkus, isiDinding, kanvas, lengkung } from './bahan'
import { EYE, H, R, SUDUT_PINTU, ruangan, teks } from './isi'
import Maket from './Maket'
import { STOP_AKHIR, ambil, atur, jalan, keMode, keRuang, pilih, useGaleri } from './store'

const damp = THREE.MathUtils.damp
const tangan = (on) => { document.body.style.cursor = on ? 'pointer' : '' }

function useTeks(w, h, gambar, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(() => kanvas(w, h, gambar), deps)
  useEffect(() => () => t.dispose(), [t])
  return t
}

function Tulisan({ w, h, px = 256, gambar, deps, geser = 0, y = EYE, r }) {
  const g = useMemo(() => lengkung(w, h, r), [w, h, r])
  const t = useTeks(Math.round(w * px), Math.round(h * px), gambar, deps)
  return <mesh geometry={g} rotation={[0, -geser / R, 0]} position={[0, y, 0]}><meshBasicMaterial map={t} transparent toneMapped={false} depthWrite={false} /></mesh>
}

function Layar({ it }) {
  const t = useTexture(it.image, (x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8 })
  return <meshBasicMaterial map={t} toneMapped={false} />
}

function Papan({ it, lang }) {
  const t = useTeks(1050, 1350, (c, w, h) => {
    c.fillStyle = `hsl(${it.hue} 62% 44%)`; c.fillRect(0, 0, w, h)
    if (it.hue > 20 && it.hue < 60) { c.fillStyle = `hsl(${it.hue} 82% 56%)`; c.fillRect(0, 0, w, h) }
    c.fillStyle = it.hue > 20 && it.hue < 60 ? '#231405' : '#fff'
    c.font = `700 164px ${FONT}`
    let y = 200; for (const b of bungkus(c, it.judul(lang), w - 160)) { c.fillText(b, 80, y); y += 160 }
    c.font = `500 72px ${FONT}`; const sub = bungkus(c, it.sub(lang), w - 160)
    y = h - 80 - (it.kaki ? 100 : 0) - (sub.length - 1) * 82
    for (const b of sub) { c.fillText(b, 80, y); y += 82 }
    if (it.kaki) { c.font = `500 54px ${FONT}`; c.fillText(it.kaki, 80, h - 80) }
  }, [it, lang])
  return <meshBasicMaterial map={t} toneMapped={false} />
}

function Karya({ it, i, lang, tinta }) {
  const [sorot, setSorot] = useState(false), ref = useRef(), terbuka = useGaleri().pilih !== null
  useFrame((_, dt) => { ref.current.position.z = damp(ref.current.position.z, -(R - 0.27) + (sorot && ambil().pilih === null ? 0.14 : 0), 8, Math.min(dt, 0.05)) })
  return (
    <group rotation={[0, -it.sudut, 0]}>
      <group ref={ref} position={[0, EYE, -(R - 0.27)]}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 7) pilih(i) }}
        onPointerOver={(e) => { e.stopPropagation(); setSorot(true); tangan(true) }}
        onPointerOut={() => { setSorot(false); tangan(false) }}>
        <mesh position={[0, 0, -0.045]}><boxGeometry args={[it.w + 0.09, it.h + 0.09, 0.08]} /><meshBasicMaterial color="#121a17" /></mesh>
        <mesh><planeGeometry args={[it.w, it.h]} />{it.image ? <Suspense fallback={<meshBasicMaterial color="#26332d" />}><Layar it={it} /></Suspense> : <Papan it={it} lang={lang} />}</mesh>
      </group>
      {it.image && !terbuka && (
        <Tulisan w={1.75} h={0.9} px={300} geser={it.w / 2 + 1.1} y={EYE - it.h / 2 + 0.45} deps={[it, lang, tinta]} gambar={(c, w, h) => {
          c.fillStyle = tinta; c.font = `700 62px ${FONT}`
          const b = bungkus(c, it.judul(lang), w - 10); let y = h - 62 - (b.length - 1) * 64
          for (const x of b) { c.fillText(x, 0, y); y += 64 }
          c.font = `500 38px ${FONT}`; c.fillText(it.sub(lang), 0, h - 12)
        }} />
      )}
    </group>
  )
}

function Pintu({ ruang, lang, tinta }) {
  const tujuan = ruangan[ruang.lain], daun = useRef(), [sorot, setSorot] = useState(false)
  useFrame((_, dt) => { daun.current.rotation.y = damp(daun.current.rotation.y, sorot ? -0.55 : -0.12, 5, Math.min(dt, 0.05)) })
  return (
    <group rotation={[0, -SUDUT_PINTU, 0]}>
      <group position={[0, 0, -(R - 0.12)]} onClick={(e) => { e.stopPropagation(); if (e.delta < 7) keRuang(ruang.lain) }}
        onPointerOver={() => { setSorot(true); tangan(true) }} onPointerOut={() => { setSorot(false); tangan(false) }}>
        <mesh position={[0, 1.35, 0]}><planeGeometry args={[1.5, 2.7]} /><meshBasicMaterial color={tujuan.siang} /></mesh>
        {[[-0.79, 1.38, 0.08, 2.76], [0.79, 1.38, 0.08, 2.76], [0, 2.74, 1.66, 0.08]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.05]}><boxGeometry args={[w, h, 0.16]} /><meshBasicMaterial color="#1b2723" /></mesh>)}
        <group ref={daun} position={[-0.74, 1.35, 0.06]}><mesh position={[0.74, 0, 0]}><boxGeometry args={[1.48, 2.68, 0.05]} /><meshBasicMaterial color="#2f5548" /></mesh><mesh position={[1.36, -0.1, 0.05]}><boxGeometry args={[0.035, 0.3, 0.05]} /><meshBasicMaterial color="#f2b632" /></mesh></group>
      </group>
      <Tulisan w={2.2} h={0.8} px={300} geser={2.15} y={EYE} deps={[ruang, lang, tinta]} gambar={(c, w, h) => {
        c.fillStyle = tinta; c.font = `500 40px ${FONT}`; c.fillText(teks[lang].masuk, 0, 60); c.font = `700 100px ${FONT}`; c.fillText(teks[lang][ruang.lain], 0, h - 60)
      }} />
    </group>
  )
}

function Bangunan({ ruang, gelap, ringan }) {
  const dinding = useMemo(() => bahanDinding(0), []), atap = useMemo(() => bahanDinding(1), [])
  const langit = useRef(), pita = useRef()
  const cincin = useMemo(() => { const s = new THREE.Shape(); s.absarc(0, 0, R + 0.1, 0, Math.PI * 2); const l = new THREE.Path(); l.absarc(0, 0, 2.7, 0, Math.PI * 2); s.holes.push(l); return new THREE.ShapeGeometry(s, 72) }, [])
  useLayoutEffect(() => { isiDinding(dinding, ruang); isiDinding(atap, ruang) }, [ruang, dinding, atap])
  const w = useMemo(() => ({ s: new THREE.Color('#f6faf8'), m: new THREE.Color('#16263d') }), [])
  useFrame((_, dt) => {
    const u = dinding.uniforms.uGelap; u.value = damp(u.value, gelap ? 1 : 0, 4, Math.min(dt, 0.05)); atap.uniforms.uGelap.value = u.value
    langit.current.color.lerpColors(w.s, w.m, u.value); pita.current.color.set('#fff3d6').multiplyScalar(1 - 0.25 * u.value)
  })
  return (
    <group>
      <mesh material={dinding} position={[0, H / 2, 0]}><cylinderGeometry args={[R, R, H, 120, 1, true]} /></mesh>
      <mesh material={atap} geometry={cincin} rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]} />
      <mesh material={atap} position={[0, H + 0.45, 0]}><cylinderGeometry args={[2.7, 2.7, 0.9, 72, 1, true]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H + 0.9, 0]}><circleGeometry args={[2.7, 72]} /><meshBasicMaterial ref={langit} side={THREE.DoubleSide} /></mesh>
      {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => { const l = 2 * Math.sqrt(2.7 ** 2 - x * x); return <group key={x} position={[0, H + 0.86, 0]}><mesh position={[x, 0, 0]}><boxGeometry args={[0.045, 0.06, l]} /><meshBasicMaterial color="#8b9a92" /></mesh><mesh position={[0, 0, x]}><boxGeometry args={[l, 0.06, 0.045]} /><meshBasicMaterial color="#8b9a92" /></mesh></group> })}
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[R - 0.05, R - 0.05, 0.05, 120, 1, true]} /><meshBasicMaterial ref={pita} side={THREE.BackSide} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[R, 96]} />
        {ringan ? <meshStandardMaterial color={gelap ? '#27302d' : '#6f7b75'} roughness={0.9} />
          : <MeshReflectorMaterial key={gelap ? 'm' : 's'} resolution={768} blur={[260, 60]} mixBlur={0.9} mixStrength={gelap ? 5 : 1.5} mirror={0.55} depthScale={0.5} minDepthThreshold={0.4} maxDepthThreshold={1.3} color={gelap ? '#3a4541' : '#8a958f'} roughness={0.75} metalness={0} />}
      </mesh>
    </group>
  )
}

const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), LA = new THREE.Vector3(), LB = new THREE.Vector3()
const dinding = (v, a, r, y) => v.set(r * Math.sin(a), y, -r * Math.cos(a))

function Kamera({ ruang }) {
  const size = useThree((s) => s.size)
  const lihat = useRef(new THREE.Vector3(0, 2, -R)), off = useRef([0, 0]), fokus = useRef(0), siap = useRef(false)
  useFrame(({ camera }, dt0) => {
    const dt = Math.min(dt0, 0.05), s = ambil(), tegak = size.width < 760, aspek = size.width / size.height
    const fov = tegak ? 62 : 48, tan = Math.tan((fov * Math.PI) / 360)
    const cepat = matchMedia('(prefers-reduced-motion: reduce)').matches ? 40 : 1
    if (s.pilih === null && jalan.terakhir && performance.now() - jalan.terakhir > 320) { jalan.target = Math.round(jalan.target); jalan.terakhir = 0 }
    jalan.p = damp(jalan.p, jalan.target, 3.4 * cepat, dt)
    const stop = Math.round(jalan.p); if (stop !== s.stop) atur({ stop })
    // Titik berdiri: 0 = pandangan seluruh ruangan, 1..7 = karya, 8 = pintu.
    const sudut = (n) => (n === STOP_AKHIR ? SUDUT_PINTU + 0.12 : ruang.items[n - 1].sudut + (tegak ? 0 : 0.09))
    const rk = tegak ? 1.9 : 3.3, i = Math.min(Math.floor(jalan.p), STOP_AKHIR - 1), f = jalan.p - i
    if (i === 0) {
      const e = f * f * (3 - 2 * f)
      A.set(0, tegak ? 2.5 : 2.55, tegak ? 8.2 : 7.6); dinding(B, sudut(1), rk, EYE); C.lerpVectors(A, B, e); C.x += Math.sin(Math.PI * e) * 1.9
      LA.set(0, tegak ? 1.9 : 1.75, -R); dinding(LB, sudut(1), R, EYE); LA.lerp(LB, e)
    } else { const a = THREE.MathUtils.lerp(sudut(i), sudut(i + 1), f); dinding(C, a, rk, EYE); dinding(LA, a, R, EYE) }
    let ox = 0, oy = 0
    if (s.pilih !== null) {
      const it = ruang.items[s.pilih], lebar = tegak ? size.width : size.width - 500, tinggi = tegak ? size.height * 0.44 : size.height - 130
      const d = Math.max(it.h / (2 * tan * (tinggi / size.height) * 0.92), it.w / (2 * tan * aspek * (lebar / size.width) * 0.88))
      dinding(C, it.sudut, R - 0.27 - d, EYE); dinding(LA, it.sudut, R, EYE)
      ox = tegak ? 0 : 243; oy = tegak ? size.height * 0.23 : 0
    }
    fokus.current = damp(fokus.current, s.pilih !== null ? 1 : 0, 5, dt)
    const l = (3 + 2.5 * (1 - fokus.current)) * cepat, k = s.pilih !== null || fokus.current > 0.02 ? 1 - Math.exp(-l * dt) : 1
    const mulai = !siap.current || (s.tirai && jalan.p === 0); siap.current = true
    camera.position.lerp(C, mulai ? 1 : k); lihat.current.lerp(LA, mulai ? 1 : k); camera.lookAt(lihat.current)
    off.current[0] = damp(off.current[0], ox, 4 * cepat, dt); off.current[1] = damp(off.current[1], oy, 4 * cepat, dt)
    camera.fov = fov; camera.setViewOffset(size.width, size.height, off.current[0], off.current[1], size.width, size.height)
  })
  return null
}

function Pengukur() {
  const d = useRef({ n: 0, t: 0, tahap: 0 })
  useFrame((_, dt) => {
    const x = d.current
    if (dt > 0.6) return
    x.t += dt; x.n++
    if (x.t < 4) return
    const fps = x.n / x.t; x.t = 0; x.n = 0
    if (x.tahap === 0) { x.tahap = 1; return } // abaikan masa pemanasan
    if (fps < 24 && x.tahap === 1) { x.tahap = 2; atur({ ringan: true }) } else if (fps < 10 && x.tahap === 2) keMode('daftar')
  })
  return null
}

export default function Ruang() {
  const { ruang: nama, ringan } = useGaleri(), { lang } = useLanguage(), { theme } = useTheme()
  const ruang = ruangan[nama], gelap = theme === 'dark', tinta = gelap ? ruang.tintaMalam : ruang.tinta
  const [font, setFont] = useState(false)
  useEffect(() => { Promise.all([500, 700].map((w) => document.fonts.load(`${w} 40px ${FONT}`))).finally(() => setFont(true)) }, [])
  const iFm = ruang.items.findIndex((x) => x.id === 'FM-3D')
  return (
    <Canvas flat shadows="percentage" dpr={ringan ? 1 : [1, 1.75]} camera={{ fov: 48, near: 0.1, far: 40, position: [0, 2.5, 7.3] }} gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={() => setTimeout(() => atur({ siap: true }), 500)}>
      <color attach="background" args={[gelap ? '#111a17' : '#b7c6bc']} />
      <Kamera ruang={ruang} /><Pengukur />
      <hemisphereLight args={['#ffffff', '#8c9a8f', gelap ? 0.5 : 1.9]} />
      <directionalLight position={[2.2, 7, 2.6]} intensity={gelap ? 0.6 : 2.1} color={gelap ? '#a9c2e6' : '#fff6e2'} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0006} shadow-intensity={0.55} shadow-radius={5} />
      <Bangunan ruang={ruang} gelap={gelap} ringan={ringan} />
      {font && (
        <group key={nama}>
          <Tulisan w={9.2} h={2.5} px={280} deps={[ruang, lang, tinta]} y={3.05} gambar={(c, w, h) => {
            c.fillStyle = tinta; c.textAlign = 'center'; let b = 350; c.font = `700 ${b}px ${FONT}`
            while (c.measureText(ruang.judul(lang)).width > w - 40) c.font = `700 ${(b -= 6)}px ${FONT}`
            c.fillText(ruang.judul(lang), w / 2, 340); c.font = `500 74px ${FONT}`; let y = 470
            for (const x of [...bungkus(c, ruang.sub(lang), w - 200), ruang.isi(lang)]) { c.fillText(x, w / 2, y); y += 92 }
            void h
          }} />
          {ruang.items.map((it, i) => <Karya key={it.id} it={it} i={i} lang={lang} tinta={tinta} />)}
          <Pintu ruang={ruang} lang={lang} tinta={tinta} />
          {iFm >= 0 ? <Maket gelap={gelap} onClick={() => pilih(iFm)} /> : (
            <group><mesh position={[0, 0.44, 0]} castShadow receiveShadow><cylinderGeometry args={[1.25, 1.25, 0.1, 72]} /><meshStandardMaterial color="#9a6a45" roughness={0.6} /></mesh><mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.95, 0.95, 0.4, 72]} /><meshStandardMaterial color="#2b1a12" /></mesh></group>
          )}
        </group>
      )}
    </Canvas>
  )
}
