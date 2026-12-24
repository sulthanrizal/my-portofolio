import { useLanguage } from '../LanguageContext'
import { profile } from '../data'

export function Tautan({ url, children, utama }) {
  return <a className={utama ? 'tombol tombol--utama' : 'tombol'} href={url} target="_blank" rel="noopener noreferrer">{children}</a>
}
export const Kontak = () => {
  const { t } = useLanguage()
  return <div className="aksi">{profile.email && <Tautan utama url={`mailto:${profile.email}`}>{profile.email}</Tautan>}{profile.linkedin && <Tautan url={profile.linkedin}>LinkedIn</Tautan>}<Tautan url={profile.github} utama={!profile.email}>GitHub</Tautan><Tautan url={profile.cv}>{t('hero.downloadCV')}</Tautan></div>
}

/** Isi satu karya atau papan; dipakai di panel ruangan dan di halaman daftar. */
export default function Rincian({ it }) {
  const { lang, t } = useLanguage()
  if (it.jenis === 'karya') return (<>
    <p>{it.description[lang]}</p><p className="alat">{it.tech.join(', ')}</p>
    <div className="aksi">{it.links.map((l, i) => <Tautan key={l.url} url={l.url} utama={i === 0}>{t(`links.${l.type}`)}</Tautan>)}</div>
  </>)
  if (it.jenis === 'kerja') return (<>
    <p className="alat">{it.data.period}, {it.data.place}</p>
    <ul className="poin">{it.data.points[lang].map((x) => <li key={x}>{x}</li>)}</ul><p className="alat">{it.data.tech.join(', ')}</p>
  </>)
  if (it.jenis === 'pendidikan') return it.data.map((e) => <div className="baris" key={e.school}><h3>{e.school}</h3><p>{e.degree[lang]}</p><p className="alat">{e.period}</p></div>)
  if (it.jenis === 'skill') return it.data.map((g) => <div className="baris" key={g.group}><h3>{g.group}</h3><p>{g.items.join(', ')}</p></div>)
  return <Kontak />
}
