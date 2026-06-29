# AGENTS.md — Scraper Precios Supermercados Chile

Este archivo define las reglas que el Guardian Angel revisa en cada commit.

## Dominio

Este proyecto es una extensión de navegador (Chrome/Edge, Manifest V3) que compara precios de productos entre Jumbo, Lider y Tottus mientras el usuario navega. El usuario posee tarjetas de cada cadena (Scotiabank Cencosud, Lider BCI, CMR Falabella), por lo que la extensión debe mostrar el precio más bajo alcanzable con tarjeta.

## Reglas obligatorias

### Precios
- Los precios SIEMPRE deben ser `int` (CLP no tiene decimales). Nunca `float`.
- Todo precio capturado desde el DOM o API debe pasar por una función `normalizePrice()` o `normalize_price()` antes de ser almacenado o comparado.
- Los precios con tarjeta deben almacenarse separados del precio lista: `priceRegular`, `priceCard`, `priceSale`.

### Endpoints y selectores
- Los endpoints de API de cada supermercado deben estar en un archivo de constantes (`constants.js`, `constants.ts` o `constants.py`), nunca hardcodeados inline.
- Los selectores CSS/XPath deben estar en constantes nombradas, no como strings literales dispersos en el código.
- Cada supermercado debe tener su propio módulo aislado (`jumbo.js`, `lider.js`, `tottus.js`). No mezclar lógica de distintos supermercados en un mismo archivo.

### Seguridad
- No almacenar credenciales del usuario en `localStorage` ni en el código. Usar `chrome.storage.local` con datos mínimos necesarios.
- No hacer requests cross-origin desde content scripts sin pasar por el background service worker.

### Calidad
- Cada función de extracción de precio debe tener al menos un test unitario con precio mockeado.
- Si se modifica la lógica de comparación de precios, verificar que el test de "precio con tarjeta siempre gana si es menor" siga pasando.

## Lo que NO revisar
- Archivos de configuración de bundler (webpack.config.js, vite.config.ts)
- Archivos `*.test.*` y `*.spec.*`
- Lockfiles (`package-lock.json`, `yarn.lock`)
