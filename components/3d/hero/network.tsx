'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { ModuleId } from '@/components/home/content/experience';
import { palette, type QualityProfile } from '@/lib/three/quality';
import { projectLabel } from '../shared/helpers';
import { buildModuleGeometry } from './geometries';
import { ORBIT_ORDER, wrapAngle, type Layout } from './layout';
import type { HeroSignals } from './signals';

// Ângulo (no plano da órbita) em que o módulo selecionado fica: à frente e à esquerda do núcleo,
// entre o texto e o núcleo, longe do painel de detalhes (à direita).
const FOCUS_ANGLE = Math.atan2(0.84, -0.54);
const IDLE_SPIN = 0.06;

type Props = {
  layout: Layout;
  quality: QualityProfile;
  signals: React.MutableRefObject<HeroSignals>;
  labels: React.MutableRefObject<Partial<Record<ModuleId, HTMLElement | null>>>;
  onHover: (id: ModuleId | null) => void;
  onSelect: (id: ModuleId | null) => void;
};

export function Network({ layout, quality, signals, labels, onHover, onSelect }: Props) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const modules = useRef<Partial<Record<ModuleId, THREE.Group | null>>>({});
  const faces = useRef<Partial<Record<ModuleId, THREE.Group | null>>>({});
  const particles = useRef<THREE.InstancedMesh>(null);
  const emphasis = useRef<Record<string, number>>({});

  /* ---------- recursos (criados uma vez, descartados ao sair) ---------- */
  const res = useMemo(() => {
    const perModule = {} as Record<
      ModuleId,
      {
        geo: THREE.BufferGeometry;
        edges: THREE.EdgesGeometry;
        solid: THREE.MeshStandardMaterial;
        edge: THREE.LineBasicMaterial;
        ring: THREE.MeshBasicMaterial;
        spoke: THREE.MeshBasicMaterial;
        spokeGeo: THREE.TubeGeometry;
      }
    >;
    ORBIT_ORDER.forEach((id) => {
      const geo = buildModuleGeometry(id);
      perModule[id] = {
        geo,
        edges: new THREE.EdgesGeometry(geo, 24),
        solid: new THREE.MeshStandardMaterial({
          color: '#16243d',
          metalness: 0.85,
          roughness: 0.3,
          emissive: new THREE.Color(palette.cyan),
          emissiveIntensity: 0.06,
          flatShading: id === 'agents' || id === 'apis',
        }),
        edge: new THREE.LineBasicMaterial({ color: palette.cyanSoft, transparent: true, opacity: 0.5, toneMapped: false }),
        ring: new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, opacity: 0.15, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
        spoke: new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
        spokeGeo: new THREE.TubeGeometry(layout.spokes[id], 48, 0.009, 5, false),
      };
    });
    const bus = layout.bus.map((b) => ({
      ...b,
      geo: new THREE.TubeGeometry(b.curve, 40, 0.005, 4, false),
      mat: new THREE.MeshBasicMaterial({ color: palette.blue, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    }));
    const ringGeo = new THREE.TorusGeometry(0.44, 0.008, 6, 64);
    const hitGeo = new THREE.SphereGeometry(0.62, 12, 12);
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const agentInner = new THREE.OctahedronGeometry(0.13, 0);
    return { perModule, bus, ringGeo, hitGeo, hitMat, agentInner };
  }, [layout]);

  useEffect(
    () => () => {
      Object.values(res.perModule).forEach((m) => {
        m.geo.dispose();
        m.edges.dispose();
        m.solid.dispose();
        m.edge.dispose();
        m.ring.dispose();
        m.spoke.dispose();
        m.spokeGeo.dispose();
      });
      res.bus.forEach((b) => {
        b.geo.dispose();
        b.mat.dispose();
      });
      res.ringGeo.dispose();
      res.hitGeo.dispose();
      res.hitMat.dispose();
      res.agentInner.dispose();
    },
    [res]
  );

  /* ---------- partículas de dados percorrendo os caminhos ---------- */
  const flow = useMemo(() => {
    type P = { curve: THREE.Curve<THREE.Vector3>; owner: ModuleId[]; t0: number; speed: number; reverse: boolean };
    const list: P[] = [];
    ORBIT_ORDER.forEach((id) => {
      for (let k = 0; k < quality.particles; k++) {
        list.push({ curve: layout.spokes[id], owner: [id], t0: k / quality.particles + Math.random() * 0.1, speed: 0.16 + Math.random() * 0.08, reverse: k % 2 === 1 });
      }
    });
    layout.bus.forEach((b) => {
      const n = Math.max(1, Math.floor(quality.particles / 2));
      for (let k = 0; k < n; k++) {
        list.push({ curve: b.curve, owner: [b.from, b.to], t0: k / n + Math.random() * 0.2, speed: 0.1 + Math.random() * 0.05, reverse: false });
      }
    });
    return list;
  }, [layout, quality.particles]);

  const particleGeo = useMemo(() => new THREE.SphereGeometry(0.03, 8, 8), []);
  useEffect(() => () => particleGeo.dispose(), [particleGeo]);

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3() }), []);
  const clockOffset = useRef(0);

  /* ---------- loop ---------- */
  useFrame((state, dt) => {
    const s = signals.current;
    const t = state.clock.elapsedTime;
    const snap = s.reduced ? 1 : 1 - Math.pow(0.0015, dt); // suavização independente de FPS
    const focus = s.active ?? s.hovered;

    // inclinação da órbita: se achata conforme a página rola (visão de "planta" do sistema)
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, 0.26 + s.scroll * 0.5, snap);
      tilt.current.rotation.z = -0.07;
    }

    // rotação da órbita: gira sozinha; com um módulo selecionado, traz ele para a frente
    if (spin.current) {
      if (s.active) {
        const target = layout.angles[s.active] - FOCUS_ANGLE;
        const delta = wrapAngle(target - spin.current.rotation.y);
        spin.current.rotation.y += delta * Math.min(1, snap * 0.9);
      } else if (!s.reduced) {
        spin.current.rotation.y += dt * IDLE_SPIN * (s.hovered ? 0.15 : 1);
      }
    }
    const spinY = spin.current?.rotation.y ?? 0;

    ORBIT_ORDER.forEach((id, i) => {
      const m = res.perModule[id];
      const isFocus = focus === id;
      const target = focus ? (isFocus ? 1 : 0.18) : 0.5;
      const e = (emphasis.current[id] = THREE.MathUtils.lerp(emphasis.current[id] ?? 0.5, target, snap));

      m.solid.emissiveIntensity = 0.04 + e * 0.45;
      m.edge.opacity = 0.18 + e * 0.82;
      m.ring.opacity = 0.06 + e * e * 0.8;
      m.spoke.opacity = 0.08 + e * 0.6;

      const face = faces.current[id];
      if (face) {
        // o módulo encara a câmera mesmo com a órbita girando, com um balanço sutil
        const sway = s.reduced ? 0 : Math.sin(t * 0.6 + i) * 0.22;
        face.rotation.y = -spinY + sway;
        face.position.y = s.reduced ? 0 : Math.sin(t * 0.9 + i * 1.3) * 0.06;
        const sc = THREE.MathUtils.lerp(face.scale.x, isFocus ? 1.12 : 1, snap);
        face.scale.setScalar(sc);
      }

      if (quality.labels) {
        projectLabel(labels.current[id] ?? null, modules.current[id] ?? null, state.camera, state.size, {
          yOffset: 0.72,
          opacity: focus ? (isFocus ? 1 : 0.35) : 0.85,
        });
      }
    });

    res.bus.forEach((b) => {
      const e = Math.max(emphasis.current[b.from] ?? 0.5, emphasis.current[b.to] ?? 0.5);
      b.mat.opacity = 0.05 + e * e * 0.4;
    });

    // partículas: uma matriz por instância, sem alocar nada no loop
    const mesh = particles.current;
    if (mesh) {
      if (!s.reduced) clockOffset.current += dt;
      const time = clockOffset.current;
      flow.forEach((p, k) => {
        const hot = focus != null && p.owner.includes(focus);
        const dim = focus != null && !hot;
        const u = (p.t0 + time * p.speed * (hot ? 2.2 : 1)) % 1;
        p.curve.getPoint(p.reverse ? 1 - u : u, tmp.v);
        // aparece e some nas pontas do caminho
        const edgeFade = Math.sin(u * Math.PI);
        const size = (hot ? 1.6 : dim ? 0.55 : 1) * (0.4 + edgeFade * 0.6);
        tmp.s.setScalar(size);
        tmp.m.compose(tmp.v, tmp.q, tmp.s);
        mesh.setMatrixAt(k, tmp.m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  /* ---------- eventos ---------- */
  const over = (id: ModuleId) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(id);
  };
  const out = () => {
    document.body.style.cursor = '';
    onHover(null);
  };
  const click = (id: ModuleId) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(signals.current.active === id ? null : id);
  };
  useEffect(() => () => void (document.body.style.cursor = ''), []);

  return (
    <group ref={tilt} rotation={[0.26, 0, -0.07]}>
      <group ref={spin}>
        {ORBIT_ORDER.map((id) => {
          const m = res.perModule[id];
          return (
            <group key={id}>
              <mesh geometry={m.spokeGeo} material={m.spoke} />
              <group position={layout.positions[id]} ref={(el) => (modules.current[id] = el)}>
                <group ref={(el) => (faces.current[id] = el)}>
                  <mesh geometry={m.geo} material={m.solid} />
                  <lineSegments geometry={m.edges} material={m.edge} />
                  {id === 'agents' && (
                    <mesh geometry={res.agentInner}>
                      <meshBasicMaterial color={palette.white} toneMapped={false} />
                    </mesh>
                  )}
                </group>
                <mesh geometry={res.ringGeo} material={m.ring} position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]} />
                <mesh geometry={res.hitGeo} material={res.hitMat} onPointerOver={over(id)} onPointerOut={out} onClick={click(id)} />
              </group>
            </group>
          );
        })}
        {res.bus.map((b, i) => (
          <mesh key={i} geometry={b.geo} material={b.mat} />
        ))}
        <instancedMesh ref={particles} args={[particleGeo, undefined, flow.length]} frustumCulled={false}>
          <meshBasicMaterial color={palette.white} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </instancedMesh>
      </group>
    </group>
  );
}
