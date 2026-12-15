import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ModuleId } from '@/components/home/content/experience';

// Geometrias dos módulos do ecossistema. Cada uma é um símbolo reconhecível do que o módulo faz,
// construído com primitivas e fundido num só BufferGeometry (um draw call por módulo).

function merge(parts: THREE.BufferGeometry[]) {
  const flat = parts.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    // mergeGeometries exige os mesmos atributos em todas as partes
    if (!ng.getAttribute('uv')) ng.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((ng.getAttribute('position').count) * 2), 2));
    return ng;
  });
  const merged = mergeGeometries(flat, false)!;
  parts.forEach((g) => g.dispose());
  flat.forEach((g) => g.dispose());
  merged.computeBoundingSphere();
  return merged;
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

const extrudeOpts = (depth: number): THREE.ExtrudeGeometryOptions => ({
  depth,
  bevelEnabled: true,
  bevelThickness: 0.025,
  bevelSize: 0.025,
  bevelSegments: 2,
  curveSegments: 10,
});

/** Balão de conversa com cauda e três pontos. */
function whatsapp() {
  const bubble = roundedRect(0.66, 0.46, 0.16);
  const body = new THREE.ExtrudeGeometry(bubble, extrudeOpts(0.1));
  body.translate(0, 0.04, -0.05);
  const tail = new THREE.Shape();
  tail.moveTo(-0.2, -0.16);
  tail.lineTo(-0.3, -0.33);
  tail.lineTo(-0.06, -0.18);
  const tailGeo = new THREE.ExtrudeGeometry(tail, extrudeOpts(0.1));
  tailGeo.translate(0, 0.04, -0.05);
  const dots = [-0.16, 0, 0.16].map((x) => {
    const d = new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16);
    d.rotateX(Math.PI / 2);
    d.translate(x, 0.04, 0.1);
    return d;
  });
  return merge([body, tailGeo, ...dots]);
}

/** Funil hexagonal: entrada larga, etapas e saída qualificada. */
function crm() {
  const lip = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 6);
  lip.translate(0, 0.28, 0);
  const funnel = new THREE.CylinderGeometry(0.36, 0.1, 0.42, 6);
  funnel.translate(0, 0.04, 0);
  const stage = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 6);
  stage.translate(0, 0.06, 0);
  const spout = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 6);
  spout.translate(0, -0.26, 0);
  return merge([lip, funnel, stage, spout]);
}

/** Placas empilhadas, como um rack: os sistemas centrais da empresa. */
function erp() {
  const slabs = [-0.2, 0, 0.2].map((y, i) => {
    const b = new THREE.BoxGeometry(0.56, 0.14, 0.36);
    b.translate(i === 1 ? 0.05 : -0.02, y, 0);
    return b;
  });
  const leds = [-0.2, 0, 0.2].map((y, i) => {
    const l = new THREE.BoxGeometry(0.1, 0.03, 0.02);
    l.translate(i === 1 ? 0.22 : 0.15, y, 0.19);
    return l;
  });
  return merge([...slabs, ...leds]);
}

/** Dois elos hexagonais encaixados: a conexão entre sistemas. */
function apis() {
  const a = new THREE.TorusGeometry(0.22, 0.055, 6, 6);
  a.translate(-0.13, 0, 0);
  const b = new THREE.TorusGeometry(0.22, 0.055, 6, 6);
  b.rotateY(Math.PI / 2);
  b.translate(0.13, 0, 0);
  return merge([a, b]);
}

/** Três discos empilhados: o símbolo clássico de banco de dados. */
function database() {
  const discs = [-0.19, 0, 0.19].map((y) => {
    const c = new THREE.CylinderGeometry(0.3, 0.3, 0.13, 28);
    c.translate(0, y, 0);
    return c;
  });
  return merge(discs);
}

/** Engrenagem extrudada: execução de processos. */
function automation() {
  const teeth = 10;
  const outer = 0.34;
  const inner = 0.27;
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    if (i === 0) s.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
    else s.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    s.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.1, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { ...extrudeOpts(0.1), bevelSegments: 1 });
  g.translate(0, 0, -0.05);
  return merge([g]);
}

/** Casca de icosaedro: o agente. O núcleo luminoso é desenhado à parte. */
function agents() {
  return merge([new THREE.IcosahedronGeometry(0.32, 0)]);
}

const builders: Record<ModuleId, () => THREE.BufferGeometry> = { whatsapp, crm, erp, apis, database, automation, agents };

export function buildModuleGeometry(id: ModuleId) {
  return builders[id]();
}
