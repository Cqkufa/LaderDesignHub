import type { Marca } from '@/lib/types';

export const portada = (m: Pick<Marca, 'banner_url' | 'colores'>) =>
  m.banner_url ? `center / cover no-repeat url("${m.banner_url}")` : `linear-gradient(135deg, ${m.colores[0]}, ${m.colores[1] ?? m.colores[0]})`;

// contain: los logos cuadrados llenan el recuadro y los apaisados se ven enteros, sin recortarse.
export const logoBg = (m: Pick<Marca, 'logo_url'>) => (m.logo_url ? `#FFFFFF center / contain no-repeat url("${m.logo_url}")` : '#FFFFFF');

const EST: Record<string, [string, string]> = { Activa: ['#C9E265', '#221F26'], Onboarding: ['#5B10E8', '#FFF6F2'], 'En pausa': ['#E6E1E8', '#6E6873'] };
export const pill = (e: string, abs = false) => {
  const [bg, c] = EST[e] || EST['En pausa'];
  return `${abs ? 'position: absolute; right: 14px; top: 14px; ' : ''}font-size: 9.5px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; background: ${bg}; color: ${c}; padding: 5px 10px; border-radius: 100px;`;
};
