# Cambios de rendimiento

## index.html
- **Banner (LCP) sin esperar a Supabase:** `<link rel="preload">` del banner (móvil y escritorio) y el skeleton ahora muestra el banner real, con las mismas medidas que el hero final (menos saltos de diseño).
- **Caché local (stale-while-revalidate):** la tienda se pinta al instante con la última respuesta (`localStorage`, clave `dbs_cache_v1`, vence a los 7 días) y se refresca en segundo plano. Si los datos cambiaron, se vuelve a pintar; si hay un diálogo abierto, espera a que lo cierres.
- `store_settings` pide solo `whatsapp, yape_number, yape_holder` en vez de `*`.
- Fuente Fredoka ya no bloquea el primer pintado (`media="print"` + `onload`, con `<noscript>` de respaldo).
- Ciclo de color móvil: `IntersectionObserver` en lugar de `getBoundingClientRect()` cada 2,8 s; se pausa con un diálogo abierto.
- Segunda foto de cada producto: en escritorio solo se precarga en las 8 primeras tarjetas (el resto, al pasar el cursor).
- Blur más liviano en móviles táctiles (header, hoja de producto, barra inferior). Se respeta `prefers-reduced-transparency`.
- Soporte opcional para imágenes redimensionadas (ver abajo).

## config.js
- Nueva opción `imgTransform` (por defecto `false`). Ponla en `true` solo si tu plan de Supabase incluye *Image Transformations*: las fotos se pedirán a 160–900 px con `srcset` en las tarjetas.

## admin.html
- `supabase-js` fijado a `2.45.4` (igual que la tienda), `preconnect` y fuente sin bloqueo.

## Sin cambios (a propósito)
- `consent.js`, `legal.css` y las páginas legales se dejaron igual.
