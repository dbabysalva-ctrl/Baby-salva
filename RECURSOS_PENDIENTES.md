# Recursos pendientes
Los pesos son máximos. Las fotos de producto se suben desde `admin.html` y deben ser **fotos reales**, no generadas.

| Archivo | Ruta | Descripción | Medidas | Formato | Peso | Uso | Prioridad | Obligatorio |
|---|---|---|---|---|---|---|---|---|
| Fotos por producto (frente, espalda, detalle) | Supabase, desde admin | Prenda real sobre fondo crema | 1200×1500 | WebP | 200 KB | Catálogo y ficha | Alta | Sí |
| hero-lila-bebe-m.webp | assets/hero/ | Confirmar que hay permiso de uso de la foto actual | 900×1100 | WebP | 120 KB | Respaldo sin 3D | Media | Sí |
| hero-verde-bebe.webp | assets/hero/ | Foto editorial con prenda de la tienda | 900×1100 | WebP | 120 KB | Sección de marca | Media | No |
| og.jpg | assets/ | Imagen para compartir (luego actualizar `og:image`) | 1200×630 | JPG | 200 KB | Redes | Media | No |
| enterizo.glb | assets/3d/ | Enterizo de algodón lila, malla limpia, menos de 20 mil triángulos, texturas 1024 px, compresión Draco | — | GLB | 1,5 MB | Sustituir la figura 3D (requiere añadir un cargador) | Baja | No |

Prompt opcional para la imagen de compartir (solo ambiente, sin representar productos reales): "Fondo editorial de tela de algodón lavanda y crema con luz suave de ventana, sin ropa, sin personas, sin texto, formato 1200×630".

Logo, favicon e iconos ya existen en `assets/`.
