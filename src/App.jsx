import { Component, Suspense, lazy, useEffect, useRef } from 'react'
import HangingLamp from './components/HangingLamp'
import { profile } from './data'
import { LanguageProvider, useLanguage } from './LanguageContext'
import { ThemeProvider } from './ThemeContext'
import Daftar from './galeri/Daftar'
import { ruangan, teks } from './galeri/isi'
import Rincian from './galeri/Rincian'
import { STOP_AKHIR, ambil, geser, jalan, keMode, keRuang, keStop, pilih, pilihGeser, useGaleri } from './galeri/store'

const Ruang = lazy(() => import('./galeri/Ruang'))

class Pengaman extends Component {
  state = { gagal: false }
  static getDerivedStateFromError() { return { gagal: true } }
  componentDidCatch() { keMode('daftar') }
  render() { return this.state.gagal ? null : this.props.children }
}

const Panah = ({ kiri }) => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d={kiri ? 'M15 9H3m5-5L3 9l5 5' : 'M3 9h12m-5-5 5 5-5 5'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
const Silang = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>

function Navigasi() {
  const { lang, toggleLang } = useLanguage(), { mode, ruang } = useGaleri(), x = teks[lang], diRuang = mode === 'ruang'
  return (
    <nav className="nav" data-mode={mode} aria-label="Menu">
      <button className="merek" onClick={() => (diRuang ? keRuang('karya') : window.scrollTo(0, 0))}>Sulthan Rizal</button>
      <div className="nav__isi">
        {diRuang && ['karya', 'pengalaman'].map((r) => <button key={r} aria-current={ruang === r || undefined} onClick={() => keRuang(r)}>{x[r]}</button>)}
        <button onClick={() => keMode(diRuang ? 'daftar' : 'ruang')}>{diRuang ? x.daftar : x.ruang}</button>
        <a href={profile.cv} target="_blank" rel="noopener noreferrer">{x.cv}</a>
        <button onClick={toggleLang} aria-label={x.bahasa}>{lang === 'en' ? 'ID' : 'EN'}</button>
      </div>
    </nav>
  )
}

function Panel() {
  const { lang } = useLanguage(), { ruang, pilih: n } = useGaleri(), x = teks[lang], ref = useRef()
  const it = n === null ? null : ruangan[ruang].items[n]
  useEffect(() => { if (it) ref.current?.focus({ preventScroll: true }) }, [it])
  if (!it) return null
  return (
    <aside className="panel" key={it.id} aria-label={it.judul(lang)}>
      <button className="panel__tutup" aria-label={x.tutup} onClick={() => pilih(null)}><Silang /></button>
      <div className="panel__isi"><h2 tabIndex={-1} ref={ref}>{it.judul(lang)}</h2>{it.jenis !== 'pendidikan' && it.jenis !== 'skill' && <p className="sub">{it.sub(lang)}</p>}<Rincian it={it} /></div>
      <div className="panel__kaki"><button onClick={() => pilihGeser(-1)}><Panah kiri />{x.sebelumnya}</button><button onClick={() => pilihGeser(1)}>{x.berikutnya}<Panah /></button></div>
    </aside>
  )
}

function Pemandu() {
  const { lang } = useLanguage(), { ruang, pilih: n, stop } = useGaleri(), x = teks[lang], r = ruangan[ruang]
  if (n !== null) return null
  const it = stop > 0 && stop < STOP_AKHIR ? r.items[stop - 1] : null
  return (
    <div className="pandu">
      <button className="bulat" aria-label={x.sebelumnya} disabled={stop === 0} onClick={() => keStop(Math.round(jalan.target) - 1)}><Panah kiri /></button>
      {it ? <button className="pandu__judul" onClick={() => pilih(stop - 1)}><strong>{it.judul(lang)}</strong><span>{x.lihat}</span></button>
        : stop === STOP_AKHIR ? <button className="pandu__judul" onClick={() => keRuang(r.lain)}><strong>{x[r.lain]}</strong><span>{x.masuk}</span></button>
          : <p className="pandu__judul">{x.petunjuk}</p>}
      <button className="bulat" aria-label={x.berikutnya} disabled={stop === STOP_AKHIR} onClick={() => keStop(Math.round(jalan.target) + 1)}><Panah /></button>
    </div>
  )
}

function Galeri() {
  const { lang } = useLanguage(), { siap, tirai } = useGaleri(), ref = useRef()
  useEffect(() => {
    const el = ref.current; let x0 = null, y0 = 0
    const roda = (e) => { e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; geser(Math.max(-0.45, Math.min(0.45, (e.deltaMode ? d * 30 : d) / 420))) }
    const turun = (e) => { x0 = e.clientX; y0 = e.clientY }
    const gerak = (e) => { if (x0 === null) return; const dx = x0 - e.clientX, dy = e.pointerType === 'touch' ? y0 - e.clientY : 0; geser((dx + dy) / (innerWidth < 760 ? 230 : 480)); x0 = e.clientX; y0 = e.clientY }
    const lepas = () => { x0 = null }
    const tombol = (e) => {
      const s = ambil(), kanan = e.key === 'ArrowRight' || e.key === 'ArrowDown', kiri = e.key === 'ArrowLeft' || e.key === 'ArrowUp'
      if (e.key === 'Escape' && s.pilih !== null) pilih(null)
      else if (kanan || kiri) { e.preventDefault(); if (s.pilih !== null) pilihGeser(kanan ? 1 : -1); else keStop(Math.round(jalan.target) + (kanan ? 1 : -1)) }
    }
    el.addEventListener('wheel', roda, { passive: false }); el.addEventListener('pointerdown', turun)
    window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', lepas); window.addEventListener('keydown', tombol)
    return () => { el.removeEventListener('wheel', roda); el.removeEventListener('pointerdown', turun); window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', lepas); window.removeEventListener('keydown', tombol) }
  }, [])
  return (
    <main className="galeri">
      <h1 className="sr">{profile.name}, {profile.role[lang]}</h1>
      <div className="kanvas" ref={ref}><Pengaman><Suspense fallback={null}><Ruang /></Suspense></Pengaman></div>
      <Pemandu /><Panel />
      <div className="tirai" data-tutup={!siap || tirai || undefined} aria-hidden={siap}>{!siap && <p>{teks[lang].memuat}</p>}</div>
    </main>
  )
}

const Isi = () => (useGaleri().mode === 'ruang' ? <Galeri /> : <Daftar />)

export default function App() {
  return <ThemeProvider><LanguageProvider><Navigasi /><Isi /><HangingLamp /></LanguageProvider></ThemeProvider>
}
