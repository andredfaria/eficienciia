import type { ModuleId } from '@/components/home/content/experience';

/**
 * Estado compartilhado entre o HTML do hero e a cena 3D. É um objeto mutável (ref):
 * o loop de animação lê a cada quadro sem provocar re-render no React.
 */
export type HeroSignals = {
  pointer: { x: number; y: number }; // -1..1
  scroll: number; // 0 (topo) .. 1 (hero fora da tela)
  hovered: ModuleId | null;
  active: ModuleId | null;
  reduced: boolean;
  compact: boolean; // celular: câmera mais afastada, cena centralizada
};

export const createSignals = (): HeroSignals => ({
  pointer: { x: 0, y: 0 },
  scroll: 0,
  hovered: null,
  active: null,
  reduced: false,
  compact: false,
});
