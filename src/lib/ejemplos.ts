// Ejemplos (antes/después) de cada prompt. Si la ficha del prompt tiene sus propios
// archivos cargados en Administrar, se usan esos; si no, los de esta lista.
const BASE = 'https://qlmpaciwphwpsielupls.supabase.co/storage/v1/object/public/archivos/prompts';

export const EJEMPLOS: Record<string, { imagen?: string; video: string }> = {
  'camera-push-in': {
    imagen: `${BASE}/camera-push-in/ce33f417-dbe1-416f-92bc-a8e42abfd6d5.jpg`,
    video: `${BASE}/camera-push-in/19807cad-ee39-4d47-b9fd-360733235254.mp4`
  }
};
