import { expect, test } from 'vitest';
import { castlingOf, firstRankAfter } from './castling';
import { FILES, firstRankOf } from './position';

const allNumbers = Array.from({ length: 960 }, (_, number) => number);

test.each([
  [518, 'short', 'eg', 'hf', 'fg'],
  [518, 'long', 'ec', 'ad', 'bcd'],
  [0, 'short', 'gg', 'hf', 'f'],
  [3, 'short', 'fg', 'gf', ''],
  [10, 'long', 'gc', 'dd', 'cef'],
  [15, 'short', 'eg', 'ff', 'g'],
  [74, 'long', 'dc', 'cd', ''],
  [249, 'long', 'cc', 'bd', 'd'],
] as const)(
  'posición %i, %s: rey %s, torre %s, libres «%s»',
  (positionNumber, side, king, rook, mustBeFree) => {
    const castling = castlingOf(positionNumber, side);

    expect(castling.king.from + castling.king.to).toBe(king);
    expect(castling.rook.from + castling.rook.to).toBe(rook);
    expect(castling.mustBeFree.join('')).toBe(mustBeFree);
  },
);

test.each([
  { side: 'short', kingTo: 'g', rookTo: 'f' },
  { side: 'long', kingTo: 'c', rookTo: 'd' },
] as const)('en las 960 posiciones, $side', ({ side, kingTo, rookTo }) => {
  for (const positionNumber of allNumbers) {
    const firstRank = firstRankOf(positionNumber).join('');
    const { king, rook, mustBeFree } = castlingOf(positionNumber, side);

    const rookIndex =
      side === 'short' ? firstRank.lastIndexOf('R') : firstRank.indexOf('R');
    expect(king, firstRank).toEqual({
      from: FILES[firstRank.indexOf('K')],
      to: kingTo,
    });
    expect(rook, firstRank).toEqual({ from: FILES[rookIndex], to: rookTo });

    // Los dos recorridos juntos forman siempre un tramo sin huecos: han de
    // estar libres todas sus casillas menos las que ocupan el rey y la torre.
    const ends = [king.from, king.to, rook.from, rook.to].sort();
    const stretch = 'abcdefgh'.slice(
      'abcdefgh'.indexOf(ends[0] ?? ''),
      'abcdefgh'.indexOf(ends[3] ?? '') + 1,
    );
    expect(mustBeFree.join(''), firstRank).toBe(
      stretch.replace(king.from, '').replace(rook.from, ''),
    );

    // Tras el enroque quedan el rey, su torre y la otra, salvo que esta
    // empiece en una casilla que debe estar libre.
    const result = firstRankAfter(castlingOf(positionNumber, side));
    const otherRook =
      FILES[
        side === 'short' ? firstRank.indexOf('R') : firstRank.lastIndexOf('R')
      ];
    const expected = FILES.map((file) => {
      if (file === kingTo) return 'K';
      if (file === rookTo || file === otherRook) return 'R';
      return '-';
    });
    expect(result.map((piece) => piece ?? '-').join(''), firstRank).toBe(
      expected.join(''),
    );
  }
});

test.each([
  [518, 'short', 'a', false],
  // BBQNNRKR: la otra torre empieza en f, donde acaba la que enroca.
  [0, 'short', 'f', true],
  // RKRNNQBB: la otra torre empieza en c, donde acaba el rey.
  [959, 'long', 'c', true],
] as const)(
  'posición %i, %s: la otra torre empieza en %s; estorba: %s',
  (positionNumber, side, otherRook, isOtherRookInTheWay) => {
    expect(castlingOf(positionNumber, side)).toMatchObject({
      otherRook,
      isOtherRookInTheWay,
    });
  },
);
