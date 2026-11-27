// Carga inicial: pasa todo el contenido del diseño a Supabase.
// Uso:  node --env-file=.env.local scripts/seed.mjs            (marcas reales)
//       node --env-file=.env.local scripts/seed.mjs --demo     (suma las 6 marcas de ejemplo del diseño)
// Necesita NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY. Se puede correr más de una vez.

import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const conDemo = process.argv.includes('--demo');
const REALES = ['dermo-studio', 'lm-desarrollos'];

const root = new URL('../seed/', import.meta.url);
const design = JSON.parse(await readFile(new URL('design.json', root), 'utf8'));

const MIME = { png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' };
async function subir(valor, destino) {
  if (typeof valor !== 'string' || !valor.startsWith('ASSET:')) return valor ?? null;
  const archivo = valor.slice(6);
  const ext = archivo.split('.').pop();
  const body = await readFile(new URL(`assets/${archivo}`, root));
  const path = `${destino}.${ext}`;
  const { error } = await db.storage.from('archivos').upload(path, body, { contentType: MIME[ext], upsert: true });
  if (error) throw error;
  return db.storage.from('archivos').getPublicUrl(path).data.publicUrl;
}

async function upsert(tabla, filas, onConflict = 'id') {
  if (!filas.length) return;
  const { error } = await db.from(tabla).upsert(filas, { onConflict });
  if (error) throw new Error(`${tabla}: ${error.message}`);
  console.log(`✓ ${tabla}: ${filas.length}`);
}

const orden = (_, i) => i;

await upsert('recursos', design.RECURSOS.map((r, i) => ({
  id: r.id, nombre: r.nombre, cat_label: r.catLabel, cats: r.cats, bg: r.bg, url: r.url,
  logo_url: design.LOGOS[r.id] ?? null, descripcion: r.desc, tags: r.tags, usos: r.usos, ideal: r.ideal,
  prompts: r.prompts, tutos: r.tutos, orden: orden(r, i)
})));

await upsert('prompts', design.PROMPTS.map((p, i) => ({
  id: p.id, nombre: p.nombre, tool: p.tool, recurso_id: p.recurso, tipo: p.tipo, bg: p.bg, bg_antes: p.bgAntes,
  descripcion: p.desc, tags: p.tags, prompt: p.prompt, negative: p.negative, config: p.config, tutos: p.tutos, orden: i
})));

await upsert('tutoriales', design.TUTOS.map((t, i) => ({
  id: t.id, titulo: t.titulo, corto: t.corto, tool: t.tool, recurso_id: t.recurso, dur: t.dur, nivel: t.nivel,
  tipo: t.tipo, bg: t.bg, descripcion: t.desc, pasos: t.pasos.map(({ t: titulo, d }) => ({ t: titulo, d })),
  tip: t.tip, errores: t.errores, prompt_id: t.prompt || null, orden: i
})));

await upsert('workflows', design.WORKFLOWS.map((w, i) => ({
  id: w.id, nombre: w.nombre, tiempo: w.tiempo, salida: w.salida, descripcion: w.desc,
  steps: w.steps.map(({ label, nota, rec }) => ({ label, nota, rec: rec || null })),
  prompts: w.prompts, tutos: w.tutos, orden: i
})));

const marcas = design.MARCAS.filter((m) => conDemo || REALES.includes(m.id));
for (const [i, m] of marcas.entries()) {
  const manual = m.manual ? { ...m.manual, url: await subir(m.manual.url, `marcas/${m.id}/manual`) } : null;
  await upsert('marcas', [{
    id: m.id, nombre: m.nombre, iniciales: m.iniciales || null, sector: m.sector, estado: m.estado,
    desde: m.desde || null, responsable: m.responsable || null, descripcion: m.descripcion || '', colores: m.colores,
    logo_url: await subir(m.logo, `marcas/${m.id}/logo`), banner_url: await subir(m.banner, `marcas/${m.id}/banner`),
    manual, orden: i
  }]);
  // Los hijos se reemplazan completos para que correr el script dos veces no duplique nada.
  for (const t of ['marca_links', 'marca_ia', 'marca_referencias', 'marca_piezas']) {
    const { error } = await db.from(t).delete().eq('marca_id', m.id);
    if (error) throw error;
  }
  const hijos = async (tabla, filas) => {
    if (!filas.length) return;
    const { error } = await db.from(tabla).insert(filas);
    if (error) throw new Error(`${tabla}: ${error.message}`);
  };
  await hijos('marca_links', m.recursos.map((r, k) => ({
    marca_id: m.id, tipo: r.tipo, titulo: r.titulo, detalle: r.detalle || '', origen: r.origen || 'Drive', url: r.url,
    contenido: r.contenido || [], orden: k
  })));
  await hijos('marca_ia', (m.ia || []).map((x, k) => ({
    marca_id: m.id, recurso_id: x.recurso, nombre: x.nombre, uso: x.uso, detalle: x.detalle, url: x.url || null, orden: k
  })));
  await hijos('marca_referencias', m.referencias.map((r, k) => ({
    marca_id: m.id, titulo: r.titulo, tipo: r.tipo, url: r.url, imagen_url: r.imagen || null, orden: k
  })));
  await hijos('marca_piezas', m.piezas.map((p, k) => ({
    marca_id: m.id, titulo: p.titulo, canal: p.canal, formato: p.formato, fecha: p.fecha || null, url: p.url,
    imagen_url: p.imagen || null, orden: k
  })));
  console.log(`  ${m.nombre}: ${m.recursos.length} links, ${m.referencias.length} referencias, ${m.piezas.length} piezas`);
}

console.log('\nListo.');
