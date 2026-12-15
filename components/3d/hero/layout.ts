import * as THREE from 'three';
import type { ModuleId } from '@/components/home/content/experience';

// Ordem na órbita: vizinhos lógicos ficam lado a lado, para que o "barramento" externo
// conte a história do fluxo (WhatsApp → Agentes → CRM → Automação → ERP → Banco → APIs → WhatsApp).
export const ORBIT_ORDER: ModuleId[] = ['whatsapp', 'agents', 'crm', 'automation', 'erp', 'database', 'apis'];

export const CORE_RADIUS = 1;

export type Layout = {
  radius: number;
  angles: Record<ModuleId, number>;
  positions: Record<ModuleId, THREE.Vector3>;
  spokes: Record<ModuleId, THREE.QuadraticBezierCurve3>; // núcleo → módulo
  bus: { from: ModuleId; to: ModuleId; curve: THREE.QuadraticBezierCurve3 }[]; // módulo → vizinho
};

export function buildLayout(radius: number): Layout {
  const angles = {} as Record<ModuleId, number>;
  const positions = {} as Record<ModuleId, THREE.Vector3>;
  const spokes = {} as Record<ModuleId, THREE.QuadraticBezierCurve3>;
  const n = ORBIT_ORDER.length;

  ORBIT_ORDER.forEach((id, i) => {
    const a = Math.PI / 2 - (i / n) * Math.PI * 2;
    angles[id] = a;
    // altura alternada: a órbita ganha volume sem parecer aleatória
    const y = Math.sin(i * 2.4) * 0.45;
    positions[id] = new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
  });

  ORBIT_ORDER.forEach((id) => {
    const end = positions[id].clone();
    const dir = end.clone().normalize();
    const start = dir.clone().multiplyScalar(CORE_RADIUS * 1.08);
    const tip = end.clone().sub(dir.clone().multiplyScalar(0.48));
    const mid = start.clone().lerp(tip, 0.5);
    mid.y += 0.55;
    spokes[id] = new THREE.QuadraticBezierCurve3(start, mid, tip);
  });

  const bus = ORBIT_ORDER.map((from, i) => {
    const to = ORBIT_ORDER[(i + 1) % n];
    const a = positions[from];
    const b = positions[to];
    const dirA = a.clone().normalize();
    const dirB = b.clone().normalize();
    const start = a.clone().add(dirB.clone().sub(dirA).multiplyScalar(0.18));
    const end = b.clone().add(dirA.clone().sub(dirB).multiplyScalar(0.18));
    const mid = start.clone().lerp(end, 0.5).multiplyScalar(1.22);
    mid.y -= 0.15;
    return { from, to, curve: new THREE.QuadraticBezierCurve3(start, mid, end) };
  });

  return { radius, angles, positions, spokes, bus };
}

/** Menor rotação entre dois ângulos, em [-π, π]. */
export function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
