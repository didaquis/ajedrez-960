import { isPositionNumber, randomPositionNumber } from './position.ts';

export function pathOf(positionNumber: number): string {
  return `/${String(positionNumber)}`;
}

/** Enlace completo a una posición, para compartirlo. */
export function urlOf(positionNumber: number): string {
  return new URL(pathOf(positionNumber), window.location.origin).href;
}

/**
 * Posición que corresponde a una ruta: al azar en la portada y `undefined` si
 * la ruta no es válida.
 */
export function positionNumberAt(path: string): number | undefined {
  // `/index.html` es un fichero que existe, así que el servidor también lo
  // sirve como portada.
  if (path === '/' || path === '/index.html') {
    return randomPositionNumber();
  }

  // Sin ceros a la izquierda, para que cada posición tenga una sola URL. La
  // barra final se admite porque algunos servidores la añaden.
  const digits = /^\/(0|[1-9]\d*)\/?$/.exec(path)?.[1];
  const positionNumber = Number(digits);
  return isPositionNumber(positionNumber) ? positionNumber : undefined;
}
