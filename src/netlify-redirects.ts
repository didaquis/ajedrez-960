import { POSITION_COUNT } from './position.ts';
import { pathOf } from './position-url.ts';

/**
 * Contenido del fichero `_redirects` de Netlify: las URL de las posiciones
 * sirven la aplicación con código 200. Las demás responden 404 por la regla
 * general de `netlify.toml`, que se evalúa después.
 *
 * Hay una regla por posición porque Netlify no admite rangos ni expresiones
 * regulares. La barra final no necesita reglas aparte: Netlify la ignora.
 */
export function netlifyRedirects(): string {
  return Array.from(
    { length: POSITION_COUNT },
    (_, positionNumber) => `${pathOf(positionNumber)} /index.html 200\n`,
  ).join('');
}
