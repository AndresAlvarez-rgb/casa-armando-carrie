# Casa AC — Look and feel

Presentación de acabados de Casa Armando y Carrie, Estudio Altea.

Sitio en GitHub Pages: https://andresalvarez-rgb.github.io/casa-armando-carrie/

## Cómo actualizar

1. Edita `index.html`, `assets/app.css` o `assets/app.js` en la rama `main` (raíz del repo).
2. Un push a `main` dispara el workflow *Deploy GitHub Pages* y actualiza el mismo link.
3. No hace falta cambiar la URL.

Las imágenes y las fuentes se guardan empaquetadas en `_pack/` (el conector de GitHub no sube binarios). Si cambian renders, paletas o fuentes, regenera el paquete (`assets.tar.gz` en base64, trozos `part-*.b64`) y vuelve a subir los trozos; el workflow los descomprime antes de publicar.

## Nota técnica

GitHub MCP (`push_files` / `create_or_update_file`) rechaza archivos que no son texto (`$file` solo acepta texto). Por eso las fotos y los `.woff2` van como texto en `_pack/` y `scripts/unpack_assets.py` los reconstruye en el deploy.
