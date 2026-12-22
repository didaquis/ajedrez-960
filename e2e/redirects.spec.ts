import { expect, test } from '@playwright/test';

test('las reglas que sirven las posiciones se publican con la web', async ({
  request,
}) => {
  // Sin ellas, Netlify respondería a /518 con un 404. El servidor de los tests
  // no las aplica, así que solo se comprueba que el fichero está.
  const response = await request.get('/_redirects');

  expect((await response.text()).split('\n')).toEqual(
    expect.arrayContaining([
      '/0 /index.html 200',
      '/518 /index.html 200',
      '/959 /index.html 200',
    ]),
  );
});
