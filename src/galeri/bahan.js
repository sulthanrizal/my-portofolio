import * as THREE from 'three'
import { H, R } from './isi'

const N = 7
const vert = `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`
// Cahaya dinding dihitung langsung di shader: sorot lampu saat siang, pendar layar saat malam.
const frag = `
varying vec3 vP;
uniform vec3 uSiang, uMalam, uWarna[${N}]; uniform vec4 uItem[${N}]; uniform float uGelap; uniform int uBagian;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  float a=atan(vP.x,-vP.z), r=length(vP.xz), y=vP.y;
  vec3 siang=uSiang, malam=uMalam;
  if(uBagian==0){
    float plester=noise(vec2(a*60.,y*7.))*.5+noise(vec2(a*190.,y*24.))*.5;
    siang*=.74+.17*smoothstep(0.,${H.toFixed(1)},y)+.035*(plester-.5);
    malam*=.72+.10*(plester-.5);
    siang*=.86+.14*smoothstep(0.,.9,y);
    for(int i=0;i<${N};i++){
      float d=a-uItem[i].x; d=atan(sin(d),cos(d))*${R.toFixed(1)};
      float lebar=uItem[i].y+.25+(${H.toFixed(1)}-y)*.22;
      float s=exp(-pow(abs(d)/lebar,3.)*1.5)*smoothstep(${H.toFixed(1)}-.35,${H.toFixed(1)}-1.6,y)*smoothstep(-.8,2.6,y);
      siang+=uSiang*vec3(1.05,1.,.88)*s*.42;
      malam+=uMalam*vec3(1.15,1.,.8)*s*.55;
      vec2 k=max(abs(vec2(d,y-${(1.95).toFixed(2)}))-uItem[i].yz,0.);
      malam+=uWarna[i]*exp(-length(k)*1.7)*.3;
    }
  } else {
    float c=smoothstep(2.4,${R.toFixed(1)},r);
    siang=mix(vec3(1.),uSiang,.35)*(.93-.2*c); malam*=.62-.22*c;
  }
  vec3 w=mix(siang,malam,uGelap)+(hash(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(w,1.);
  #include <colorspace_fragment>
}`

export function bahanDinding(bagian) {
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide,
    uniforms: {
      uSiang: { value: new THREE.Color() }, uMalam: { value: new THREE.Color() }, uGelap: { value: 0 }, uBagian: { value: bagian },
      uWarna: { value: Array.from({ length: N }, () => new THREE.Color()) }, uItem: { value: Array.from({ length: N }, () => new THREE.Vector4()) },
    },
  })
}
export function isiDinding(m, ruang) {
  m.uniforms.uSiang.value.set(ruang.siang); m.uniforms.uMalam.value.set(ruang.malam)
  ruang.items.forEach((it, i) => {
    m.uniforms.uItem.value[i].set(it.sudut, it.w / 2, it.h / 2, 0)
    m.uniforms.uWarna.value[i].setHSL(it.hue / 360, 0.5, 0.42)
  })
}

/** Bidang yang melengkung mengikuti dinding. */
export function lengkung(w, h, r = R - 0.03) {
  const g = new THREE.PlaneGeometry(w, h, 32, 1), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r; p.setXYZ(i, r * Math.sin(a), p.getY(i), -r * Math.cos(a)) }
  g.computeVertexNormals()
  return g
}

export const FONT = '"Familjen Grotesk Variable", sans-serif'
export function bungkus(c, s, max) {
  const out = []; let b = ''
  for (const k of s.split(' ')) { const n = b ? `${b} ${k}` : k; if (b && c.measureText(n).width > max) { out.push(b); b = k } else b = n }
  return b ? [...out, b] : out
}
export function kanvas(w, h, gambar) {
  const el = document.createElement('canvas'); el.width = w; el.height = h
  const c = el.getContext('2d'); c.textBaseline = 'alphabetic'; gambar(c, w, h)
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}
