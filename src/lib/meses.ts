export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export const nombreMes = (mes: number) => MESES[mes - 1] ?? '';

/** "4 carruseles · 2 reels · 6 historias", según las piezas del mes. */
export function resumenPiezas(piezas: { tipo: string }[]) {
  const n = (t: string) => piezas.filter((p) => p.tipo === t).length;
  const partes: [number, string, string][] = [[n('carrusel'), 'carrusel', 'carruseles'], [n('reel'), 'reel', 'reels'], [n('historia'), 'historia', 'historias'], [n('post'), 'posteo', 'posteos']];
  return partes.filter(([k]) => k > 0).map(([k, uno, varios]) => `${k} ${k === 1 ? uno : varios}`).join(' · ');
}
