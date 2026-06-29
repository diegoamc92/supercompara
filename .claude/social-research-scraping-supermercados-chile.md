# Social Research: Scraping Supermercados Chile
**Fecha:** 2026-06-28
**Queries ejecutadas:**
- "web scraping supermarkets Chile Python tools 2025 2026"
- "site:reddit.com scraping supermercados chile python playwright scrapy"
- "supermarket price scraper Chile Jumbo Lider Tottus tools framework github 2025"

**Fuentes principales:** GitHub, ScrapingBee, ScraperAPI, Scrapfly, Medium

---

## Proyectos chilenos existentes en GitHub

| Proyecto | Supermercados | Framework | Estado |
|----------|--------------|-----------|--------|
| [maogaz/scrap-chilean-supermarkets](https://github.com/maogaz/scrap-chilean-supermarkets) | Lider ✅, Jumbo 🛠, Tottus ❌, Unimarc ❌, Santa Isabel ❌, A Cuenta ❌, Lysto ✅ | Custom Python | Activo (incompleto) |
| [martjanz/vizcacha](https://github.com/martjanz/vizcacha) | Fuentes chilenas | Scrapy | Disponible |

> `maogaz/scrap-chilean-supermarkets` es la referencia más directa para este proyecto.

---

## Lo que funciona (según la comunidad)

- **Python** es el lenguaje dominante para scraping en 2026, sin competencia real
- **Playwright** es la herramienta recomendada para sitios con JavaScript (todos los supermercados chilenos usan JS pesado)
- **Scrapy** para crawling a gran escala con scheduling y middleware propios
- **Requests + BeautifulSoup** solo para páginas estáticas (poco común en supermercados modernos)
- Stack combinado: `Scrapy` como orquestador + `Playwright` para rendering JS es el patrón más robusto

## Lo que no funciona

- **Selenium** en proyectos nuevos: más pesado y menos ergonómico que Playwright (evitar)
- **BeautifulSoup solo**: no sirve para sitios con contenido dinámico (todos los supers chilenos)
- **Scraping directo sin manejo de anti-bot**: Jumbo, Líder, Unimarc usan Cloudflare, DataDome, PerimeterX — bloqueo casi seguro si no se maneja

## El problema principal: Anti-bot

Los supermercados chilenos usan protecciones activas:
- **Cloudflare** (el más común)
- **DataDome**
- **PerimeterX / HUMAN**

Soluciones por costo:
1. **Gratis/DIY**: Playwright con fingerprint spoofing, rotación de user-agents, delays aleatorios
2. **Pagado/API**: ScraperAPI, ScrapFly, Bright Data (bypass gestionado)
3. **IA**: Firecrawl (extracción sin selectores fijos, útil para sitios que cambian layout frecuente)

---

## Stack recomendado para este proyecto

| Necesidad | Herramienta |
|-----------|-------------|
| Sitios JS-heavy (todos los supers) | `Playwright` (Python) |
| Crawling estructurado y pipelines | `Scrapy` |
| Anti-bot bypass DIY | `playwright-stealth` o `camoufox` |
| Anti-bot bypass gestionado | `ScrapFly` o `ScraperAPI` (costo) |
| Extracción sin selectores | `Firecrawl` (emergente 2026) |
| Almacenamiento | PostgreSQL o SQLite + pipeline Scrapy |

## Supermercados Chile por dificultad (estimada)

| Supermercado | URL | Dificultad estimada |
|-------------|-----|-------------------|
| Lider | lider.cl | Media (referencia en maogaz) |
| Jumbo | jumbo.cl | Alta (Cloudflare probable) |
| Tottus | tottus.cl | Media-Alta |
| Unimarc | unimarc.cl | Media |
| Santa Isabel | santaisabel.cl | Media |
| A Cuenta | acuenta.cl | Baja-Media |
| Lysto | lysto.cl | Baja (funciona en maogaz) |

---

## Señal de confianza
**Media** — No hay hilo activo en Reddit específico de Chile, pero los proyectos GitHub (`maogaz`, `vizcacha`) confirman que el stack Python + Scrapy/Playwright es el camino. La información de anti-bot es de alta confianza (fuentes técnicas especializadas 2026).
