'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import { palette, type QualityProfile } from '@/lib/three/quality';
import { AdaptiveDpr, Dust, Glow, StudioEnvironment, projectLabel, useCompiledScene } from '../shared/helpers';

/**
 * Ciclo 4E em 3D. `signals.current.c` vai de 0 a 4: a parte inteira é a etapa,
 * e de 3.7 a 4 o anel volta para "Escutar" (o ciclo fecha e recomeça).
 */
export type CycleSignals = { c: number; reduced: boolean; compact: boolean };

const R = 2.3;
const STEPS = 4;
const stationAngle = (i: number) => Math.PI / 2 - (i * Math.PI * 2) / STEPS;
const ease = (x: number) => x * x * (3 - 2 * x);

/** Rotação do anel para a posição contínua c: parado no meio de cada etapa, gira no fim dela. */
function ringRotation(c: number) {
  const base = Math.floor(Math.min(c, 3.999));
  const f = c - base;
  const m = THREE.MathUtils.clamp((f - 0.68) / 0.32, 0, 1);
  return -(base + ease(m)) * (Math.PI / 2);
}

/** O anel como curva: u = 0 em "Escutar", seguindo o sentido do ciclo. */
class LoopPath extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  getPoint(u: number, target = new THREE.Vector3()) {
    const a = stationAngle(0) - u * Math.PI * 2;
    return target.set(Math.cos(a) * R, 0, Math.sin(a) * R);
  }
}

/* ---------------- emblemas de cada etapa ---------------- */

function useMetal() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#16243d',
        metalness: 0.85,
        roughness: 0.3,
        emissive: new THREE.Color(palette.cyan),
        emissiveIntensity: 0.1,
      }),
    []
  );
}

type EmblemProps = { emphasis: React.MutableRefObject<number[]>; index: number; reduced: boolean };

/** Escutar: ondas que se expandem e sinais chegando ao centro (entrada de informação). */
function Listen({ emphasis, index, reduced }: EmblemProps) {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const dots = useRef<THREE.InstancedMesh>(null);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.42, 0.012, 6, 64), []);
  const dotGeo = useMemo(() => new THREE.SphereGeometry(0.03, 8, 8), []);
  const mats = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => [ringGeo, dotGeo, ...mats].forEach((x) => x.dispose()), [ringGeo, dotGeo, mats]);

  useFrame((state) => {
    const t = reduced ? 0.4 : state.clock.elapsedTime;
    const e = emphasis.current[index];
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = (t * 0.45 + i / 3) % 1;
      r.scale.setScalar(0.35 + k * 0.9);
      mats[i].opacity = (1 - k) * (0.25 + e * 0.75);
    });
    if (dots.current) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const k = 1 - ((t * 0.35 + i * 0.13) % 1);
        tmp.position.set(Math.cos(a) * (0.15 + k * 0.85), Math.sin(a * 2) * 0.15, Math.sin(a) * (0.15 + k * 0.85));
        tmp.scale.setScalar(0.4 + (1 - k) * 0.8 * e + 0.2);
        tmp.updateMatrix();
        dots.current.setMatrixAt(i, tmp.matrix);
      }
      dots.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (rings.current[i] = el)} geometry={ringGeo} material={mats[i]} />
      ))}
      <mesh>
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshBasicMaterial color={palette.white} toneMapped={false} />
      </mesh>
      <instancedMesh ref={dots} args={[dotGeo, undefined, 10]}>
        <meshBasicMaterial color={palette.cyanSoft} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/** Explorar: estrutura em malha atravessada por um plano de varredura (diagnóstico). */
function Explore({ emphasis, index, reduced }: EmblemProps) {
  const scan = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Group>(null);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.42, 1)), []);
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: palette.cyanSoft, transparent: true, toneMapped: false }), []);
  const scanMat = useMemo(() => new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), []);
  useEffect(() => () => [edges, edgeMat, scanMat].forEach((x) => x.dispose()), [edges, edgeMat, scanMat]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const e = emphasis.current[index];
    if (scan.current && !reduced) scan.current.position.y = Math.sin(t * 1.4) * 0.36;
    scanMat.opacity = 0.08 + e * 0.32;
    edgeMat.opacity = 0.25 + e * 0.65;
    if (shell.current && !reduced) shell.current.rotation.y += dt * 0.3;
  });

  return (
    <group>
      <group ref={shell}>
        <lineSegments geometry={edges} material={edgeMat} />
        {[
          [0.26, 0.2, 0.25],
          [-0.3, -0.1, 0.22],
          [0.05, -0.3, -0.28],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color={palette.white} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh ref={scan} rotation={[-Math.PI / 2, 0, 0]} material={scanMat}>
        <circleGeometry args={[0.52, 48]} />
      </mesh>
    </group>
  );
}

/** Executar: módulos montando uma estrutura, peça por peça (construção e integração). */
function Execute({ emphasis, index, reduced }: EmblemProps) {
  const cubes = useRef<THREE.InstancedMesh>(null);
  const metal = useMetal();
  const geo = useMemo(() => new THREE.BoxGeometry(0.17, 0.17, 0.17), []);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const slots = useMemo(() => {
    const s: [number, number, number][] = [];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (y === 0 || (x + y) % 2 === 0 || y === 1) s.push([(x - 1) * 0.2, y * 0.2 - 0.2, 0]);
    return s;
  }, []);
  useEffect(() => () => [geo, metal].forEach((x) => x.dispose()), [geo, metal]);

  useFrame((state) => {
    const e = emphasis.current[index];
    metal.emissiveIntensity = 0.06 + e * 0.5;
    const cycle = reduced ? 10 : (state.clock.elapsedTime * 1.3) % (slots.length + 4);
    if (!cubes.current) return;
    slots.forEach((p, i) => {
      // peças descem para o lugar em sequência; o conjunto se desfaz e recomeça
      const k = THREE.MathUtils.clamp(cycle - i, 0, 1);
      const settle = ease(k);
      tmp.position.set(p[0], p[1] + (1 - settle) * 0.5, p[2]);
      tmp.scale.setScalar(Math.max(0.001, settle));
      tmp.updateMatrix();
      cubes.current!.setMatrixAt(i, tmp.matrix);
    });
    cubes.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={cubes} args={[geo, metal, slots.length]} />;
}

/** Evoluir: barras crescentes e uma seta que dá a volta (melhoria contínua). */
function Evolve({ emphasis, index, reduced }: EmblemProps) {
  const metal = useMetal();
  const arrow = useRef<THREE.Group>(null);
  const arrowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, toneMapped: false }), []);
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => () => [metal, arrowMat].forEach((x) => x.dispose()), [metal, arrowMat]);

  useFrame((state, dt) => {
    const e = emphasis.current[index];
    metal.emissiveIntensity = 0.06 + e * 0.5;
    arrowMat.opacity = 0.3 + e * 0.7;
    if (arrow.current && !reduced) arrow.current.rotation.y -= dt * 0.6;
    const t = state.clock.elapsedTime;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = 0.14 + i * 0.13 + (reduced ? 0 : Math.sin(t * 1.5 + i) * 0.02 * e);
      b.scale.y = h;
      b.position.y = -0.3 + h / 2;
    });
  });

  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => (bars.current[i] = el)} position={[(i - 1.5) * 0.15, 0, 0]} material={metal}>
          <boxGeometry args={[0.1, 1, 0.1]} />
        </mesh>
      ))}
      <group ref={arrow}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={arrowMat}>
          <torusGeometry args={[0.5, 0.014, 6, 64, Math.PI * 1.6]} />
        </mesh>
        <mesh position={[0.5, 0, 0]} rotation={[0, 0, 0]} material={arrowMat}>
          <coneGeometry args={[0.05, 0.13, 12]} />
        </mesh>
      </group>
    </group>
  );
}

const EMBLEMS = [Listen, Explore, Execute, Evolve];

/* ---------------- anel ---------------- */

function Cycle({ quality, signals, labels }: { quality: QualityProfile; signals: React.MutableRefObject<CycleSignals>; labels: React.MutableRefObject<(HTMLElement | null)[]> }) {
  const ring = useRef<THREE.Group>(null);
  const stations = useRef<(THREE.Group | null)[]>([]);
  const halos = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pulse = useRef<THREE.Group>(null);
  const trail = useRef<THREE.InstancedMesh>(null);
  const hubArcs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const emphasis = useRef([1, 0.25, 0.25, 0.25]);
  const smoothC = useRef(0);
  const reduced = signals.current.reduced;

  const res = useMemo(() => {
    const track = new THREE.TorusGeometry(R, 0.016, 10, 220);
    // arco de progresso: tubo ao longo do anel, revelado com drawRange
    const progress = new THREE.TubeGeometry(new LoopPath(), 256, 0.035, 6, false);
    const chevron = new THREE.ConeGeometry(0.045, 0.12, 8);
    const pedestal = new THREE.CylinderGeometry(0.5, 0.56, 0.08, 6);
    const halo = new THREE.TorusGeometry(0.62, 0.01, 6, 64);
    const trailGeo = new THREE.SphereGeometry(0.05, 10, 10);
    return { track, progress, chevron, pedestal, halo, trailGeo };
  }, []);
  const metal = useMetal();
  useEffect(() => () => [...Object.values(res), metal].forEach((x) => x.dispose()), [res, metal]);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const world = useMemo(() => new THREE.Vector3(), []);
  const chevrons = useMemo(
    () =>
      Array.from({ length: 16 }, (_, k) => {
        const a = stationAngle(0) - ((k + 0.5) / 16) * Math.PI * 2;
        const tangent = new THREE.Vector3(Math.sin(a), 0, -Math.cos(a));
        return {
          position: new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R),
          quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent),
        };
      }),
    []
  );

  useFrame((state, dt) => {
    const s = signals.current;
    const snap = s.reduced ? 1 : 1 - Math.pow(0.004, dt);
    smoothC.current = THREE.MathUtils.lerp(smoothC.current, s.c, snap);
    const c = smoothC.current;
    const step = Math.min(3, Math.floor(c + 0.001));
    const t = state.clock.elapsedTime;

    if (ring.current) ring.current.rotation.y = ringRotation(c);

    // arco aceso até a posição atual; fecha o círculo no fim
    const fraction = THREE.MathUtils.clamp(c / 4 + 0.02, 0.02, 1);
    const total = res.progress.index!.count;
    res.progress.setDrawRange(0, Math.floor((total * fraction) / 6) * 6);

    for (let i = 0; i < STEPS; i++) {
      const target = i === step ? 1 : 0.22;
      emphasis.current[i] = THREE.MathUtils.lerp(emphasis.current[i], target, snap);
      const e = emphasis.current[i];
      const st = stations.current[i];
      if (st) {
        const sc = 0.85 + e * 0.3;
        st.scale.setScalar(sc);
        // emblemas encaram a câmera
        st.rotation.y = -(ring.current?.rotation.y ?? 0);
      }
      const h = halos.current[i];
      if (h) h.opacity = 0.05 + e * 0.7;
      const arc = hubArcs.current[i];
      if (arc) arc.opacity = 0.08 + e * 0.8;
      // rótulo abaixo da estação na metade da frente; acima na de trás (não cobre o núcleo central)
      const front = st ? st.getWorldPosition(world).z > 0.4 : true;
      projectLabel(labels.current[i] ?? null, st ?? null, state.camera, state.size, {
        yOffset: front ? -0.62 : 1.35,
        fade: false,
        // no celular só a etapa atual tem rótulo (não sobra espaço nas laterais)
        opacity: s.compact ? Math.max(0, (e - 0.45) / 0.55) : 0.45 + e * 0.55,
      });
    }

    // pulso que nunca para: a continuidade do ciclo
    const speed = s.reduced ? 0 : 0.18;
    const head = (t * speed) % 1;
    const pos = (u: number, target: THREE.Vector3) => {
      const a = stationAngle(0) - u * Math.PI * 2;
      return target.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    };
    if (pulse.current) pos(head, pulse.current.position);
    if (trail.current) {
      for (let k = 0; k < 8; k++) {
        pos((head - (k + 1) * 0.008 + 1) % 1, tmp.position);
        tmp.scale.setScalar(1 - k / 9);
        tmp.updateMatrix();
        trail.current.setMatrixAt(k, tmp.matrix);
      }
      trail.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* núcleo central: o mesmo "cérebro" do hero, agora no centro do método */}
      <group position={[0, 0.25, 0]} scale={0.85}>
        <mesh>
          <icosahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial color="#7dd3fc" metalness={0.3} roughness={0.1} transparent opacity={0.25} flatShading />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.1, 2]} />
          <meshBasicMaterial color={palette.white} toneMapped={false} />
        </mesh>
        <Glow color={palette.cyan} scale={1.6} opacity={0.7} />
        <pointLight color={palette.cyan} intensity={4} distance={6} decay={1.6} />
      </group>
      <group ref={ring}>
        {/* indicador no centro: um arco por etapa, apontando para a sua estação */}
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, 0, -stationAngle(i) - Math.PI / 4 + 0.06]}>
              <ringGeometry args={[0.78, 0.86, 32, 1, 0, Math.PI / 2 - 0.12]} />
              <meshBasicMaterial
                ref={(el) => (hubArcs.current[i] = el)}
                color={palette.cyan}
                transparent
                opacity={0.1}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>

        <mesh geometry={res.track} rotation={[Math.PI / 2, 0, 0]} material={metal} />
        <mesh geometry={res.progress}>
          <meshBasicMaterial color={palette.cyan} transparent opacity={0.85} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* setas de direção ao longo do anel, apontando no sentido do ciclo */}
        {chevrons.map((ch, k) => (
          <mesh key={k} geometry={res.chevron} position={ch.position} quaternion={ch.quaternion}>
            <meshBasicMaterial color={palette.blue} transparent opacity={0.45} toneMapped={false} />
          </mesh>
        ))}
        <group ref={pulse}>
          <mesh>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color={palette.white} toneMapped={false} />
          </mesh>
          <Glow color={palette.cyan} scale={0.9} opacity={0.9} />
        </group>
        <instancedMesh ref={trail} args={[res.trailGeo, undefined, 8]} frustumCulled={false}>
          <meshBasicMaterial color={palette.cyan} transparent opacity={0.6} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
        </instancedMesh>

        {EMBLEMS.map((Emblem, i) => {
          const a = stationAngle(i);
          return (
            <group key={i} position={[Math.cos(a) * R, 0, Math.sin(a) * R]}>
              <mesh geometry={res.pedestal} material={metal} position={[0, -0.04, 0]} />
              <mesh geometry={res.halo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <meshBasicMaterial ref={(el) => (halos.current[i] = el)} color={palette.cyan} transparent opacity={0.2} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
              <group ref={(el) => (stations.current[i] = el)}>
                <group position={[0, 0.62, 0]}>
                  <Emblem emphasis={emphasis} index={i} reduced={reduced} />
                </group>
              </group>
            </group>
          );
        })}
      </group>
      <Dust count={Math.round(quality.dust / 2)} radius={12} />
    </group>
  );
}

export default function CycleScene({
  quality,
  signals,
  labels,
  running,
  onReady,
}: {
  quality: QualityProfile;
  signals: React.MutableRefObject<CycleSignals>;
  labels: React.MutableRefObject<(HTMLElement | null)[]>;
  running: boolean;
  onReady: (state: RootState) => void;
}) {
  const compact = signals.current.compact;
  const { compiled, onCreated } = useCompiledScene(onReady);
  return (
    <Canvas
      dpr={quality.dpr}
      frameloop={!running || !compiled ? 'never' : signals.current.reduced ? 'demand' : 'always'}
      gl={{ antialias: quality.antialias, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 36, near: 0.1, far: 50, position: compact ? [0, 4.1, 8] : [0, 3.6, 8.2] }}
      onCreated={(state) => {
        state.camera.lookAt(0, compact ? -0.1 : 0.1, 0);
        onCreated(state);
      }}
      aria-hidden
    >
      <fog attach="fog" args={[palette.ink, 8, 20]} />
      {quality.tier === 'low' ? <hemisphereLight args={['#93c5fd', '#0b1220', 0.9]} /> : <StudioEnvironment intensity={0.35} />}
      <ambientLight intensity={0.2} />
      <directionalLight position={[-4, 6, 3]} intensity={0.8} color="#93c5fd" />
      <AdaptiveDpr />
      <Cycle quality={quality} signals={signals} labels={labels} />
    </Canvas>
  );
}
