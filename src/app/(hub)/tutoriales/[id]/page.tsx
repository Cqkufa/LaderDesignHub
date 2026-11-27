'use client';

import { notFound, useParams } from 'next/navigation';
import { driveEmbed } from '@/components/drive';
import { useHub } from '@/components/hub';
import { HLink, Migas, Relacionados, sx, type Relacionado } from '@/components/ui';

const H2 = 'font-size: 11.5px; font-weight: 600; letter-spacing: .18em;';

/** YouTube, Loom, Vimeo o Drive → URL embebible. */
function videoEmbed(url: string | null): string | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const loom = url.match(/loom\.com\/(?:share|embed)\/([\w]+)/);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return driveEmbed(url);
}

export default function TutorialPage() {
  const { id } = useParams<{ id: string }>();
  const d = useHub();
  const t = d.tutoriales.find((x) => x.id === id);
  if (!t) notFound();

  const rel: Relacionado[] = [];
  const r = d.recursos.find((x) => x.id === t.recurso_id);
  if (r) rel.push({ kind: 'RECURSO', titulo: r.nombre, sub: r.cat_label, href: `/recursos/${r.id}` });
  const p = d.prompts.find((x) => x.id === t.prompt_id);
  if (p) rel.push({ kind: 'PROMPT', titulo: p.nombre, sub: p.tool, href: `/prompts/${p.id}` });
  d.tutoriales.filter((x) => x.tool === t.tool && x.id !== t.id).slice(0, 1).forEach((x) => rel.push({ kind: 'TUTORIAL', titulo: x.titulo, sub: `${x.dur} · ${x.nivel}`, href: `/tutoriales/${x.id}` }));
  const video = videoEmbed(t.video_url);
  const directo = t.video_url && /\.(mp4|webm|mov)(\?|$)/i.test(t.video_url);

  return (
    <section className="sec" style={sx('padding: 34px 56px 0; max-width: 940px;')}>
      <Migas items={[['Inicio', '/'], ['Tutoriales', '/tutoriales']]} actual={t.corto || t.titulo} />

      <h1 style={sx('margin: 0; font-size: clamp(30px, 3.8vw, 46px); line-height: 1.06; font-weight: 600; letter-spacing: -.03em; max-width: 26ch; text-wrap: pretty;')}>{t.titulo}</h1>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 20px;')}>
        {r && <HLink href={`/recursos/${r.id}`} s="border: 1px solid rgba(91,16,232,.3); background: rgba(91,16,232,.05); border-radius: 100px; padding: 6px 13px; font-size: 10.5px; font-weight: 600; letter-spacing: .14em; color: #5B10E8; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">{t.tool.toUpperCase()} ↗</HLink>}
        <span style={sx('font-size: 12.5px; font-weight: 500; color: #6E6873;')}>{t.dur}</span>
        <span style={sx('width: 3px; height: 3px; border-radius: 100px; background: #C0C0C0;')} />
        <span style={sx('font-size: 12.5px; font-weight: 500; color: #6E6873;')}>{t.nivel}</span>
      </div>

      <h2 style={sx(`margin: 42px 0 14px; ${H2}`)}>RESULTADO</h2>
      {video ? (
        <iframe src={video} title={t.titulo} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={sx('display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 24px; background: #221F26;')} />
      ) : directo ? (
        <video src={t.video_url!} controls style={sx('display: block; width: 100%; border-radius: 24px; background: #221F26;')} />
      ) : (
        <div style={sx(`position: relative; height: 380px; border-radius: 24px; overflow: hidden; background: ${t.bg};`)}>
          <span style={sx('position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px); background-size: 46px 46px;')} />
          <span style={sx('position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 62px; height: 62px; display: grid; place-items: center; border-radius: 100px; background: rgba(255,255,255,.93); color: #221F26; font-size: 16px;')}>▶</span>
        </div>
      )}

      <h2 style={sx(`margin: 44px 0 12px; ${H2}`)}>¿QUÉ VAMOS A HACER?</h2>
      <p style={sx('margin: 0; font-size: 17px; line-height: 1.6; color: #6E6873; max-width: 62ch; text-wrap: pretty;')}>{t.descripcion}</p>

      <div style={sx('margin-top: 44px; display: flex; flex-direction: column; gap: 12px;')}>
        {t.pasos.map((p, i) => (
          <div key={i} style={sx('display: flex; gap: 22px; padding: 24px 26px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); border-radius: 20px;')}>
            <span style={sx('flex: 0 0 auto; font-size: 11px; font-weight: 600; letter-spacing: .14em; color: #5B10E8; padding-top: 3px;')}>PASO {String(i + 1).padStart(2, '0')}</span>
            <span style={sx('display: flex; flex-direction: column; gap: 8px;')}>
              <span style={sx('font-size: 16.5px; font-weight: 500; letter-spacing: -.012em;')}>{p.t}</span>
              <span style={sx('font-size: 14px; line-height: 1.6; color: #6E6873;')}>{p.d}</span>
            </span>
          </div>
        ))}
      </div>

      {t.tip && (
        <div style={sx('margin-top: 32px; padding: 26px 28px; border-radius: 20px; background: rgba(91,16,232,.055); border: 1px solid rgba(91,16,232,.16);')}>
          <h2 style={sx(`margin: 0 0 10px; ${H2} color: #5B10E8;`)}>💡 TIP DE LA AGENCIA</h2>
          <p style={sx('margin: 0; font-size: 15px; line-height: 1.6; color: #221F26; max-width: 58ch;')}>{t.tip}</p>
        </div>
      )}

      {t.errores.length > 0 && (
        <>
          <h2 style={sx(`margin: 44px 0 16px; ${H2}`)}>ERRORES COMUNES</h2>
          <ul style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px;')}>
            {t.errores.map((e) => <li key={e} style={sx('display: flex; gap: 12px; font-size: 14.5px; line-height: 1.55; color: #6E6873;')}><span style={sx('color: #E51E9B;')}>✕</span><span>{e}</span></li>)}
          </ul>
        </>
      )}

      <Relacionados titulo="RELACIONADOS" items={rel} />
    </section>
  );
}
