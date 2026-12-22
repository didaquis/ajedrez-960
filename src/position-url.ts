import { isPositionNumber, randomPositionNumber } from './position';

export interface OpenedPosition {
  positionNumber: number;
  /** La URL no era ni la portada ni la de una posición. */
  invalidUrl: boolean;
}

export function pathOf(positionNumber: number): string {
  return `/${String(positionNumber)}`;
}

/** Enlace completo a una posición, para compartirlo. */
export function urlOf(positionNumber: number): string {
  return new URL(pathOf(positionNumber), window.location.origin).href;
}

/** Posición que corresponde a una ruta; al azar si la ruta no indica ninguna válida. */
export function openPosition(path: string): OpenedPosition {
  // Sin ceros a la izquierda, para que cada posición tenga una sola URL. La
  // barra final se admite porque algunos servidores la añaden.
  const digits = /^\/(0|[1-9]\d*)\/?$/.exec(path)?.[1];
  const positionNumber = Number(digits);

  if (isPositionNumber(positionNumber)) {
    return { positionNumber, invalidUrl: false };
  }
  return { positionNumber: randomPositionNumber(), invalidUrl: path !== '/' };
}
