---
name: Ajedrez 960
description: Un tablero sobre fieltro verde oscuro, con lo justo alrededor para colocar las piezas.
colors:
  paper: '#17251f'
  hollow: '#0a130f'
  ink: '#e9f0ec'
  ink-soft: '#a9bab1'
  outline: '#7c9287'
  accent: '#86cfae'
  on-accent: '#0d1f17'
  accent-soft: '#263d33'
  square-light: '#c3d0c8'
  square-dark: '#6d8a7b'
  board-mark: '#0a3324'
typography:
  display:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: 'clamp(1.625rem, 8.2vw, 2rem)'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.04em'
    fontFeature: 'tnum'
  title:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: 'clamp(1.25rem, 8.5vw, 1.75rem)'
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: '-0.02em'
  body:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.5
  small:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.5
rounded:
  radius: '0.375rem'
spacing:
  space-1: '0.25rem'
  space-2: '0.5rem'
  space-3: '1rem'
  space-4: '1.5rem'
  space-5: '2.5rem'
  space-6: '4rem'
components:
  button:
    textColor: '{colors.ink}'
    typography: '{typography.body-strong}'
    rounded: '{rounded.radius}'
    padding: '0.25rem 1rem'
    height: '2.75rem'
  button-hover:
    backgroundColor: '{colors.accent-soft}'
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.on-accent}'
    typography: '{typography.body-strong}'
    rounded: '{rounded.radius}'
    padding: '0.25rem 1rem'
    height: '2.75rem'
  button-icon:
    textColor: '{colors.ink}'
    rounded: '{rounded.radius}'
    padding: '0'
    size: '2.75rem'
  field:
    backgroundColor: '{colors.hollow}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.radius}'
    padding: '0.25rem 0.5rem'
    height: '2.75rem'
  field-button:
    backgroundColor: '{colors.accent-soft}'
    textColor: '{colors.ink}'
    typography: '{typography.body-strong}'
    rounded: '{rounded.radius}'
    height: '2.75rem'
  view-option:
    textColor: '{colors.ink-soft}'
    typography: '{typography.small}'
    height: '2.75rem'
  view-option-selected:
    textColor: '{colors.ink}'
  board-square-light:
    backgroundColor: '{colors.square-light}'
  board-square-dark:
    backgroundColor: '{colors.square-dark}'
---

# Design System: Ajedrez 960

## Overview

**Creative North Star: "El fieltro de la pieza"**

El color sale del objeto que los jugadores tienen en la mano: el verde del fieltro que llevan las piezas en la base. Ese verde, muy oscurecido, es el fondo de la página; aclarado, es el único acento; y con poca saturación tiñe los grises y las casillas. Todo parece cortado de la misma tela.

El tablero es lo más grande y lo más claro de la pantalla. A su alrededor hay un titular grande con el número de posición y unos controles discretos, dibujados con una línea fina. Es un diseño editorial y minimalista: ordena con el tamaño, el espacio y el grosor de la letra, sin adornos.

La pantalla se mira de reojo mientras se colocan piezas de verdad, así que tiene que leerse a distancia de brazo y quedarse quieta. Rechaza cuatro aspectos: la plataforma de ajedrez con paneles densos, relojes y estadísticas; el ajedrez de lujo con madera, dorados y serifas ornamentales; el videojuego con neón, brillos y degradados; y el panel SaaS genérico con tarjetas, insignias e iconos decorativos.

**Key Characteristics:**

- Un solo tono, el verde del fieltro, en fondo, grises, casillas y acento.
- Solo tema oscuro, con un tablero claro que destaca sobre él.
- Una familia tipográfica y dos grosores.
- Superficies planas: línea y tono en lugar de sombra.
- El significado nunca depende solo del color.

## Colors

Una paleta monocroma: todos los colores comparten el tono del fieltro (en torno a 164° en OKLCH) y solo cambian de luminosidad y saturación.

### Primary

- **Verde fieltro** (`accent`, #86cfae): el botón «Sortear posición», la línea de la vista elegida y el anillo de foco. Nada más.
- **Tinta sobre fieltro** (`on-accent`, #0d1f17): el texto sobre Verde fieltro (contraste 9,4:1).
- **Fieltro en sombra** (`accent-soft`, #263d33): el fondo de un botón secundario al pasar el ratón o pulsarlo, y el del botón «Ver», dentro del campo.

### Neutral

- **Fieltro nocturno** (`paper`, #17251f): el fondo de la página. Está repetido en `index.html` y en el manifiesto, y los tres tienen que cambiar a la vez.
- **Hueco** (`hollow`, #0a130f): el fondo de los campos. Es más oscuro que la página para que un campo vacío no parezca un botón sin texto.
- **Tiza** (`ink`, #e9f0ec): el texto principal, los iconos y el borde de un campo con error (13,7:1 sobre el fondo).
- **Tiza gastada** (`ink-soft`, #a9bab1): el nombre de la web, las coordenadas, las leyendas, las vistas no elegidas y el número actual dentro del campo (7,8:1 sobre el fondo).
- **Costura** (`outline`, #7c9287): los bordes de botones y campos y la línea base del selector de vista (4,8:1 sobre el fondo).

### Tablero

- **Casilla clara** (`square-light`, #c3d0c8) y **Casilla oscura** (`square-dark`, #6d8a7b): solo para las casillas. El icono de la web es un caballo blanco sobre una Casilla oscura, y repite ese color porque un SVG suelto no puede leer variables de CSS.
- **Marca de enroque** (`board-mark`, #0a3324): los bordes y las flechas del enroque, siempre sobre las casillas (3,7:1 en la oscura y 8,7:1 en la clara).

### Named Rules

**The Un Solo Fieltro Rule.** Hay un único color de acento y una única acción principal por pantalla. Si dos elementos compiten por el Verde fieltro, uno sobra.

**The Contorno Negro Rule.** Las piezas de ambos bandos tienen el contorno negro, así que ninguna casilla puede ser muy oscura, aunque el fondo lo sea. Piezas y marcas mantienen al menos 3:1 con las dos casillas; `e2e/design.spec.ts` lo comprueba. Con colores forzados (el contraste alto del sistema), el tablero conserva los suyos y el resto de la página adopta los del usuario.

**The Sin Rojo Rule.** Un error no introduce otro color: se distingue por un borde más grueso y por el texto en negrita.

## Typography

**Display / Body Font:** Schibsted Grotesk (variable, solo el subconjunto latino), con `system-ui, sans-serif` como alternativa.

**Character:** una grotesca de periódico, compacta y clara. La misma familia sirve para el titular y para las coordenadas; el contraste viene de la escala, no de mezclar tipos.

### Hierarchy

- **Display** (600, `clamp(1.625rem, 8.2vw, 2rem)`, interlineado 1, tracking -0,04em): solo el número de posición. En el móvil es el texto más grande, pero deja que mande el tablero. En escritorio, donde no le quita sitio, mide 3,75rem, y en un móvil en horizontal, 3rem.
- **Title** (600, `clamp(1.25rem, 8.5vw, 1.75rem)`, interlineado 1,2, tracking -0,02em): el titular de la página 404, con líneas equilibradas.
- **Body** (400, 1rem, interlineado 1,5): el texto normal, las etiquetas, los campos y la descripción del enroque.
- **Body strong** (600, 1rem, interlineado 1,5): los botones, el nombre de la web y los errores.
- **Small** (400, 0,875rem, interlineado 1,5; 1,2 dentro de un control y 1 en las coordenadas): coordenadas, leyendas y opciones de vista. Con grosor 600, la vista elegida y los botones de copiar.

### Named Rules

**The Dos Grosores Rule.** Solo se usan 400 y 600, aunque la fuente variable permita más.

**The Cifras Fijas Rule.** Los números de posición llevan cifras tabulares, en el titular y en el campo, para que no bailen al pasar de una posición a otra.

## Layout

**Móvil:** una columna de hasta 36rem en el orden del documento: nombre, número, tablero y controles. Los controles van de lo que más ayuda a empezar la partida a lo que menos: «Sortear posición», el selector de vista con el botón de girar, el número de posición con las contiguas y copiar. A 390 × 664 px, el selector de vista se ve sin desplazarse y, al elegir un enroque, asoma debajo el principio de su explicación. El margen y la separación son de 1rem.

**Escritorio** (desde 64rem de ancho): el tablero ocupa la primera columna y todo lo demás se apila en un panel de 22rem a la derecha, separado 4rem. El margen de la página es de 2,5rem.

**Móvil en horizontal** (desde 40rem de ancho, si la altura no pasa de 30rem): las mismas dos columnas, más apretadas para que el tablero sea lo más grande posible. El panel mide entre 18 y 22rem, la separación es de 1,5rem y el margen, de 1rem. También se reduce el espacio entre filas y entre grupos. El tablero se queda fijo mientras se recorren los controles. La condición de las dos composiciones está repetida en `App.css` y `Board.css`, y las medidas cambian en `tokens.css`.

**Tablero:** los números de fila cuelgan en el margen de la página, de modo que las casillas se alinean con el texto y aprovechan todo el ancho. Siempre cabe entero en la altura de la pantalla, y en escritorio no pasa de 48rem.

**Ritmo:** 0,5rem entre controles de un mismo grupo, 1rem entre filas relacionadas y 1,5rem entre grupos. Los botones de una fila se reparten el ancho y saltan de línea cuando el texto se amplía.

**404:** una sola columna. En el móvil es la misma que la de una posición; con dos columnas, se queda en el ancho del panel.

### Named Rules

**The Tablero Manda Rule.** Nada tapa el tablero ni lo empuja fuera de la pantalla. Se ve completo desde 320 px de ancho.

**The Página Quieta Rule.** Un mensaje pasajero, como «Enlace copiado», tiene su línea reservada para no mover el resto.

## Elevation & Depth

Hoy no hay sombras, ni degradados, ni desenfoques. La profundidad se expresa con el tono (tablero claro sobre fondo oscuro) y con la línea. El único apilamiento ocurre dentro del tablero: las piezas van sobre las casillas, y las marcas y flechas del enroque, sobre las piezas.

### Named Rules

**The Fieltro Plano Rule.** Lo que está en la página es plano: si necesita destacar, se le da más tamaño, más espacio, una línea o un cambio de tono. Solo un elemento que flote sobre ella, como un diálogo o un menú, puede llevar una sombra discreta.

## Shapes

- **Controles:** esquinas poco redondeadas (0,375rem) y borde de 1px. Es el único radio.
- **Tablero:** ángulos rectos, sin marco ni separación entre casillas.
- **Grosor de línea:** 1px en reposo, 2px en el error y el foco, 3px en la vista elegida y en la casilla de destino.
- **Trazo:** discontinuo o continuo. En las casillas, origen o destino; en las flechas, torre o rey.
- **Iconos:** lienzo de 24, trazo de 2 y extremos redondeados, dibujados a 1,5rem con el color del texto. Las flechas de los botones contiguos recortan el lienzo a 10 de ancho.

## Components

Los controles son sobrios y firmes: al menos 2,75rem de alto (44px), contorno fino y sin transiciones. El anillo de foco es común a todos: 2px de Verde fieltro, separado 2px. No hay estado deshabilitado, porque ninguna acción llega a estarlo.

### Buttons

- **Secundario** (`.button`): transparente, con borde Costura y texto Tiza en negrita. Al pasar el ratón o pulsarlo, el fondo pasa a Fieltro en sombra.
- **Principal** (`.button-primary`): fondo y borde Verde fieltro, con Tinta sobre fieltro. No cambia al pasar el ratón y baja a una opacidad de 0,85 al pulsarlo. Solo hay uno: «Sortear posición».
- **Contiguo** (`.button-step`): un botón secundario con el número de la posición a la que lleva, en cifras tabulares, y una flecha hacia su lado. Su nombre accesible es «Posición 93». No dice «Anterior», que se entendería como volver a la que se veía antes. Los dos van a los lados del campo de número.
- **De icono** (`.button-icon`): cuadrado de 2,75rem, con el nombre accesible en `aria-label` y `title`. Solo se usa para girar el tablero.

### Inputs / Fields

- **Campo de número** (`.number-field`): un hueco del alto de un botón y con su mismo borde, con el fondo Hueco. La etiqueta, en Small, está siempre visible encima. Muestra en Tiza gastada el número de la posición actual, que desaparece al escribir.
- **Botón dentro del campo:** «Ver», relleno de Fieltro en sombra y sin borde. Se dibuja más bajo que el hueco, pero se puede pulsar en los 44px de alto. Al pulsarlo baja a una opacidad de 0,85. Su nombre accesible es «Ver posición». El foco del campo rodea el conjunto; el del botón, solo el botón. Con colores forzados no hay relleno, y lo separa del número una línea de 1px.
- **Campo de solo lectura** (`.field`): el mismo hueco, sin botón. Se usa para copiar a mano.
- **Error:** borde de 2px en Tiza y, debajo, el aviso en negrita a todo el ancho. Desaparece al volver a escribir.

### Navigation

- **Selector de vista** (`.view-picker`): parece una fila de pestañas, pero es un grupo de botones de opción. Comparten una línea base de 1px; la opción elegida lleva una línea de 3px en Verde fieltro, texto Tiza y negrita. Al pasar el ratón por otra opción, su texto pasa a Tiza. Toda la superficie de la opción se puede pulsar. Su leyenda, «Ver en el tablero», es solo para lectores de pantalla: las opciones se entienden sin ella.

### Tablero (componente propio)

- **Casillas y piezas:** cada pieza ocupa toda su casilla. Las coordenadas van fuera, en Tiza gastada: filas a la izquierda y columnas debajo.
- **Marcas de enroque:** origen con borde discontinuo de 2px, metido un 8 % en la casilla; destino con borde continuo de 3px, a ras de la casilla. Una casilla puede llevar las dos.
- **Flechas de enroque:** salen de la casilla hacia el centro, avanzan y vuelven en ángulo recto. La del rey es continua y la de la torre, discontinua; van a distinta altura para no taparse. La línea acaba en la base de la punta, para no asomar por el extremo.
- **Movimiento:** al cambiar de posición o de vista, las piezas se deslizan en horizontal durante 250 ms (`ease-in-out`). Es la única animación. No se usa al girar el tablero ni con movimiento reducido.

### Copiar

- **Botones y confirmación:** dos botones secundarios con texto Small en negrita y, debajo, la línea reservada para el resultado. Si el navegador no permite copiar, aparece un campo de solo lectura con el texto.

## Do's and Don'ts

### Do:

- **Do** usar las variables de `src/tokens.css` para todo color, tamaño de letra y espacio; solo quedan fuera los grosores de línea y sus ajustes.
- **Do** reservar Verde fieltro (#86cfae) para la acción principal, la vista elegida y el foco.
- **Do** acompañar cada diferencia de color con otra de línea, grosor o texto.
- **Do** dar a todo lo que se pulsa al menos 2,75rem de alto.
- **Do** comprobar cada cambio a 320 px de ancho y con el texto al 200 %.
- **Do** teñir cualquier gris nuevo con el tono del fieltro.

### Don't:

- **Don't** usar sombras, degradados, brillos ni desenfoques como decoración. Solo un elemento que flote sobre la página, como un diálogo o un menú, puede llevar una sombra discreta.
- **Don't** meter los controles en tarjetas ni añadir insignias o iconos decorativos.
- **Don't** acercarse a una plataforma de ajedrez: ni paneles densos, ni barras laterales, ni relojes, ni estadísticas.
- **Don't** recurrir al ajedrez de lujo: ni madera, ni dorados, ni texturas, ni serifas ornamentales.
- **Don't** añadir un segundo acento, tampoco rojo para los errores.
- **Don't** oscurecer las casillas hasta que el contorno negro de las piezas baje de 3:1.
- **Don't** animar como decoración. Una animación tiene que ayudar a entender un cambio, ser breve y desactivarse con movimiento reducido.
