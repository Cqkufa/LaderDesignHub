export type Estado = 'Activa' | 'Onboarding' | 'En pausa';
export type Rol = 'admin' | 'editor' | 'lector';

export interface Manual {
  tipo?: 'pdf' | 'identidad';
  titulo: string;
  etiqueta?: string;
  formato?: string;
  version?: string;
  actualizado?: string;
  url: string;
  cta?: string;
  incluye: string[];
}

export interface MarcaLink {
  id: string; marca_id: string; tipo: string; titulo: string; detalle: string; origen: string; url: string;
  contenido: string[]; orden: number;
}
export interface MarcaIa {
  id: string; marca_id: string; recurso_id: string | null; nombre: string; uso: string; detalle: string; url: string | null; orden: number;
}
export interface MarcaReferencia {
  id: string; marca_id: string; titulo: string; tipo: string; url: string; imagen_url: string | null; orden: number;
}
export interface MarcaPieza {
  id: string; marca_id: string; titulo: string; canal: string; formato: string; fecha: string | null; url: string;
  imagen_url: string | null; orden: number;
}

export interface CalendarioPieza {
  id: string; calendario_id: string; tipo: 'carrusel' | 'reel' | 'historia' | 'post'; titulo: string; copy: string;
  fecha: string | null; imagenes: string[]; video_url: string | null; orden: number;
}
export interface Calendario {
  id: string; marca_id: string; anio: number; mes: number; titulo: string | null; nota: string | null; publicado: boolean; vista?: 'fila' | 'instagram'; creado: string;
}
export interface CalendarioComentario {
  id: string; calendario_id: string; pieza_id: string; placa: number | null; nombre: string; texto: string; resuelto: boolean; creado: string; rol?: 'cliente' | 'cm';
}
export interface CalendarioCompleto extends Calendario {
  marca: { id: string; nombre: string; logo_url: string | null; colores: string[] };
  piezas: CalendarioPieza[];
  comentarios: CalendarioComentario[];
}
export interface CalendarioResumen { id: string; anio: number; mes: number; publicado: boolean; calendario_piezas: { tipo: string }[]; calendario_comentarios?: { resuelto: boolean }[] }

export interface Marca {
  id: string; nombre: string; iniciales: string | null; sector: string; estado: Estado; desde: string | null;
  responsable: string | null; descripcion: string; colores: string[]; logo_url: string | null; banner_url: string | null;
  manual: Manual | null; orden: number; actualizado: string;
  marca_links: MarcaLink[]; marca_ia: MarcaIa[]; marca_referencias: MarcaReferencia[]; marca_piezas: MarcaPieza[];
  calendarios?: CalendarioResumen[];
}

export interface Recurso {
  id: string; nombre: string; cat_label: string; cats: string[]; bg: string | null; url: string; logo_url: string | null;
  descripcion: string; tags: string[]; usos: string[]; ideal: string[]; prompts: string[]; tutos: string[]; orden: number;
}
export interface Prompt {
  id: string; nombre: string; tool: string; recurso_id: string | null; tipo: string; bg: string | null; bg_antes: string | null;
  descripcion: string; tags: string[]; prompt: string; negative: string; config: { k: string; v: string }[]; tutos: string[]; orden: number;
  imagen_antes?: string | null; video_despues?: string | null;
}
export interface Tutorial {
  id: string; titulo: string; corto: string; tool: string; recurso_id: string | null; dur: string; nivel: string; tipo: string;
  bg: string | null; video_url: string | null; descripcion: string; pasos: { t: string; d: string }[]; tip: string; errores: string[];
  prompt_id: string | null; orden: number;
}
export interface Workflow {
  id: string; nombre: string; tiempo: string; salida: string; descripcion: string;
  steps: { label: string; nota: string; rec: string | null }[]; prompts: string[]; tutos: string[]; orden: number;
}

export interface HubData {
  marcas: Marca[];
  recursos: Recurso[];
  prompts: Prompt[];
  tutoriales: Tutorial[];
  workflows: Workflow[];
}

export interface Perfil { id: string; email: string; nombre: string | null; rol: Rol }
