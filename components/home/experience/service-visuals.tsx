'use client';

import { createContext, useContext } from 'react';
import { motion } from 'framer-motion';
import { EASE, useReducedClient } from '../primitives';

/** false quando o palco está fora da tela: as animações em loop param. */
export const VisualPlaying = createContext(true);
const useStill = () => {
  const reduced = useReducedClient();
  const playing = useContext(VisualPlaying);
  return reduced || !playing;
};

// Composições visuais das três frentes. SVG animado: leve, nítido em qualquer tela e sem outro contexto WebGL.
// São ilustrações (aria-hidden): a informação está no texto ao lado.

const C = { cyan: '#22d3ee', soft: '#a5f3fc', blue: '#3b82f6', line: '#22304a', panel: '#0d1729', dim: '#5f7a93' };

/** Consultoria: mapa de processos sendo analisado; duas etapas viram oportunidades priorizadas. */
export function ConsultingVisual() {
  const reduced = useStill();
  const nodes = [
    { x: 40, y: 60, w: 92, label: 'Entrada' },
    { x: 172, y: 60, w: 92, label: 'Triagem' },
    { x: 304, y: 30, w: 92, label: 'Cadastro', hot: true },
    { x: 304, y: 100, w: 92, label: 'Aprovação' },
    { x: 172, y: 170, w: 92, label: 'Relatório', hot: true },
    { x: 304, y: 170, w: 92, label: 'Entrega' },
  ];
  const links = [
    'M132 78 H172',
    'M264 78 C284 78 284 48 304 48',
    'M264 78 C284 78 284 118 304 118',
    'M350 136 V150 C350 160 240 155 218 170',
    'M264 188 H304',
  ];
  return (
    <svg viewBox="0 0 440 260" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="scan" x1="0" x2="1">
          <stop offset="0" stopColor={C.cyan} stopOpacity="0" />
          <stop offset="0.8" stopColor={C.cyan} stopOpacity="0.18" />
          <stop offset="1" stopColor={C.cyan} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {links.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke={C.dim}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: EASE }}
        />
      ))}
      {nodes.map((n, i) => (
        <motion.g key={n.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}>
          <rect x={n.x} y={n.y} width={n.w} height="36" rx="9" fill={C.panel} stroke={n.hot ? C.cyan : C.line} strokeWidth="1.2" />
          <text x={n.x + n.w / 2} y={n.y + 22} textAnchor="middle" fontSize="11" fill={n.hot ? '#e6f6ff' : '#9fb3c8'} fontFamily="var(--font-body)">
            {n.label}
          </text>
          {n.hot && (
            <>
              {!reduced && (
                <motion.rect
                  x={n.x - 4}
                  y={n.y - 4}
                  width={n.w + 8}
                  height="44"
                  rx="12"
                  fill="none"
                  stroke={C.cyan}
                  initial={{ opacity: 0.8, scale: 1 }}
                  animate={{ opacity: 0, scale: 1.08 }}
                  style={{ transformOrigin: `${n.x + n.w / 2}px ${n.y + 18}px` }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: 1.2, ease: 'easeOut' }}
                />
              )}
              <circle cx={n.x + n.w - 2} cy={n.y + 2} r="9" fill={C.cyan} />
              <text x={n.x + n.w - 2} y={n.y + 6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#06101f">
                {n.label === 'Cadastro' ? '1' : '2'}
              </text>
            </>
          )}
        </motion.g>
      ))}
      {/* feixe de análise varrendo o processo */}
      {!reduced && (
        <motion.rect
          y="16"
          width="70"
          height="206"
          fill="url(#scan)"
          initial={{ x: -70, opacity: 0 }}
          animate={{ x: [-70, 380], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 0.8, ease: 'easeInOut' }}
        />
      )}
      {/* prioridade: impacto x esforço */}
      <g transform="translate(40 232)">
        <text x="0" y="0" fontSize="10" fill={C.dim} fontFamily="monospace" letterSpacing="1.5">
          PRIORIDADE
        </text>
        {[
          { w: 170, o: 1 },
          { w: 110, o: 0.6 },
          { w: 60, o: 0.3 },
        ].map((b, i) => (
          <motion.rect
            key={i}
            x={92 + [0, 178, 296][i]}
            y="-9"
            height="10"
            rx="3"
            fill={C.cyan}
            fillOpacity={b.o}
            initial={{ width: 0 }}
            animate={{ width: b.w * 0.6 }}
            transition={{ delay: 0.6 + i * 0.15, duration: 0.7, ease: EASE }}
          />
        ))}
      </g>
    </svg>
  );
}

/** Implementação: sistemas ao redor de um orquestrador, com dados fluindo pelas integrações. */
export function ImplementationVisual() {
  const reduced = useStill();
  const hub = { x: 220, y: 128 };
  const systems = [
    { x: 70, y: 52, label: 'WhatsApp' },
    { x: 370, y: 52, label: 'CRM' },
    { x: 54, y: 150, label: 'Agente IA' },
    { x: 386, y: 150, label: 'ERP' },
    { x: 130, y: 226, label: 'Banco' },
    { x: 310, y: 226, label: 'API' },
  ];
  return (
    <svg viewBox="0 0 440 260" className="h-full w-full" aria-hidden>
      {systems.map((s, i) => {
        const d = `M${s.x} ${s.y} Q ${(s.x + hub.x) / 2} ${hub.y - 30 + (i % 2) * 60} ${hub.x} ${hub.y}`;
        return (
          <g key={s.label}>
            <path d={d} fill="none" stroke={C.line} strokeWidth="1.5" />
            <motion.path
              d={d}
              fill="none"
              stroke={C.cyan}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="6 120"
              initial={{ strokeDashoffset: 0 }}
              animate={reduced ? undefined : { strokeDashoffset: i % 2 ? 126 : -126 }}
              transition={{ duration: 2.2 + (i % 3) * 0.4, repeat: Infinity, ease: 'linear', delay: i * 0.25 }}
            />
          </g>
        );
      })}
      {/* orquestrador */}
      <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }} style={{ transformOrigin: `${hub.x}px ${hub.y}px` }}>
        <circle cx={hub.x} cy={hub.y} r="46" fill={C.cyan} fillOpacity="0.06" />
        <polygon
          points={Array.from({ length: 6 }, (_, k) => {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            return `${hub.x + Math.cos(a) * 32},${hub.y + Math.sin(a) * 32}`;
          }).join(' ')}
          fill={C.panel}
          stroke={C.cyan}
          strokeWidth="1.5"
        />
        <text x={hub.x} y={hub.y - 2} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e6f6ff">
          Automação
        </text>
        <text x={hub.x} y={hub.y + 12} textAnchor="middle" fontSize="9" fill={C.soft} fontFamily="monospace">
          n8n
        </text>
      </motion.g>
      {systems.map((s, i) => (
        <motion.g key={s.label} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.07, duration: 0.5, ease: EASE }} style={{ transformOrigin: `${s.x}px ${s.y}px` }}>
          <rect x={s.x - 40} y={s.y - 15} width="80" height="30" rx="8" fill={C.panel} stroke={C.line} strokeWidth="1.2" />
          <circle cx={s.x - 27} cy={s.y} r="3" fill={C.cyan} />
          <text x={s.x + 4} y={s.y + 4} textAnchor="middle" fontSize="10.5" fill="#c6d4e1">
            {s.label}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}

/** Soluções: produtos próprios como camadas de uma plataforma, com o SDR em primeiro plano. */
export function ProductsVisual() {
  const reduced = useStill();
  const layers = [
    { label: 'Rotina', y: 34, o: 0.45 },
    { label: 'TAG Link Pro', y: 70, o: 0.7 },
  ];
  return (
    <svg viewBox="0 0 440 260" className="h-full w-full" aria-hidden>
      {layers.map((l, i) => (
        <motion.g
          key={l.label}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: l.o, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.6, ease: EASE }}
        >
          <rect x={110 + i * -10} y={l.y} width={220 + i * 20} height="120" rx="14" fill={C.panel} stroke={C.line} />
          <text x={128} y={l.y + 22} fontSize="10.5" fill="#9fb3c8" fontFamily="monospace" letterSpacing="1">
            {l.label.toUpperCase()}
          </text>
        </motion.g>
      ))}
      {/* SDR em primeiro plano */}
      <motion.g initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7, ease: EASE }}>
        <motion.g animate={reduced ? undefined : { y: [0, -4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
          <rect x="88" y="104" width="264" height="140" rx="16" fill="#0f1c33" stroke={C.cyan} strokeOpacity="0.6" />
          <text x="108" y="128" fontSize="10.5" fill={C.soft} fontFamily="monospace" letterSpacing="1">
            SDR · WHATSAPP
          </text>
          <circle cx="332" cy="124" r="4" fill={C.cyan} />
          {[
            { x: 108, y: 142, w: 150, me: false },
            { x: 182, y: 172, w: 150, me: true },
            { x: 108, y: 202, w: 120, me: false },
          ].map((b, i) => (
            <motion.rect
              key={i}
              x={b.x}
              y={b.y}
              height="22"
              rx="9"
              fill={b.me ? C.cyan : '#1a2a45'}
              fillOpacity={b.me ? 0.85 : 1}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: b.w, opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.35, duration: 0.5, ease: EASE }}
            />
          ))}
        </motion.g>
      </motion.g>
    </svg>
  );
}
