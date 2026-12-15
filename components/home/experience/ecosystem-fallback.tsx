'use client';

import { cn } from '@/lib/utils';
import { ecosystem, type ModuleId } from '../content/experience';

/**
 * Versão sem WebGL do ecossistema: o mesmo sistema em SVG, com o mesmo hover e clique.
 * Fica no lugar do canvas quando o navegador não oferece WebGL.
 */
export function EcosystemFallback({
  highlighted,
  onHover,
  onSelect,
}: {
  highlighted: ModuleId | null;
  onHover: (id: ModuleId | null) => void;
  onSelect: (id: ModuleId | null) => void;
}) {
  const n = ecosystem.length;
  const nodes = ecosystem.map((m, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { ...m, x: 200 + Math.cos(a) * 150, y: 200 + Math.sin(a) * 130 };
  });
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden
      className="absolute left-1/2 top-1/2 h-[92%] max-h-[560px] w-auto -translate-x-1/2 -translate-y-1/2 md:left-[70%]"
    >
      <defs>
        <radialGradient id="eco-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e6f6ff" />
          <stop offset="35%" stopColor="#22d3ee" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="130" fill="none" stroke="#22d3ee" strokeOpacity="0.12" strokeDasharray="2 6" />
      {nodes.map((m) => (
        <line
          key={`l-${m.id}`}
          x1="200"
          y1="200"
          x2={m.x}
          y2={m.y}
          stroke="#22d3ee"
          strokeOpacity={highlighted === m.id ? 0.9 : 0.22}
          strokeWidth={highlighted === m.id ? 1.6 : 1}
          className="transition-all duration-300"
        />
      ))}
      <circle cx="200" cy="200" r="70" fill="url(#eco-core)" className="motion-safe:animate-pulse" />
      <circle cx="200" cy="200" r="36" fill="#0b1426" stroke="#a5f3fc" strokeOpacity="0.6" />
      <circle cx="200" cy="200" r="10" fill="#e6f6ff" />
      {nodes.map((m) => (
        <g
          key={m.id}
          onMouseEnter={() => onHover(m.id)}
          onMouseLeave={() => onHover(null)}
          onClick={() => onSelect(m.id)}
          className="cursor-pointer"
        >
          <circle
            cx={m.x}
            cy={m.y}
            r={highlighted === m.id ? 22 : 18}
            fill="#0f1b31"
            stroke="#22d3ee"
            strokeOpacity={highlighted === m.id ? 1 : 0.45}
            className={cn('transition-all duration-300')}
          />
          <text x={m.x} y={m.y + 36} textAnchor="middle" fill="#a5c4d4" fontSize="10" fontFamily="monospace" letterSpacing="1">
            {m.label.toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  );
}
