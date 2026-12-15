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
  // glass (transmissão) fica desligado em todos: dobrava o custo de cada quadro por pouco ganho visual
  high: { tier: 'high', dpr: [1, 1.5], particles: 5, dust: 500, glass: false, labels: true, antialias: true },
  medium: { tier: 'medium', dpr: [1, 1.25], particles: 3, dust: 260, glass: false, labels: true, antialias: true },
  low: { tier: 'low', dpr: [0.85, 1], particles: 2, dust: 120, glass: false, labels: false, antialias: false },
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

/**
 * WebGL disponível? Checagem barata (só a API). Criar um contexto de teste custava ~1 s em aparelhos
 * fracos; se a criação real falhar, o SceneBoundary mostra a versão em SVG.
 */
export function hasWebGL(): boolean {
  if (webgl !== null) return webgl;
  if (typeof window === 'undefined') return false;
  webgl = 'WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window;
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
