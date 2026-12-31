# Instrucciones del repositorio

- Conserva `README.md`, el proyecto MakeCode de la raíz y los documentos/activos fuente de cada unidad.
- La app vive en `web/` y se construye con `npm ci` y `npm run check` desde esa carpeta.
- Los documentos UT se descubren por carpetas raíz `utN-slug/` con `README.md`; no mantengas un registro duplicado. Usa `unit.json` solo para metadatos especiales.
- `web/public/content/`, `web/public/content-manifest.json` y `web/dist/` son generados. No los añadas a Git.
- No leas, modifiques, muevas, copies, publiques ni incluyas `.atl/`; si existe localmente, debe permanecer intacta y fuera del sitio.
- Antes de afirmar que Pages está publicado por Actions, comprueba el run de GitHub Actions y la URL live. El workflow no sustituye el cambio de fuente de Pages en Settings.
- Mantén TypeScript estricto, componentes con responsabilidades acotadas y URLs compatibles con la base `/digitalizacion-ut1-pareja04/`.
- Mascota 3D flotante (`web/src/components/mascot/GuideMouse.tsx`): solo WebP RGBA en `web/public/mascot/` (`mouse-guide.webp`, `mouse-guide-dracula.webp`, `mouse-guide-anim.webp`, `mouse-guide-dracula-anim.webp`), cargando únicamente el tema activo y con fallback estático para `prefers-reduced-motion: reduce`. Los PNG maestros, frames y temporales de Blender/ffmpeg quedan fuera del repo.
- Mascota de cabecera (`web/src/components/mascot/HeaderMouse.tsx`): componente decorativo (`aria-hidden="true"`) hecho con `botijo` (`^0.4.0`, MIT) junto al wordmark, con paletas `queseria`/`dracula`. Mantener los créditos en `README.md` y `web/README.md`, y las pruebas en `web/src/components/mascot/mascot.test.tsx`.
- La rama principal del repositorio es `master` (no `main`).
