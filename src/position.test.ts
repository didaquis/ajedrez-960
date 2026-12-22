import { expect, test, vi } from 'vitest';
import { firstRankOf, randomPositionNumber } from './position';

const allNumbers = Array.from({ length: 960 }, (_, number) => number);
const allFirstRanks = allNumbers.map((number) => firstRankOf(number).join(''));

test.each([
  [0, 'BBQNNRKR'],
  [518, 'RNBQKBNR'],
  [959, 'RKRNNQBB'],
])('la posición %i es %s', (number, firstRank) => {
  expect(firstRankOf(number).join('')).toBe(firstRank);
});

test('las 960 posiciones son distintas', () => {
  expect(new Set(allFirstRanks).size).toBe(960);
});

test('todas tienen las mismas piezas que la posición clásica', () => {
  for (const firstRank of allFirstRanks) {
    expect(Array.from(firstRank).sort().join('')).toBe('BBKNNQRR');
  }
});

test('los alfiles están siempre en casillas de distinto color', () => {
  for (const firstRank of allFirstRanks) {
    const distance = firstRank.lastIndexOf('B') - firstRank.indexOf('B');
    expect(distance % 2, firstRank).toBe(1);
  }
});

test('el rey está siempre entre las dos torres', () => {
  for (const firstRank of allFirstRanks) {
    expect(firstRank).toMatch(/R.*K.*R/);
  }
});

test.each([-1, 960, 1.5, NaN])('rechaza el número %d', (number) => {
  expect(() => firstRankOf(number)).toThrow(RangeError);
});

test('el azar da la misma probabilidad a las 960 posiciones', () => {
  const random = vi.spyOn(Math, 'random');
  const drawn = allNumbers.map((slice) => {
    random.mockReturnValueOnce((slice + 0.5) / 960);
    return randomPositionNumber();
  });
  random.mockRestore();

  expect(new Set(drawn)).toEqual(new Set(allNumbers));
});
