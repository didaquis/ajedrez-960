# Ajedrez 960

Generador de posiciones iniciales de Chess960, para colocar las piezas en un tablero físico: <https://ajedrez960.netlify.app>.

- Sortea una posición o elígela por su número, de 0 a 959.
- Gira el tablero y consulta cómo quedan los enroques.
- Comparte el enlace de la posición o copia su FEN.

<p>
  <img src="docs/screenshots/movil-posicion.png" width="300" alt="La posición 300 en un móvil: el tablero con las piezas colocadas y, debajo, los botones para sortear, elegir otra posición y copiar el enlace o el FEN." />
  <img src="docs/screenshots/movil-enroque.png" width="300" alt="El enroque corto de la posición 300: una flecha lleva el rey de e1 a g1 y un texto explica el movimiento." />
</p>

Es una aplicación estática hecha con Vite, React y TypeScript.

## Documentación

- [`PRODUCT.md`](PRODUCT.md): para quién es la web, qué hace y qué queda fuera.
- [`DESIGN.md`](DESIGN.md): el sistema de diseño.
- [`CONTEXT.md`](CONTEXT.md): el vocabulario del proyecto.

## Requisitos

Node.js 22.22.2 o posterior de la rama 22 (la que usa `.nvmrc`), o 24.15.0 o posterior de la rama 24.

## Arrancar

```sh
npm ci
npm run dev
```

## Probar

```sh
npm test           # tests unitarios (Vitest)
npm run test:e2e   # tests end-to-end (Playwright)
```

Antes de la primera ejecución de los tests end-to-end hay que instalar el navegador:

```sh
npx playwright install chromium
```

Los tests end-to-end compilan la aplicación y se ejecutan contra el resultado.

## Comprobar el código

```sh
npm run lint
npm run typecheck
npm run format        # aplica el formato
npm run format:check  # solo lo comprueba
```

## Compilar

```sh
npm run build    # genera dist/
npm run preview  # sirve dist/ en local
```

## Desplegar

Netlify compila y publica cada cambio que llega a `main`, con la configuración de `netlify.toml`. No espera a la CI: conviene fusionar solo las PR que la tengan en verde.

- **Vista previa**: cada PR tiene la suya, en una URL pública que Netlify enlaza en la propia PR.
- **Direcciones**: al compilar se genera `dist/_redirects`, con una regla por posición. Las demás direcciones responden con el código 404. `npm run preview` no aplica estas reglas y siempre responde 200: el código se comprueba en la vista previa de la PR.
- **Créditos**: el plan gratuito da 300 al mes y cada despliegue a producción gasta 15. Si se agotan, la web se pausa hasta el mes siguiente. Por eso no se publica cuando solo cambian la documentación, los tests o la CI.
- **Volver a una versión anterior**: en Netlify, en «Deploys», se elige un despliegue anterior y se pulsa «Publish deploy».

## Uso sin conexión

La web es una PWA instalable. `vite-plugin-pwa` genera el manifiesto y el service worker al compilar, así que en `npm run dev` no están activos: para probarlos hay que usar `npm run build` y `npm run preview`.

El service worker guarda la aplicación entera en la primera visita. Cuando se publica una versión nueva, la siguiente visita la descarga en segundo plano y la posterior ya la muestra.

## Textos de la interfaz

Están todos en `src/texts.ts`. Los componentes los importan de ahí.

## Vista previa de los enlaces

El título, la descripción y los metadatos para compartir se escriben en el HTML al compilar (`vite.config.ts`), con los textos de `src/texts.ts`. Son los mismos en todas las rutas. Al cargar, la aplicación cambia el título por el de la posición que se muestra.

La imagen es `public/vista-previa.png`. Se genera con los colores, la tipografía y las piezas de la web, y hay que repetirlo a mano si cambian:

```sh
npm run preview-image
```

Usa el navegador de los tests end-to-end, que tiene que estar instalado.

## Diseño

El sistema de diseño se describe en [`DESIGN.md`](DESIGN.md).

Las capturas de este README están en `docs/screenshots/`. Hay que repetirlas a mano si cambia el aspecto de la web: posición 300, 390 × 960 px y densidad 2.

Los colores, la tipografía y el espaciado son variables de `src/tokens.css`. Solo hay tema oscuro, sea cual sea el del sistema. El color de fondo se repite en `index.html` y en el manifiesto (`vite.config.ts`), que no pueden leer variables de CSS.

La tipografía es Schibsted Grotesk, con licencia SIL Open Font License 1.1. El texto de la licencia está en `public/licencia-tipografia.txt` y se publica con la web.

## Piezas

Las piezas de `src/pieces/` son obra de Colin M.L. Burnett y se usan con licencia BSD. El texto de la licencia está en `public/licencia-piezas.txt` y se publica con la web, en `/licencia-piezas.txt`. Ninguna página lo enlaza, pero no hay que borrarlo: la licencia exige que acompañe a las piezas.

Los iconos de `public/icons/` usan el caballo blanco de ese mismo juego. El fondo es el color de la casilla oscura (`--square-dark`), que hay que repetir a mano en `icon.svg` si cambia. Los PNG se exportan a partir de `icon.svg`; en `icon-maskable-512.png` y `apple-touch-icon.png` el fondo no tiene esquinas redondeadas y la pieza es más pequeña, para que quepa entera cuando el sistema recorta el icono.
