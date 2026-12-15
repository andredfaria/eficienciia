'use client';

import dynamic from 'next/dynamic';

// Seções interativas abaixo da dobra em chunks separados (continuam renderizadas no servidor:
// o texto chega no HTML; o JavaScript de cada uma carrega à parte).
export const ServicesExperience = dynamic(() => import('./services-experience').then((m) => m.ServicesExperience));
export const AutomationDemo = dynamic(() => import('./automation-demo').then((m) => m.AutomationDemo));
export const Cycle4E = dynamic(() => import('./cycle-4e').then((m) => m.Cycle4E));
