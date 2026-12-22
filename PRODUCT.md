# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Usuario principal: dos personas que van a jugar una partida de Chess960 en persona, ante un tablero físico y con el móvil en la mano. Necesitan sortear o elegir una posición inicial, colocar las piezas sin equivocarse y, si hace falta, consultar cómo queda el enroque.

## Product Purpose

Web pública y sin registro para elegir o sortear una de las 960 posiciones iniciales de Chess960 y ver cómo se colocan las piezas. Cumple su función cuando los jugadores tienen el tablero físico bien colocado y pueden empezar la partida.

## Positioning

Hace una única cosa, gratis, sin publicidad y sin cookies: abrir, sortear y colocar.

## Operating Context

- Se usa junto a un tablero físico: se mira la pantalla y se colocan las piezas a mano. El móvil es el primer caso; el escritorio también se admite.
- Puede no haber cobertura: tras la primera visita, la web funciona sin conexión y se puede instalar.
- Una posición se comparte con su enlace (`/518`) o se lleva a otra herramienta copiando su FEN.
- Producción: <https://ajedrez960.netlify.app>.

## Capabilities and Constraints

Funcionalidad actual:

- Sortear, elegir por número (0 a 959, numeración de Scharnagl) y pasar a la anterior o la siguiente. El sorteo es equiprobable y excluye la posición que se está mostrando.
- Tablero 8×8 con ambos bandos y coordenadas, que se puede girar. Las piezas no se pueden mover.
- Enroque corto y largo de cada posición, en el tablero y explicado con texto.
- Una URL por posición. `/` abre una al azar y «atrás» vuelve a la anterior. Las direcciones no válidas muestran una página 404.
- Copiar el enlace y el FEN. El FEN solo se muestra si el navegador no permite copiarlo.

Límites vigentes:

- Aplicación estática, sin servidor.
- Solo en castellano, con todos los textos en `src/texts.ts`.
- Solo tema oscuro, sea cual sea el del sistema. Sustituye al tema claro u oscuro que pedía la especificación.
- Fuera de alcance: jugar partidas, análisis con motor, reloj, cuentas de usuario, historial propio, catálogo de las 960 posiciones y las reglas del enroque comunes al ajedrez clásico.

Terminología: la de `CONTEXT.md`, incluidos los términos que evita.

Sin decidir: obtener el número a partir de las piezas colocadas, como posible segunda versión.

## Brand Commitments

- Nombre visible: «Ajedrez 960».
- Piezas de Colin M.L. Burnett, con licencia BSD. `public/licencia-piezas.txt` tiene que publicarse con la web.
- Tipografía Schibsted Grotesk, con licencia SIL OFL 1.1. `public/licencia-tipografia.txt` se publica con la web.
- El icono es el caballo blanco del mismo juego de piezas (`public/icons/`).
- La especificación acordada (issue 2 de GitHub) pide un diseño minimalista editorial, con el tablero como protagonista y un único color de acento.

## Evidence on Hand

- Las posiciones, los enroques y el FEN se calculan en `src/position.ts` y `src/castling.ts`: son datos reales, no hacen falta ejemplos inventados.
- Imagen para compartir: `public/vista-previa.png`.
- No hay testimonios, cifras de uso, reseñas ni prensa. No deben inventarse.

## Product Principles

1. Solo lo necesario: una función nueva tiene que ayudar a empezar la partida ante el tablero.
2. Nada entre el jugador y la posición: ni registro, ni publicidad, ni cookies, ni pago.
3. Colocar las piezas sin errores es lo primero: el tablero manda sobre todo lo demás.
4. Tiene que servir en el lugar de la partida: en un móvil y sin conexión.

## Accessibility & Inclusion

WCAG 2.1 AA, incluido el uso completo con teclado y lector de pantalla. Los tests end-to-end comprueban además el ancho de 320 px, el texto al 200 % y el movimiento reducido.
