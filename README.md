# Ajedrez 960

Generador de posiciones iniciales de Chess960. Aplicación estática hecha con Vite, React y TypeScript.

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

## Textos de la interfaz

Están todos en `src/texts.ts`. Los componentes los importan de ahí.

## Piezas

Las piezas de `src/pieces/` son obra de Colin M.L. Burnett y se usan con licencia BSD. El texto de la licencia está en `public/licencia-piezas.txt` y se publica con la web.
