import { expect, test } from 'vitest';
import { netlifyRedirects } from './netlify-redirects';

test('hay una regla con código 200 por posición, de /0 a /959', () => {
  const rules = netlifyRedirects().trimEnd().split('\n');

  expect(rules).toEqual(
    Array.from(
      { length: 960 },
      (_, number) => `/${String(number)} /index.html 200`,
    ),
  );
});
