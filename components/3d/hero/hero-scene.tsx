'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber';
import type { ModuleId } from '@/components/home/content/experience';
import { palette, type QualityProfile } from '@/lib/three/quality';
import { AdaptiveDpr, Dust, StudioEnvironment, useCompiledScene } from '../shared/helpers';
import { AICore } from './ai-core';
import { buildLayout } from './layout';
import { Network } from './network';
import type { HeroSignals } from './signals';

export type HeroSceneProps = {
  quality: QualityProfile;
  signals: React.MutableRefObject<HeroSignals>;
  labels: React.MutableRefObject<Partial<Record<ModuleId, HTMLElement | null>>>;
  running: boolean;
  onHover: (id: ModuleId | null) => void;
  onSelect: (id: ModuleId | null) => void;
  onReady: (state: RootState) => void;
};

/** Câmera: reage ao mouse, à rolagem e ao módulo em foco. Desloca o enquadramento para a direita no desktop. */
function Rig({ signals }: { signals: React.MutableRefObject<HeroSignals> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const look = useMemo(() => new THREE.Vector3(), []);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const offset = useRef(0);

  // no desktop o texto ocupa a esquerda: a cena vai para a direita sem perder a perspectiva central
  useEffect(() => {
    const compact = signals.current.compact;
    offset.current = compact ? 0 : -size.width * 0.23;
    camera.setViewOffset(size.width, size.height, offset.current, 0, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, size, signals]);

  useFrame((_, dt) => {
    const s = signals.current;
    const snap = s.reduced ? 1 : 1 - Math.pow(0.02, dt);
    const focused = s.active ? 1 : 0;
    const baseZ = s.compact ? 11.4 : 12.6;
    // no celular a cena é um bloco abaixo do texto: a rolagem quase não mexe na câmera
    const scroll = s.compact ? s.scroll * 0.25 : s.scroll;

    goal.set(
      s.pointer.x * 0.8 - focused * 0.3,
      1.2 - s.pointer.y * 0.45 + scroll * 3.4 - focused * 0.35,
      baseZ - focused * 0.9 + scroll * 1.2
    );
    camera.position.lerp(goal, snap);
    look.lerp(goal.set(0, -scroll * 1.1 - focused * 0.1, 0), snap);
    camera.lookAt(look);
  });
  return null;
}

/** Piso técnico: uma grade que some na névoa, dá chão e escala à cena. */
function Floor() {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(40, 64, palette.cyan, '#1e3a5f');
    const mat = g.material as THREE.LineBasicMaterial;
    mat.transparent = true;
    mat.opacity = 0.16;
    mat.depthWrite = false;
    return g;
  }, []);
  useEffect(
    () => () => {
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
    },
    [grid]
  );
  return <primitive object={grid} position={[0, -2.6, 0]} />;
}

export default function HeroScene({ quality, signals, labels, running, onHover, onSelect, onReady }: HeroSceneProps) {
  const layout = useMemo(() => buildLayout(signals.current.compact ? 2.7 : 3.1), [signals]);
  const { compiled, onCreated } = useCompiledScene(onReady);
  const frameloop = !running || !compiled ? 'never' : signals.current.reduced ? 'demand' : 'always';

  return (
    <Canvas
      dpr={quality.dpr}
      frameloop={frameloop}
      gl={{ antialias: quality.antialias, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 36, near: 0.1, far: 60, position: [0, 1.2, 12.6] }}
      onCreated={onCreated}
      onPointerMissed={() => onSelect(null)}
      aria-hidden
    >
      <fog attach="fog" args={[palette.ink, 9, 26]} />
      {/* aparelhos fracos: sem mapa de ambiente (economiza shaders e renderizações na abertura) */}
      {quality.tier === 'low' ? <hemisphereLight args={['#93c5fd', '#0b1220', 0.9]} /> : <StudioEnvironment intensity={0.4} />}
      <ambientLight intensity={0.15} />
      <directionalLight position={[-6, 5, 4]} intensity={0.9} color="#93c5fd" />
      <directionalLight position={[6, -2, -6]} intensity={1.4} color={palette.electric} />

      <AdaptiveDpr />
      <Rig signals={signals} />
      <AICore quality={quality} signals={signals} />
      <Network layout={layout} quality={quality} signals={signals} labels={labels} onHover={onHover} onSelect={onSelect} />
      <Dust count={quality.dust} />
      <Floor />
    </Canvas>
  );
}
