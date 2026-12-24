import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

// Maket Gedung Utama dari FM-3D, versi sederhana: 4 lantai yang terangkat saat disentuh.
const W = 1.25, D = 0.72, T = 0.27
const kotak = new THREE.BoxGeometry(1, 1, 1)

function Kotak({ data, warna, kasar = 0.7, pendar }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    data.forEach(([x, y, z, w, h, d], i) => ref.current.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z)))
    ref.current.instanceMatrix.needsUpdate = true; ref.current.computeBoundingSphere()
  }, [data])
  return (
    <instancedMesh ref={ref} args={[kotak, null, data.length]} castShadow receiveShadow>
      <meshStandardMaterial color={warna} roughness={kasar} emissive={pendar ?? '#000'} emissiveIntensity={pendar ? 0.9 : 0} />
    </instancedMesh>
  )
}

export default function Maket({ gelap, onClick }) {
  const putar = useRef(), lantai = useRef([]), [buka, setBuka] = useState(false)
  const tiang = useMemo(() => {
    const a = []
    for (let i = 0; i <= 14; i++) { const x = -W / 2 + 0.02 + (i * (W - 0.04)) / 14; a.push([x, T / 2, D / 2, 0.012, T, 0.012], [x, T / 2, -D / 2, 0.012, T, 0.012]) }
    for (let i = 1; i < 8; i++) { const z = -D / 2 + (i * D) / 8; a.push([W / 2, T / 2, z, 0.012, T, 0.012]) }
    return a
  }, [])
  const meja = useMemo(() => [-0.42, -0.14, 0.14, 0.42].flatMap((x) => [-0.17, 0.12].map((z) => [x, 0.07, z, 0.17, 0.05, 0.09])), [])
  const pohon = useMemo(() => [[-0.88, 0.5], [-0.5, 0.72], [0.3, 0.74], [0.86, 0.42], [0.9, -0.35], [-0.86, -0.42], [0.1, -0.7]], [])
  const surya = useMemo(() => Array.from({ length: 8 }, (_, i) => [-0.42 + (i % 4) * 0.2, 0.05, i < 4 ? -0.13 : 0.12, 0.17, 0.015, 0.2]), [])
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) putar.current.rotation.y += d * (buka ? 0.05 : 0.16)
    lantai.current.forEach((g, i) => { if (g) g.position.y = THREE.MathUtils.damp(g.position.y, i * (T + 0.03) + (buka ? i * 0.17 : 0), 5, d) })
  })
  return (
    <group>
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow><cylinderGeometry args={[1.18, 1.18, 0.5, 72]} /><meshStandardMaterial color="#e9ece6" roughness={0.85} /></mesh>
      <group ref={putar} position={[0, 0.5, 0]}
        onClick={(e) => { e.stopPropagation(); if (e.delta < 7) onClick() }}
        onPointerOver={(e) => { e.stopPropagation(); setBuka(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setBuka(false); document.body.style.cursor = '' }}>
        <mesh position={[0, 0.9, 0]} visible={false}><cylinderGeometry args={[0.95, 0.95, 1.8, 12]} /></mesh>
        <mesh position={[0, 0.012, 0]} receiveShadow><cylinderGeometry args={[1.08, 1.08, 0.024, 72]} /><meshStandardMaterial color="#7e9a6c" roughness={1} /></mesh>
        <mesh position={[0, 0.03, 0.62]} receiveShadow><boxGeometry args={[0.3, 0.02, 0.6]} /><meshStandardMaterial color="#b9b3a6" /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} ref={(g) => { lantai.current[i] = g }} position={[0, i * (T + 0.03), 0]}>
            <group position={[0, 0.03, 0]}>
              <Kotak data={[[0, 0.015, 0, W + 0.08, 0.03, D + 0.08]]} warna="#f4f3ee" />
              {i < 4 ? (
                <group position={[0, 0.03, 0]}>
                  <Kotak data={tiang} warna="#20302a" />
                  <Kotak data={meja} warna="#c99a63" />
                  <Kotak data={[[-W / 2 + 0.07, T / 2, 0, 0.16, T, D + 0.03]]} warna="#a9794c" />
                  <mesh position={[0.05, T / 2, 0]}><boxGeometry args={[W - 0.12, T, D - 0.02]} /><meshStandardMaterial color={gelap ? '#ffcf87' : '#a9cfd0'} emissive="#ffb556" emissiveIntensity={gelap ? 0.75 : 0} transparent opacity={0.34} roughness={0.1} depthWrite={false} /></mesh>
                </group>
              ) : (
                <group position={[0, 0.02, 0]}><Kotak data={surya} warna="#23395a" kasar={0.25} /><Kotak data={[[0.42, 0.08, 0, 0.22, 0.14, 0.3]]} warna="#b98d5f" /></group>
              )}
            </group>
          </group>
        ))}
        {pohon.map(([x, z], i) => (
          <group key={i} position={[x * 0.98, 0.02, z * 0.98]} scale={0.85 + (i % 3) * 0.16}>
            <mesh position={[0, 0.09, 0]} castShadow><cylinderGeometry args={[0.012, 0.018, 0.2, 6]} /><meshStandardMaterial color="#6a4b33" /></mesh>
            <mesh position={[0, 0.25, 0]} castShadow><icosahedronGeometry args={[0.12, 1]} /><meshStandardMaterial color="#4f7f4d" roughness={1} flatShading /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
