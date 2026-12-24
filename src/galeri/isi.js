import { education, experience, profile, projects, skills } from '../data'

export const R = 9
export const H = 5.2
export const EYE = 1.95

export const teks = {
  en: {
    karya: 'Work', pengalaman: 'Experience', daftar: 'View as list', ruang: 'Enter the room', cv: 'CV',
    petunjuk: 'Scroll or drag to walk the room', sebelumnya: 'Previous', berikutnya: 'Next', tutup: 'Close',
    kePengalaman: 'Experience', keKarya: 'Work', masuk: 'Next room', lihat: 'View details', awal: 'Entrance',
    pendidikan: 'Education', skill: 'Skills', kontak: 'Contact', judulKontak: 'Say hi',
    isiKontak: 'Open for internship and freelance opportunities.', isiPengalaman: 'Where I have worked and studied, and what I work with.',
    memuat: 'Opening the room', bahasa: 'Ganti ke Bahasa Indonesia', maket: 'FM-3D scale model',
  },
  id: {
    karya: 'Karya', pengalaman: 'Pengalaman', daftar: 'Lihat daftar', ruang: 'Masuk ke ruangan', cv: 'CV',
    petunjuk: 'Scroll atau geser untuk menyusuri ruangan', sebelumnya: 'Sebelumnya', berikutnya: 'Berikutnya', tutup: 'Tutup',
    kePengalaman: 'Pengalaman', keKarya: 'Karya', masuk: 'Ruang berikutnya', lihat: 'Lihat detail', awal: 'Pintu masuk',
    pendidikan: 'Pendidikan', skill: 'Skill', kontak: 'Kontak', judulKontak: 'Sapa saya',
    isiKontak: 'Terbuka untuk kesempatan magang dan freelance.', isiPengalaman: 'Tempat saya bekerja dan belajar, serta alat yang saya pakai.',
    memuat: 'Membuka ruangan', bahasa: 'Switch to English', maket: 'Maket FM-3D',
  },
}

const rasio = { 'Qurban-Asiq App': 954 / 862 }
const ukuran = (r) => (r > 1.3 ? [3.3, 3.3 / r] : [2.25 * r, 2.25])
const posisi = (i) => 0.78 + i * 0.62

const karya = projects.map((p, i) => {
  const [w, h] = ukuran(rasio[p.title] ?? 1.6)
  return { ...p, id: p.title, jenis: 'karya', sudut: posisi(i), w, h, judul: () => p.title, sub: (l) => p.context[l] }
})

const papan = [
  ...experience.map((e, i) => ({
    id: e.company, jenis: 'kerja', hue: [352, 214, 28, 40][i], judul: () => e.company, sub: (l) => e.role[l], kaki: e.period, data: e,
  })),
  { id: 'pendidikan', jenis: 'pendidikan', hue: 262, judul: (l) => teks[l].pendidikan, sub: () => education[0].school, kaki: education[0].period, data: education },
  { id: 'skill', jenis: 'skill', hue: 165, judul: (l) => teks[l].skill, sub: () => skills[0].items.slice(2, 6).join(', '), kaki: '', data: skills },
  { id: 'kontak', jenis: 'kontak', hue: 45, judul: (l) => teks[l].judulKontak, sub: (l) => teks[l].isiKontak, kaki: profile.location, data: profile },
].map((x, i) => ({ ...x, sudut: posisi(i), w: 2.1, h: 2.7 }))

export const SUDUT_PINTU = posisi(7) + 0.08

export const ruangan = {
  karya: {
    items: karya, lain: 'pengalaman',
    siang: '#b7c6bc', malam: '#1b2a26', tinta: '#15231e', tintaMalam: '#dfe9e2',
    judul: () => 'Sulthan Rizal', sub: (l) => profile.role[l].split(' | ')[1], isi: (l) => profile.tagline[l],
  },
  pengalaman: {
    items: papan, lain: 'karya',
    siang: '#d2b6a2', malam: '#30211b', tinta: '#2b1a12', tintaMalam: '#f0e0d5',
    judul: (l) => teks[l].pengalaman, sub: (l) => teks[l].isiPengalaman, isi: () => '',
  },
}
