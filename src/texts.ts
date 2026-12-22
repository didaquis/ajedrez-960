import type { Castling } from './castling';
import type { BoardFile } from './position';

/** Las casillas se nombran en la fila de las blancas. */
const square = (file: BoardFile) => `${file}1`;

const listFormat = new Intl.ListFormat('es', { type: 'conjunction' });

function describeMovement({ king, rook }: Castling): string {
  const kingFrom = square(king.from);
  const kingTo = square(king.to);
  const rookFrom = square(rook.from);
  const rookTo = square(rook.to);

  if (king.from === king.to) {
    return `El rey no se mueve de ${kingFrom} y la torre va de ${rookFrom} a ${rookTo}.`;
  }
  if (rook.from === rook.to) {
    return `El rey va de ${kingFrom} a ${kingTo} y la torre no se mueve de ${rookFrom}.`;
  }
  return king.from === rook.to && rook.from === king.to
    ? `El rey y la torre intercambian sus casillas: el rey va de ${kingFrom} a ${kingTo} y la torre de ${rookFrom} a ${rookTo}.`
    : `El rey va de ${kingFrom} a ${kingTo} y la torre de ${rookFrom} a ${rookTo}.`;
}

function describeMustBeFree(files: readonly BoardFile[]): string {
  if (files.length === 0) {
    return 'No hace falta dejar libre ninguna casilla.';
  }
  const squares = listFormat.format(files.map(square));
  return files.length === 1
    ? `Debe estar libre ${squares}.`
    : `Deben estar libres ${squares}.`;
}

/** Todos los textos de la interfaz. Los componentes nunca los escriben directamente. */
export const texts = {
  appName: 'Ajedrez 960',
  /** Los del HTML servido: buscadores y enlaces compartidos. */
  page: {
    title: 'Ajedrez 960: posiciones iniciales de Chess960',
    description:
      'Elige o sortea una de las 960 posiciones iniciales de Chess960 y mira cómo se colocan las piezas.',
    imageAlt:
      'Ajedrez 960, con las ocho piezas blancas de una posición inicial en su primera fila.',
  },
  position: (positionNumber: number) => `Posición ${String(positionNumber)}`,
  /** Distingue cada posición en las pestañas, el historial y los marcadores. */
  positionPageTitle: (positionNumber: number) =>
    `Posición ${String(positionNumber)} · Ajedrez 960`,
  notFound: {
    pageTitle: 'Página no encontrada · Ajedrez 960',
    heading: 'Esta dirección no corresponde a ninguna posición',
    nextStep: 'Sortea una o escribe su número.',
  },
  positionNumber: 'Posición de 0 a 959',
  /** Lo que se ve en el botón y su nombre completo, para un lector de pantalla. */
  showPosition: 'Ver',
  showPositionName: 'Ver posición',
  invalidPositionNumber: 'Escribe un número entre 0 y 959',
  drawPosition: 'Sortear',
  flipBoard: 'Girar el tablero',
  boardSeenFrom: {
    white: 'Tablero visto desde las blancas',
    black: 'Tablero visto desde las negras',
  },
  dataNames: {
    link: 'Enlace',
    fen: 'FEN',
  },
  copy: {
    link: 'Copiar enlace',
    fen: 'Copiar FEN',
  },
  copied: {
    link: 'Enlace copiado',
    fen: 'FEN copiado',
  },
  copyFailed: 'No se ha podido copiar. Selecciona el texto y cópialo a mano.',
  viewPicker: 'Ver en el tablero',
  views: {
    initial: 'Inicial',
    short: 'Enroque corto',
    long: 'Enroque largo',
  },
  marks: {
    from: 'origen',
    to: 'destino',
    both: 'origen y destino',
  },
  castling: {
    movement: describeMovement,
    mustBeFree: describeMustBeFree,
    blackDoesTheSame: 'Las negras hacen lo mismo en la fila 8.',
    otherRookInTheWay: (file: BoardFile) =>
      `La otra torre no se muestra: empieza en ${square(file)} y tiene que dejar libre esa casilla antes del enroque.`,
    hiddenPieces: 'Se ocultan las demás piezas para ver el enroque.',
    legend:
      'El borde discontinuo marca las casillas de origen y el continuo, las de destino. La flecha continua es la del rey y la discontinua, la de la torre.',
  },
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
} as const;
