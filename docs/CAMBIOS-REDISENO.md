# Rediseño de la tienda (index.html)

**Idea visual:** la costura. Las puntadas de los banners son el único adorno que se repite (separadores y resumen del pedido).

## Qué cambió
- CSS reescrito desde cero con tokens (paleta oficial, Poppins + Inter, radios por jerarquía). Se eliminaron ~600 líneas de parches, vidrio, degradados y animaciones decorativas.
- Cabecera con buscador real, menú móvil y contador de carrito; barra inferior móvil sólida.
- Tarjetas sin caja, foto sobre crema, "Desde" cuando hay variantes con precios distintos.
- Ficha de producto en 2 columnas (escritorio) y hoja inferior (móvil); stock real ("Quedan 2") y cantidades limitadas al stock.
- Carrito como panel lateral (escritorio) / hoja (móvil). Pie y mapa rediseñados. Cookies y páginas legales con la misma tipografía.
- `sw.js` VERSION v2 para que los clientes reciban el cambio.

## No se tocó
Supabase, RPC, pedidos, pagos, sesión de clientes, `admin.html`, `erp.js`, `config.js`.

## Textos que cambié (revísalos)
Banners, avisos superiores, carrito vacío y pie. Los HEX son los del README.

## Ronda 2: portada en capas, bento y compra
- **Portada con parallax:** cada banner usa 2 capas (`assets/hero/hero-*-fondo*.webp` y `hero-*-bebe*.webp`). Empieza enmarcada y se expande a todo el ancho al hacer scroll (y se encoge al subir). Código en `motion.js`.
- **GSAP + ScrollTrigger** alojados en `assets/vendor/` (sin CDN). Con "reducir movimiento" no se cargan los efectos.
- **Bento de 6 tarjetas** (5 categorías + "Toda la tienda"): malla de color de la paleta, etiquetas de vidrio, sombras suaves. Usa la foto de la categoría o, si no hay, la de su primer producto. Si hay otro número de categorías, vuelve a la fila simple.
- **Ficha de producto:** migas de pan (Inicio › Categoría › Producto), barra fija de compra (precio, cantidad, agregar) y "Consultar por WhatsApp" con el mensaje ya escrito.
- **WhatsApp en móvil:** botón flotante sobre la barra inferior.
- Los banners anteriores (`bebe-banner*.webp`) ya no se usan; puedes borrarlos cuando quieras.
- `sw.js` VERSION v3.

## Ronda 3
- Se quitó el bento de 6 tarjetas; las categorías son chips ("Todo", Ropones, Bodys…).
- El bloque de envíos / Yape o Plin / WhatsApp pasó arriba, antes de la portada (en móvil se desliza de lado). La barra morada de avisos se eliminó porque decía lo mismo.
- "Ingresar" es un botón con borde visible en escritorio, un icono con borde en móvil, y un botón principal dentro del menú.
- Fotos de producto sobre blanco (sin fondo crema) en tarjetas, ficha, carrito y barra fija.
- Tokens y tipografías de `dbaby-salva-web-design-system`: Fredoka (títulos) + Nunito (texto), lavanda #8E8BD0, lima #C4DC87, morado #4A3F6B, crema #FAF8EF, bordes #DDD9EE. También en `legal.css` y páginas legales.
- Los botones principales van en morado #4A3F6B (la guía los pide en lavanda, pero el blanco sobre #8E8BD0 da solo 3,1:1 de contraste).
- `sw.js` VERSION v4.

## Ronda 4
**Tienda**
- Las fotos llenan todo el marco (tarjetas, ficha, carrito y barra fija); antes quedaban franjas a los lados.
- Los precios de tarjetas vecinas quedan a la misma altura aunque un nombre ocupe dos líneas.
- Las migas de pan ocupan una sola línea (el nombre largo se corta con "…").

**Panel de administración (`admin.html`)**
- **Error al borrar/guardar talla y color corregido.** La fila guardaba su id en `data-v` y los botones leían `data-id`, así que se enviaba `undefined` ("invalid input syntax for type uuid").
- **Nuevo ingreso prenda por prenda:** 1) color con gotero sobre la foto del producto (toca la prenda y copia el color, con nombre sugerido) o paleta; 2) tallas con toques (RN, 0-3 m… y "otra talla"); 3) precio y stock una sola vez. Un botón agrega todas las tallas elegidas en ese color.
- El gotero de pantalla (EyeDropper) aparece solo donde el navegador lo permite (escritorio); en Android se usa el gotero sobre la foto.
- Botones y chips activos con mejor contraste (el "Sí, borrar" casi no se leía).
- `sw.js` VERSION v5.
