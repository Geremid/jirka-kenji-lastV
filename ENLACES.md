# Enlaces de la plataforma · Jirka Nikkei

Dominio actual (versión de prueba en Vercel): **https://kenjicarta.vercel.app**

> Al pasar a otro alojamiento o dominio propio, solo cambia la primera parte del enlace; las rutas (`/proformas`, `/admin`, etc.) se mantienen.

## Páginas públicas (para clientes)

| Página | Enlace | Para qué sirve |
|---|---|---|
| Carta digital | [kenjicarta.vercel.app](https://kenjicarta.vercel.app) | Carta con galería, buscador, favoritos y Kenji. Es la que va en el QR de las mesas. |
| Detalle de un plato | `kenjicarta.vercel.app/plato/<id>` | Ficha de cada plato. Ej.: [/plato/udon-saltado-nikkei](https://kenjicarta.vercel.app/plato/udon-saltado-nikkei) |
| Mis favoritos | [kenjicarta.vercel.app/favoritos](https://kenjicarta.vercel.app/favoritos) | Platos guardados con el ♡ durante la visita. No genera pedidos. |
| Proformas navideñas | [kenjicarta.vercel.app/proformas](https://kenjicarta.vercel.app/proformas) | Cena navideña 2026: elegir opción, generar comprobante y enviarlo por WhatsApp. Vigente hasta el 24 de diciembre. |

## Páginas privadas (solo personal)

| Página | Enlace | Para qué sirve |
|---|---|---|
| Acceso al panel | [kenjicarta.vercel.app/admin/login](https://kenjicarta.vercel.app/admin/login) | Inicio de sesión del personal. |
| Panel de la carta | [kenjicarta.vercel.app/admin](https://kenjicarta.vercel.app/admin) | Publicar platos, marcar agotados, cambiar precios y subir fotos o videos. |

## Servicios internos (API, los usa la propia web)

| Endpoint | Método | Para qué sirve |
|---|---|---|
| `/api/kenji/recommend` | POST | Recomendaciones de Kenji según el modo y las respuestas. |
| `/api/kenji/options` | POST | Opciones con platos disponibles para la siguiente pregunta de Kenji. |

## Herramientas de gestión

| Herramienta | Enlace | Para qué sirve |
|---|---|---|
| GitHub (código y versiones) | [github.com/Geremid/jirka-kenji-lastV](https://github.com/Geremid/jirka-kenji-lastV) | Historial de cambios y pull requests. |
| Vercel (publicación) | [vercel.com](https://vercel.com) | Despliegues y vistas previas de cada rama. |
| Supabase (base de datos) | [supabase.com/dashboard](https://supabase.com/dashboard) | Carta, cuentas del personal y fotos. |

## Próximos enlaces previstos

| Página | Estado |
|---|---|
| `/reservas` | Idea aprobada, pendiente de construir. |
