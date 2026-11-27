import 'server-only';
import { CAT_REC, NIVELES, TIPOS_PROMPT, TIPOS_TUTO } from '@/lib/contenido';
import { createClient } from '@/lib/supabase/server';
import type { ConfigFicha } from './fichas';

export const SECCIONES = ['recursos', 'prompts', 'tutoriales', 'workflows'] as const;
export type Seccion = (typeof SECCIONES)[number];
export const esSeccion = (s: string): s is Seccion => (SECCIONES as readonly string[]).includes(s);

/** Arma la configuración del editor con las listas de referencia actuales. */
export async function configDe(seccion: Seccion): Promise<ConfigFicha> {
  const supabase = await createClient();
  const [r, p, t] = await Promise.all([
    supabase.from('recursos').select('id, nombre').order('orden'),
    supabase.from('prompts').select('id, nombre').order('orden'),
    supabase.from('tutoriales').select('id, nombre:titulo').order('orden')
  ]);
  const recursos = r.data ?? [], prompts = p.data ?? [], tutos = t.data ?? [];

  switch (seccion) {
    case 'recursos':
      return {
        tabla: 'recursos', singular: 'recurso', plural: 'Recursos', ruta: '/recursos', campoTitulo: 'nombre',
        campos: [
          { name: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
          { name: 'cat_label', label: 'Etiqueta', tipo: 'text', ayuda: 'Ej: IA · VIDEO' },
          { name: 'url', label: 'Link de la herramienta', tipo: 'url' },
          { name: 'logo_url', label: 'Logo (URL)', tipo: 'url', ayuda: 'Opcional. Ej: https://www.google.com/s2/favicons?domain=canva.com&sz=128' },
          { name: 'bg', label: 'Color de portada', tipo: 'fondo' },
          { name: 'descripcion', label: 'Descripción', tipo: 'textarea', filas: 2 },
          { name: 'cats', label: 'Categorías (para los filtros)', tipo: 'lista', ayuda: `Opciones: ${CAT_REC.slice(1).join(', ')}` },
          { name: 'tags', label: 'Etiquetas', tipo: 'lista' },
          { name: 'usos', label: '¿Para qué lo usamos?', tipo: 'lista' },
          { name: 'ideal', label: 'Ideal para', tipo: 'lista' },
          { name: 'prompts', label: 'Prompts relacionados', tipo: 'refs', refs: prompts },
          { name: 'tutos', label: 'Tutoriales relacionados', tipo: 'refs', refs: tutos }
        ]
      };
    case 'prompts':
      return {
        tabla: 'prompts', singular: 'prompt', plural: 'Prompts', ruta: '/prompts', campoTitulo: 'nombre',
        campos: [
          { name: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
          { name: 'tool', label: 'Herramienta', tipo: 'text', ayuda: 'Ej: Higgsfield' },
          { name: 'recurso_id', label: 'Recurso del hub', tipo: 'select', refs: recursos },
          { name: 'tipo', label: 'Tipo', tipo: 'select', opciones: TIPOS_PROMPT.slice(1), requerido: true },
          { name: 'bg', label: 'Color de portada', tipo: 'fondo' },
          { name: 'bg_antes', label: 'Color “antes”', tipo: 'fondo' },
          { name: 'imagen_antes', label: 'Imagen “antes”', tipo: 'archivo', acepta: 'image/*', ayuda: 'La foto original que se anima.' },
          { name: 'video_despues', label: 'Video “después”', tipo: 'archivo', acepta: 'video/*', ayuda: 'El resultado animado. MP4, idealmente menos de 20 MB.' },
          { name: 'descripcion', label: 'Descripción corta', tipo: 'textarea', filas: 2 },
          { name: 'prompt', label: 'Prompt', tipo: 'textarea', filas: 6 },
          { name: 'negative', label: 'Negative prompt', tipo: 'textarea', filas: 3 },
          { name: 'config', label: 'Configuración', tipo: 'pares' },
          { name: 'tags', label: 'Etiquetas', tipo: 'lista' },
          { name: 'tutos', label: 'Tutoriales relacionados', tipo: 'refs', refs: tutos }
        ]
      };
    case 'tutoriales':
      return {
        tabla: 'tutoriales', singular: 'tutorial', plural: 'Tutoriales', ruta: '/tutoriales', campoTitulo: 'titulo',
        campos: [
          { name: 'titulo', label: 'Título', tipo: 'text', requerido: true, ancho: true },
          { name: 'corto', label: 'Título corto', tipo: 'text' },
          { name: 'tool', label: 'Herramienta', tipo: 'text' },
          { name: 'recurso_id', label: 'Recurso del hub', tipo: 'select', refs: recursos },
          { name: 'dur', label: 'Duración', tipo: 'text', ayuda: 'Ej: 4 min' },
          { name: 'nivel', label: 'Nivel', tipo: 'select', opciones: NIVELES.slice(1), requerido: true },
          { name: 'tipo', label: 'Tipo', tipo: 'select', opciones: TIPOS_TUTO.slice(1), requerido: true },
          { name: 'video_url', label: 'Video', tipo: 'url', ayuda: 'YouTube, Loom, Vimeo o Drive', ancho: true },
          { name: 'bg', label: 'Color de portada', tipo: 'fondo' },
          { name: 'descripcion', label: '¿Qué vamos a hacer?', tipo: 'textarea', filas: 3 },
          { name: 'pasos', label: 'Pasos', tipo: 'pasos', filas: 6 },
          { name: 'tip', label: 'Tip de la agencia', tipo: 'textarea', filas: 2 },
          { name: 'errores', label: 'Errores comunes', tipo: 'lista' },
          { name: 'prompt_id', label: 'Prompt relacionado', tipo: 'select', refs: prompts }
        ]
      };
    case 'workflows':
      return {
        tabla: 'workflows', singular: 'workflow', plural: 'Workflows', ruta: '/workflows', campoTitulo: 'nombre',
        campos: [
          { name: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
          { name: 'tiempo', label: 'Tiempo', tipo: 'text', ayuda: 'Ej: 2 h' },
          { name: 'salida', label: 'Resultado', tipo: 'text', ayuda: 'Ej: Reel 9:16 · 15 s' },
          { name: 'descripcion', label: 'Descripción', tipo: 'textarea', filas: 2 },
          { name: 'steps', label: 'Pasos del proceso', tipo: 'steps', filas: 7, refs: undefined, ayuda: `Recursos: ${recursos.map((x) => x.id).join(', ')}` },
          { name: 'prompts', label: 'Prompts relacionados', tipo: 'refs', refs: prompts },
          { name: 'tutos', label: 'Tutoriales relacionados', tipo: 'refs', refs: tutos }
        ]
      };
  }
}
