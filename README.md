# Mis Finanzas

App instalable (PWA) para registrar gastos y entradas en Bs, dólares, USDT y dólares canadienses.

- Se publica gratis en GitHub Pages.
- Los datos se guardan en Firebase (plan gratuito Spark), separados por usuario. Ver `firestore.rules`.
- Sin `firebase-config.js` configurado, funciona en modo prueba con los datos solo en el teléfono.

Archivos: `index.html`, `styles.css`, `app.js` (pantallas y lógica), `store.js` (datos), `sw.js` (funciona sin internet), `vendor/xlsx.full.min.js` (exportar a Excel).
