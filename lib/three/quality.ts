// Níveis de qualidade das cenas 3D. Decididos uma vez no cliente, a partir de tela, CPU e memória.
export type Quality = 'high' | 'medium' | 'low';

export type QualityProfile = {
  tier: Quality;
  dpr: [number, number];
  particles: number; // partículas de dados por conexão
  dust: number; // poeira de fundo
  glass: boolean; // material com transmissão (caro: um passe extra de render)
  labels: boolean; // rótulos HTML projetados sobre os módulos
  antialias: boolean;
};

const PROFILES: Record<Quality, QualityProfile> = {
  high: { tier: 'high', dpr: [1, 1.75], particles: 6, dust: 900, glass: true, labels: true, antialias: true },
  medium: { tier: 'medium', dpr: [1, 1.4], particles: 4, dust: 450, glass: false, labels: true, antialias: true },
  low: { tier: 'low', dpr: [1, 1.25], particles: 2, dust: 180, glass: false, labels: false, antialias: false },
};

export function detectQuality(): QualityProfile {
  if (typeof window === 'undefined') return PROFILES.medium;
  const w = window.innerWidth;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  if (w < 768 || memory <= 2 || cores <= 2) return PROFILES.low;
  if (w < 1200 || coarse || cores <= 4 || memory <= 4) return PROFILES.medium;
  return PROFILES.high;
}

let webgl: boolean | null = null;

/** WebGL disponível? Testado uma vez e descartado em seguida. */
export function hasWebGL(): boolean {
  if (webgl !== null) return webgl;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    webgl = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/** Paleta das cenas: a mesma do site (.ef em globals.css). */
export const palette = {
  ink: '#070d19',
  ink2: '#0b1220',
  cyan: '#22d3ee',
  cyanSoft: '#a5f3fc',
  blue: '#3b82f6',
  electric: '#2563eb',
  steel: '#94a3b8',
  white: '#e6f6ff',
};
