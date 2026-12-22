import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from './App';

test('muestra el nombre de la aplicación como encabezado principal', () => {
  render(<App />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Ajedrez 960' }),
  ).toBeInTheDocument();
});
