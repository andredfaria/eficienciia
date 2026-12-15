'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { palette, type QualityProfile } from '@/lib/three/quality';
import { Glow } from '../shared/helpers';
import type { HeroSignals } from './signals';

/** Pontos distribuídos na esfera (Fibonacci) e ligações entre vizinhos: a "rede neural" interna. */
function buildNeural(count: number, radius: number, maxDist: number) {
  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    // leve variação de raio: volume em vez de casca perfeita
    const k = radius * (0.82 + ((i * 37) % 17) / 17 * 0.18);
    pts.push(new THREE.Vector3(Math.cos(t) * r * k, y * k, Math.sin(t) * r * k));
  }
  const nodes = new THREE.BufferGeometry().setFromPoints(pts);
  const seg: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    let links = 0;
    for (let j = i + 1; j < pts.length && links < 3; j++) {
      if (pts[i].distanceTo(pts[j]) < maxDist) {
        seg.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        links++;
      }
    }
  }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  return { nodes, lines };
}

const RINGS = [
  { r: 1.38, tilt: [1.2, 0.2, 0], speed: 0.35 },
  { r: 1.56, tilt: [0.4, 1.1, 0.3], speed: -0.24 },
  { r: 1.74, tilt: [1.7, -0.5, 0.6], speed: 0.16 },
] as const;

export function AICore({ quality, signals }: { quality: QualityProfile; signals: React.MutableRefObject<HeroSignals> }) {
  const group = useRef<THREE.Group>(null);
  const neural = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Group | null)[]>([]);
  const light = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const nucleus = useRef<THREE.Mesh>(null);

  const { shell, edges, neuralGeo, ringGeo, beadGeo } = useMemo(() => {
    const shell = new THREE.IcosahedronGeometry(1, 1);
    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.012, 1));
    const neuralGeo = buildNeural(quality.tier === 'low' ? 90 : 170, 0.66, 0.34);
    const ringGeo = RINGS.map((r) => new THREE.TorusGeometry(r.r, 0.007, 6, 160));
    const beadGeo = new THREE.SphereGeometry(0.035, 12, 12);
    return { shell, edges, neuralGeo, ringGeo, beadGeo };
  }, [quality.tier]);

  useEffect(
    () => () => {
      shell.dispose();
      edges.dispose();
      neuralGeo.nodes.dispose();
      neuralGeo.lines.dispose();
      ringGeo.forEach((g) => g.dispose());
      beadGeo.dispose();
    },
    [shell, edges, neuralGeo, ringGeo, beadGeo]
  );

  useFrame((state, dt) => {
    const s = signals.current;
    const t = state.clock.elapsedTime;
    const motion = s.reduced ? 0 : 1;
    if (group.current) group.current.rotation.y += dt * 0.12 * motion;
    if (neural.current) {
      neural.current.rotation.y -= dt * 0.25 * motion;
      neural.current.rotation.x = Math.sin(t * 0.3) * 0.2 * motion;
    }
    rings.current.forEach((r, i) => {
      if (r) r.rotation.z += dt * RINGS[i].speed * motion;
    });

    // a luz do núcleo responde ao cursor e ao módulo em foco
    const focus = s.hovered || s.active ? 1 : 0;
    const near = 1 - Math.min(1, Math.hypot(s.pointer.x, s.pointer.y));
    const breathe = motion ? Math.sin(t * 1.6) * 0.5 + 0.5 : 0.5;
    const target = 5 + near * 4 + focus * 5 + breathe * 2;
    if (light.current) light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, target, s.reduced ? 1 : 0.08);
    if (halo.current) halo.current.opacity = THREE.MathUtils.lerp(halo.current.opacity, 0.42 + focus * 0.22 + breathe * 0.12, s.reduced ? 1 : 0.08);
    if (edgeMat.current) edgeMat.current.opacity = 0.22 + focus * 0.18 + near * 0.1;
    if (nucleus.current) nucleus.current.scale.setScalar(1 + breathe * 0.12 + focus * 0.1);
  });

  return (
    <group>
      <pointLight ref={light} color={palette.cyan} intensity={6} distance={9} decay={1.6} />
      <Glow color={palette.electric} scale={9} opacity={0.32} />
      <Glow color={palette.cyan} scale={3.4} opacity={0.6} materialRef={halo} />

      <group ref={group}>
        <mesh geometry={shell}>
          {quality.glass ? (
            <meshPhysicalMaterial
              color="#bfefff"
              transmission={1}
              thickness={0.8}
              roughness={0.12}
              ior={1.35}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.1}
              iridescence={0.6}
              iridescenceIOR={1.3}
              attenuationColor={palette.cyan}
              attenuationDistance={2.5}
              flatShading
              transparent
              opacity={0.95}
            />
          ) : (
            <meshStandardMaterial color="#9fe7ff" metalness={0.3} roughness={0.06} transparent opacity={0.16} depthWrite={false} flatShading />
          )}
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial ref={edgeMat} color={palette.cyanSoft} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>
      </group>

      <group ref={neural}>
        <lineSegments geometry={neuralGeo.lines}>
          <lineBasicMaterial color={palette.cyan} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </lineSegments>
        <points geometry={neuralGeo.nodes}>
          <pointsMaterial color={palette.white} size={0.05} sizeAttenuation transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      </group>

      <mesh ref={nucleus}>
        <icosahedronGeometry args={[0.14, 2]} />
        <meshBasicMaterial color={palette.white} toneMapped={false} />
      </mesh>

      {RINGS.map((r, i) => (
        <group key={i} rotation={[r.tilt[0], r.tilt[1], r.tilt[2]]}>
          <group ref={(el) => (rings.current[i] = el)}>
            <mesh geometry={ringGeo[i]}>
              <meshStandardMaterial color="#9fdcf0" metalness={1} roughness={0.25} emissive={palette.cyan} emissiveIntensity={0.25} />
            </mesh>
            <mesh geometry={beadGeo} position={[r.r, 0, 0]}>
              <meshBasicMaterial color={palette.white} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
