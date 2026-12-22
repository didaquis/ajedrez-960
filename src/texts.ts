/** Todos los textos de la interfaz. Los componentes nunca los escriben directamente. */
export const texts = {
  appName: 'Ajedrez 960',
  position: (positionNumber: number) => `Posición ${String(positionNumber)}`,
  invalidUrl:
    'Esa dirección no corresponde a ninguna posición. Te mostramos una al azar.',
  positionNumber: 'Número de posición',
  showPosition: 'Ver posición',
  invalidPositionNumber: 'Escribe un número entre 0 y 959',
  previousPosition: 'Anterior',
  nextPosition: 'Siguiente',
  drawPosition: 'Sortear',
  boardFromWhite: 'Tablero visto desde las blancas',
  pieces: {
    white: {
      K: 'rey blanco',
      Q: 'dama blanca',
      R: 'torre blanca',
      B: 'alfil blanco',
      N: 'caballo blanco',
      P: 'peón blanco',
    },
    black: {
      K: 'rey negro',
      Q: 'dama negra',
      R: 'torre negra',
      B: 'alfil negro',
      N: 'caballo negro',
      P: 'peón negro',
    },
  },
  piecesCredit: 'Piezas de Colin M.L. Burnett,',
  piecesLicense: 'licencia BSD',
} as const;
