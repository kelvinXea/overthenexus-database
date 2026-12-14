# Enciclopedia de Over the Nexus (web)

Buscador de las 4 305 cartas de _Yu-Gi-Oh! 5D's World Championship 2011: Over the Nexus_ (NDS), con las reglas del
juego: modo de duelo Normal / Turbo como el editor de deck, filtros combinables y búsqueda de texto en los 7 idiomas.
Web de fans sin ánimo de lucro; Yu-Gi-Oh! y los datos de las cartas son © Konami.

Web estática, sin servidor: SvelteKit 3 (Svelte 5) con enrutado por almohadilla (`#/…`), TypeScript, Tailwind v4 y
Bits UI. Los mazos del usuario se guardarán en el navegador.

## Puesta en marcha

```bash
export PATH=$PWD/.tools/node/bin:$PATH   # Node 24 portátil (ignorado por git); o cualquier Node >= 22.17
npm ci
npm run dev
```

Los datos del juego no están en el repositorio. Se generan con el repo hermano `../otn-enciclopedia-datos`
(`python3 exportar_web.py <salida_de_generar>`), que escribe `static/data`, `static/art` y `static/packs`.

## Comprobaciones

```bash
npm run lint && npm run check && npm test   # las pruebas con datos reales se saltan si no está static/data
npm run build                               # -> build/ (rutas relativas: sirve en cualquier carpeta)
```

## Despliegue

- `.github/workflows/ci.yml`: lint, tipos, pruebas y compilación en cada push.
- `.github/workflows/pages.yml` (manual): baja `web-data.tar.gz` de la release con etiqueta `data`
  (créalo con `./package_data.sh` y súbelo a esa release) y publica en GitHub Pages. Lo de Pages es público.

## Estructura

El código está en inglés; los textos de la interfaz, en español e inglés.

- `src/lib/data/`: tipos, carga de datos y preferencias (idioma, modo).
- `src/lib/search/`: filtros, conceptos de texto («robar» = «draw»…), normalización y filtro en la dirección.
- `src/lib/rules/`: reglas del juego (modo Normal/Turbo del editor, artes alternativos).
- `src/lib/components/`, `src/lib/ui/`: interfaz y textos (es/en).
- `src/routes/`: buscador (`#/`) y ficha de carta (`#/card/<id>`).
