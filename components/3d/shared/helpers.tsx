'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type RootState } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------------- textura de brilho (gerada uma vez, sem arquivo) ---------------- */

let glowTexture: THREE.CanvasTexture | null = null;

export function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

/** Sprite de brilho aditivo: dá a sensação de luz volumétrica sem pós-processamento. */
export function Glow({
  color,
  scale = 1,
  opacity = 1,
  position,
  materialRef,
}: {
  color: string;
  scale?: number;
  opacity?: number;
  position?: [number, number, number];
  materialRef?: React.Ref<THREE.SpriteMaterial>;
}) {
  const map = useMemo(() => getGlowTexture(), []);
  return (
    <sprite scale={[scale, scale, 1]} position={position}>
      <spriteMaterial
        ref={materialRef}
        map={map}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

/* ---------------- ambiente para reflexos nos metais ---------------- */

export function StudioEnvironment({ intensity = 0.35 }: { intensity?: number }) {
  const { gl, scene } = useThree();
  // layout effect: o ambiente já existe quando a cena é compilada (senão os materiais recompilam no 1º quadro)
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      room.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
    };
  }, [gl, scene, intensity]);
  return null;
}

/* ---------------- desempenho ---------------- */

/**
 * Reduz a resolução do canvas se o aparelho não sustenta ~40 fps. Só desce (nunca sobe de volta),
 * para não ficar oscilando.
 */
export function AdaptiveDpr({ min = 0.7 }: { min?: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const acc = useRef({ t: 0, n: 0 });
  useFrame((state, dt) => {
    if (dt > 0.25) return; // aba voltando do segundo plano, etc.
    const a = acc.current;
    a.t += dt;
    a.n += 1;
    if (a.n < 40) return;
    const avg = a.t / a.n;
    a.t = 0;
    a.n = 0;
    const current = state.viewport.dpr;
    if (avg > 1 / 40 && current > min) setDpr(Math.max(min, current - 0.25));
  });
  return null;
}

/**
 * Compila os shaders de forma assíncrona (KHR_parallel_shader_compile) antes do primeiro quadro.
 * Enquanto isso o canvas fica parado: nada de travar a página com a compilação.
 */
export function useCompiledScene(onReady: (state: RootState) => void) {
  const [compiled, setCompiled] = useState(false);
  const onCreated = (state: RootState) => {
    state.gl.setClearColor(0x000000, 0);
    // em produção, não conferir cada shader de forma síncrona: isso travava a página até o fim da compilação
    state.gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
    const done = () => {
      setCompiled(true);
      onReady(state);
    };
    const gl = state.gl as THREE.WebGLRenderer & { compileAsync?: THREE.WebGLRenderer['compileAsync'] };
    if (gl.compileAsync) gl.compileAsync(state.scene, state.camera).then(done, done);
    else done();
  };
  return { compiled, onCreated };
}

/* ---------------- poeira de fundo (profundidade) ---------------- */

export function Dust({ count, radius = 16, color = '#7dd3fc', speed = 0.01 }: { count: number; radius?: number; color?: string; speed?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // casca esférica: nada colado na câmera nem no centro
      const r = radius * (0.35 + Math.random() * 0.65);
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.cos(p) * 0.6;
      pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count, radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial color={color} size={0.035} sizeAttenuation transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------------- rótulos HTML projetados ---------------- */

const tmp = new THREE.Vector3();

/**
 * Posiciona elementos HTML sobre objetos 3D escrevendo direto no style (sem estado React no loop).
 * `fade` reduz a opacidade de quem está atrás do centro da cena.
 */
export function projectLabel(
  el: HTMLElement | null,
  object: THREE.Object3D | null,
  camera: THREE.Camera,
  size: { width: number; height: number },
  { yOffset = 0, fade = true, opacity = 1 }: { yOffset?: number; fade?: boolean; opacity?: number } = {}
) {
  if (!el || !object) return;
  object.getWorldPosition(tmp);
  tmp.y += yOffset;
  const depth = tmp.z;
  tmp.project(camera);
  const x = (tmp.x * 0.5 + 0.5) * size.width;
  const y = (-tmp.y * 0.5 + 0.5) * size.height;
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  const behind = fade ? THREE.MathUtils.clamp((depth + 1.2) / 2.4, 0.25, 1) : 1;
  el.style.opacity = String(behind * opacity);
}

/** Descarta geometria e materiais de um objeto quando o componente sai. */
export function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}
