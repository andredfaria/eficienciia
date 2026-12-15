'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Controla o ciclo de vida de uma cena 3D pela posição na página:
 * - `mounted`: a cena entra no DOM quando chega perto da tela (e sai quando fica bem longe,
 *   liberando o contexto WebGL);
 * - `visible`: só renderiza quadros enquanto está de fato na tela.
 */
export function useViewportPresence(ref: RefObject<HTMLElement>, { mountMargin = '600px', unmountMargin = '1600px' } = {}) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: mountMargin });
    const far = new IntersectionObserver(([e]) => !e.isIntersecting && setMounted(false), { rootMargin: unmountMargin });
    const onScreen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' });

    near.observe(el);
    far.observe(el);
    onScreen.observe(el);
    return () => {
      near.disconnect();
      far.disconnect();
      onScreen.disconnect();
    };
  }, [ref, mountMargin, unmountMargin]);

  return { mounted, visible };
}
