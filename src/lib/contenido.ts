// Contenido fijo del hub: paleta, filtros y Guías. Se edita acá (cambia poco).

export const V = "#5B10E8", M = "#E51E9B", LI = "#C9E265", D = "#221F26", CR = "#FFF6F2";

/** Degradados del diseño, para portadas de recursos, prompts y tutoriales. */
export const BG: Record<string, string> = {
  "violeta": "linear-gradient(150deg, #5B10E8, #9A5BFF)",
  "violetaM": "linear-gradient(140deg, #5B10E8, #E51E9B)",
  "magenta": "linear-gradient(150deg, #E51E9B, #FF8AC4)",
  "magLima": "linear-gradient(160deg, #E51E9B, #C9E265)",
  "oscuro": "linear-gradient(145deg, #221F26, #5B10E8)",
  "oscuro2": "linear-gradient(150deg, #3A2F4A, #8A6BB5)",
  "crema": "linear-gradient(160deg, #FFD9CC, #FFF6F2)",
  "cremaV": "linear-gradient(155deg, #E3D4FF, #FFF6F2)",
  "limaV": "linear-gradient(165deg, #C9E265, #5B10E8)",
  "humo": "linear-gradient(150deg, #B9AFC4, #EDE7F2)",
  "tinta": "linear-gradient(145deg, #151319, #4A3A63)"
};

export const CAT_REC = [
  "Todos",
  "Diseño",
  "Video",
  "IA",
  "Audio",
  "Animación",
  "Stock",
  "Mockups",
  "Tipografías",
  "Música",
  "Iconos",
  "Templates"
];
export const TIPOS_PROMPT = [
  "Todos",
  "Producto",
  "Persona",
  "Cámara",
  "Movimiento",
  "Transición",
  "Estilo"
];
export const TIPOS_TUTO = [
  "Todos",
  "Diseño",
  "Video",
  "IA",
  "Audio",
  "Animación"
];
export const NIVELES = [
  "Todos",
  "Básico",
  "Intermedio",
  "Avanzado"
];

export interface Formato { nombre: string; w: number; h: number; safe?: [number, number]; nota: string }
export const FORMATOS: { grupo: string; titulo: string; nota: string; items: Formato[] }[] = [
  {
    "grupo": "Redes",
    "titulo": "Redes · orgánico",
    "nota": "Instagram, Facebook, TikTok y LinkedIn",
    "items": [
      {
        "nombre": "Post feed",
        "w": 1080,
        "h": 1350,
        "nota": "Formato recomendado para feed. La grilla del perfil lo recorta a 3:4."
      },
      {
        "nombre": "Post cuadrado",
        "w": 1080,
        "h": 1080,
        "nota": "Solo si la pieza lo necesita. Ocupa menos pantalla que el 4:5."
      },
      {
        "nombre": "Carrusel",
        "w": 1080,
        "h": 1350,
        "nota": "Todas las placas en la misma medida. Hasta 20 placas."
      },
      {
        "nombre": "Historia",
        "w": 1080,
        "h": 1920,
        "safe": [
          13,
          13
        ],
        "nota": "Dejar libres 250 px arriba y abajo para la interfaz."
      },
      {
        "nombre": "Reel / TikTok",
        "w": 1080,
        "h": 1920,
        "safe": [
          13,
          20
        ],
        "nota": "Texto dentro de la zona central. Abajo va el copy y los botones."
      },
      {
        "nombre": "Portada de reel",
        "w": 1080,
        "h": 1920,
        "nota": "En la grilla se ve recortada a 1080 × 1440. Centrar el título."
      },
      {
        "nombre": "Foto de perfil",
        "w": 320,
        "h": 320,
        "nota": "Se ve circular. Logo con margen para que no se corte."
      },
      {
        "nombre": "Post LinkedIn",
        "w": 1200,
        "h": 1200,
        "nota": "También acepta 1080 × 1350 para ganar altura en el feed."
      }
    ]
  },
  {
    "grupo": "Pauta Meta",
    "titulo": "Pauta · Meta Ads",
    "nota": "Facebook e Instagram",
    "items": [
      {
        "nombre": "Feed cuadrado",
        "w": 1080,
        "h": 1080,
        "nota": "Formato base para anuncios. Funciona en todas las ubicaciones de feed."
      },
      {
        "nombre": "Feed vertical",
        "w": 1080,
        "h": 1350,
        "nota": "Más superficie en mobile. Pedir siempre la versión 1:1 también."
      },
      {
        "nombre": "Story / Reel ad",
        "w": 1080,
        "h": 1920,
        "safe": [
          14,
          20
        ],
        "nota": "Dejar libre 14% arriba y 20% abajo. Ahí van el perfil y el botón."
      },
      {
        "nombre": "Video ad",
        "w": 1080,
        "h": 1920,
        "safe": [
          14,
          20
        ],
        "nota": "MP4 o MOV. Mensaje en los primeros 3 segundos y subtítulos siempre."
      }
    ]
  },
  {
    "grupo": "Web",
    "titulo": "Web",
    "nota": "Para pedidos de desarrollo web",
    "items": [
      {
        "nombre": "Hero desktop",
        "w": 1920,
        "h": 1080,
        "nota": "Dejar el sujeto al centro: en mobile se recorta a los costados."
      },
      {
        "nombre": "Imagen para compartir",
        "w": 1200,
        "h": 630,
        "nota": "Open Graph: es la vista previa del link en WhatsApp y redes."
      },
      {
        "nombre": "Banner de blog",
        "w": 1200,
        "h": 675,
        "nota": "Portada de artículos. Sin texto chico."
      },
      {
        "nombre": "Favicon",
        "w": 512,
        "h": 512,
        "nota": "Isotipo solo, sin texto. Se reduce hasta 32 × 32."
      }
    ]
  }
];

export const EXPORT = [
  {
    "k": "PLACAS CON TEXTO",
    "v": "PNG",
    "nota": "Mantiene el texto nítido. Evitar JPG en piezas con tipografía chica."
  },
  {
    "k": "FOTOS",
    "v": "JPG · calidad 80–90%",
    "nota": "Buen equilibrio entre peso y calidad."
  },
  {
    "k": "VIDEO",
    "v": "MP4 · H.264 · 30 fps",
    "nota": "Si el material es a 60 fps, mantenerlo."
  },
  {
    "k": "COLOR",
    "v": "sRGB",
    "nota": "Nunca CMYK para pantallas: los colores cambian al subir."
  }
];

export const BRIEF: [string, string][] = [
  [
    "Cliente",
    "Para qué cliente es. Si es nuevo, avisar antes."
  ],
  [
    "Objetivo",
    "Qué tiene que lograr la pieza: vender, informar, conseguir consultas."
  ],
  [
    "Canal y formato",
    "Dónde se publica y en qué medidas. Ver la pestaña Formatos."
  ],
  [
    "Orgánico o pauta",
    "Si es pauta, qué ubicaciones y si necesita variantes."
  ],
  [
    "Copy final",
    "El texto que va en la pieza, revisado. No lo escribe diseño."
  ],
  [
    "Material",
    "Link a la carpeta con fotos, videos o logos a usar."
  ],
  [
    "Referencias",
    "Piezas que sirvan de ejemplo, propias o de otras marcas."
  ],
  [
    "Fecha de publicación",
    "Cuándo sale. Así calculamos el tiempo real."
  ]
];

export const TIEMPOS: [string, string][] = [
  [
    "Post o historia",
    "1 día"
  ],
  [
    "Carrusel",
    "2 días"
  ],
  [
    "Reel",
    "3 días"
  ],
  [
    "Set de pauta",
    "3 días"
  ],
  [
    "Campaña completa",
    "5 días"
  ],
  [
    "Ronda de cambios",
    "1 día"
  ]
];

export const CAMBIOS = [
  "Todos los cambios juntos en un solo mensaje.",
  "Marcar sobre la pieza o indicar placa y texto exacto.",
  "Incluimos dos rondas de cambios por pieza.",
  "Si cambia el brief, es un pedido nuevo."
];

export const CHECKS = [
  "Logo en su versión correcta y sin deformar",
  "Colores y tipografías del manual de marca",
  "Ortografía y tildes revisadas",
  "Datos verificados: precios, fechas, teléfonos",
  "Texto dentro de las zonas seguras",
  "Medida y formato del pedido",
  "Peso dentro del límite de la plataforma",
  "Nombre de archivo con la nomenclatura",
  "Subido a la carpeta de entregas del cliente",
  "Editable guardado y ordenado"
];
