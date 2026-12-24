import { useSyncExternalStore } from 'react'
import { ruangan } from './isi'

// Posisi berjalan (p) disimpan di luar React karena berubah tiap frame.
export const jalan = { target: 0, p: 0, terakhir: 0 }

const bisaWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
const awalDaftar = location.hash === '#daftar' || !bisaWebGL()
let state = { mode: awalDaftar ? 'daftar' : 'ruang', ruang: 'karya', pilih: null, stop: 0, siap: false, tirai: false, ringan: false }
const pendengar = new Set()
export const ambil = () => state
export const atur = (x) => { state = { ...state, ...x }; pendengar.forEach((f) => f()) }
const langganan = (f) => { pendengar.add(f); return () => pendengar.delete(f) }
export const useGaleri = () => useSyncExternalStore(langganan, ambil)

export const STOP_AKHIR = 8
export const geser = (d) => {
  if (state.pilih !== null || state.tirai) return
  jalan.target = Math.min(STOP_AKHIR, Math.max(0, jalan.target + d)); jalan.terakhir = performance.now()
}
export const keStop = (n) => {
  jalan.target = Math.min(STOP_AKHIR, Math.max(0, n)); jalan.terakhir = 0
}
export const pilih = (i) => { if (i !== null) keStop(i + 1); atur({ pilih: i }) }
export const pilihGeser = (d) => {
  const n = ruangan[state.ruang].items.length
  pilih((state.pilih + d + n) % n)
}
export const keRuang = (r) => {
  if (state.tirai) return
  if (state.ruang === r) { atur({ pilih: null, mode: 'ruang' }); keStop(0); return }
  atur({ tirai: true, pilih: null, mode: 'ruang' })
  setTimeout(() => { jalan.target = 0; jalan.p = 0; atur({ ruang: r, stop: 0 }) }, 420)
  setTimeout(() => atur({ tirai: false }), 620)
}
export const keMode = (mode) => {
  try { history.replaceState(null, '', mode === 'daftar' ? '#daftar' : location.pathname) } catch { /* alamat tidak bisa diubah di dalam bingkai */ }
  atur({ mode, pilih: null }); window.scrollTo(0, 0)
}
