# Informe
**Reconstruido:** la tienda pública (`index.html`, `css/`, `js/`): portada con enterizo 3D en tendedero, historia con scroll, catálogo, filtros, ficha, bolsa, pedido y comprobante.
**Tecnología:** HTML, CSS y JavaScript sin build (compatible con tu Cloudflare), Three.js, GSAP, ScrollTrigger y matchMedia. No se usó Tailwind.
**Se conserva sin cambios:** administración, ERP, páginas legales y configuración. Las cuentas de cliente y "Mis pedidos" ahora están en la tienda nueva.
**Servicios externos:** Supabase (catálogo, pedidos, comprobantes), Yape/Plin con revisión manual, WhatsApp, CDN jsDelivr.

**Pruebas:** sintaxis JS, referencias locales y, en Chromium a los siete anchos pedidos con Supabase simulado: desbordamiento, color y talla, bolsa, registro, pedido y Mis pedidos.
**No probado:** Supabase real, creación de pedidos, subida de comprobante, 3D y CDN (sin red aquí), iPhone/Android físicos, Lighthouse, lectores de pantalla. Haz un pedido de prueba antes de publicar.

**Pendiente:** ofertas (la base consultada no tiene precio anterior; requiere una columna nueva y un campo en el panel).
**Recursos:** ver RECURSOS_PENDIENTES.md. **Despliegue:** ver PUBLICAR_EN_GITHUB.md.
