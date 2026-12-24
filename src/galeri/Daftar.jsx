import { useLanguage } from '../LanguageContext'
import { profile } from '../data'
import { ruangan, teks } from './isi'
import Rincian from './Rincian'

export default function Daftar() {
  const { lang } = useLanguage(), x = teks[lang]
  return (
    <main className="daftar">
      <header><h1>Sulthan Rizal</h1><p>{profile.summary[lang]}</p></header>
      <section aria-labelledby="d-karya"><h2 id="d-karya">{x.karya}</h2>
        {ruangan.karya.items.map((it) => (
          <article className="karya" key={it.id}><img src={it.image} alt="" loading="lazy" /><div><h3>{it.title}</h3><p className="sub">{it.context[lang]}</p><Rincian it={it} /></div></article>
        ))}
      </section>
      <section aria-labelledby="d-kerja"><h2 id="d-kerja">{x.pengalaman}</h2>
        {ruangan.pengalaman.items.filter((i) => i.jenis === 'kerja').map((it) => <article className="kerja" key={it.id}><div><h3>{it.judul()}</h3><p className="sub">{it.sub(lang)}</p></div><div><Rincian it={it} /></div></article>)}
      </section>
      {ruangan.pengalaman.items.filter((i) => i.jenis !== 'kerja').map((it) => <section key={it.id} aria-label={it.judul(lang)}><h2>{it.judul(lang)}</h2>{it.jenis === 'kontak' && <p>{it.sub(lang)}</p>}<Rincian it={it} /></section>)}
    </main>
  )
}
