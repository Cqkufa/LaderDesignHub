'use client';

import type { Prompt, Recurso, Tutorial } from '@/lib/types';
import { HLink, sx } from './ui';

export const recursoLogo = (r: Recurso) => (r.logo_url ? `#FFFFFF center / cover no-repeat url("${r.logo_url}")` : r.bg || '#5B10E8');

export function TarjetaPromptChica({ p }: { p: Prompt }) {
  return (
    <HLink href={`/prompts/${p.id}`} s="display: flex; flex-direction: column; padding: 0; border: 1px solid rgba(34,31,38,.09); border-radius: 18px; background: #FFFFFF; color: #221F26; overflow: hidden; cursor: pointer; text-align: left; transition: transform .18s ease;" h="transform: translateY(-3px); border-color: rgba(91,16,232,.45); color: #221F26;">
      <span style={sx(`display: block; height: 124px; background: ${p.bg};`)} />
      <span style={sx('padding: 14px 16px; display: flex; flex-direction: column; gap: 4px;')}>
        <span style={sx('font-size: 14px; font-weight: 500;')}>{p.nombre}</span>
        <span style={sx('font-size: 11px; font-weight: 500; letter-spacing: .08em; color: #A8A2AE;')}>{p.tool.toUpperCase()}</span>
      </span>
    </HLink>
  );
}

export function TarjetaTutoFila({ t }: { t: Tutorial }) {
  return (
    <HLink href={`/tutoriales/${t.id}`} s="display: flex; align-items: center; gap: 14px; padding: 12px; border: 1px solid rgba(34,31,38,.09); border-radius: 16px; background: #FFFFFF; color: #221F26; cursor: pointer; text-align: left;" h="border-color: rgba(91,16,232,.45); color: #221F26;">
      <span style={sx(`position: relative; flex: 0 0 84px; height: 66px; border-radius: 11px; background: ${t.bg}; overflow: hidden;`)}>
        <span style={sx('position: absolute; inset: 0; display: grid; place-items: center; color: rgba(255,255,255,.95); font-size: 11px;')}>▶</span>
      </span>
      <span style={sx('display: flex; flex-direction: column; gap: 6px; min-width: 0;')}>
        <span style={sx('font-size: 13.5px; font-weight: 500; line-height: 1.3;')}>{t.titulo}</span>
        <span style={sx('font-size: 10.5px; font-weight: 500; letter-spacing: .06em; color: #A8A2AE;')}>{t.tool} · {t.dur} · {t.nivel}</span>
      </span>
    </HLink>
  );
}

export function Tags({ tags, mt = 0 }: { tags: string[]; mt?: number }) {
  if (!tags.length) return null;
  return (
    <span style={sx(`display: flex; flex-wrap: wrap; gap: 5px; margin-top: ${mt}px;`)}>
      {tags.map((tag) => <span key={tag} style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .1em; color: #6E6873; background: #FFF6F2; border: 1px solid rgba(34,31,38,.08); border-radius: 100px; padding: 4px 8px;')}>{tag}</span>)}
    </span>
  );
}
