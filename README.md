# Electra Castillejense · Borrador de rediseño (no oficial)

Prueba de concepto de rediseño de electracastillejense.es. Mismos textos, fotos y logotipo; nuevo diseño.
No es la web oficial: todas las páginas llevan `noindex` y un cartel de borrador.

- HTML, CSS y JavaScript puros, sin dependencias.
- Noticias en `noticias.json` (se cargan con `fetch`: hace falta servirlo por HTTP, por ejemplo `python3 -m http.server`).
- Formularios solo maquetados, sin envío.
- Imágenes en `assets/` con su URL de origen en `assets/FUENTES.md`.

## Despliegue
`.github/workflows/pages.yml` publica el repositorio en GitHub Pages.
En GitHub: Settings → Pages → Source: **GitHub Actions**.
