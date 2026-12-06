<p align="center">
  <img src="public/brand/logo-color.png" alt="Jirka Restaurant Nikkei" width="200">
</p>

<h1 align="center">Jirka Nikkei · Restaurante</h1>

<p align="center"><b>Carta digital interactiva con Kenji, tu guía gastronómico</b></p>

<p align="center">
  <a href="https://kenjicarta.vercel.app"><b>🌐 Ver la plataforma en vivo → kenjicarta.vercel.app</b></a>
</p>

<p align="center">
  <img src="public/brand/kenji.png" alt="Kenji, la mascota de Jirka" width="220">
</p>

---

Carta digital interactiva de **Jirka Restaurant Nikkei** (Huaraz, Perú), con **Kenji** como anfitrión gastronómico que recomienda platos reales de la carta. El cliente entra por QR desde su celular, sin registro ni descarga. No es una tienda ni un sistema de pedidos: el pedido se hace con el personal.

| | Enlace |
|---|---|
| 🍽️ Carta pública | [kenjicarta.vercel.app](https://kenjicarta.vercel.app) |
| 🔐 Panel del personal (requiere cuenta) | [kenjicarta.vercel.app/admin](https://kenjicarta.vercel.app/admin) |

> Versión de prueba. Antes del lanzamiento comercial se migrará a un alojamiento que permita uso comercial.

## Estado

| Fase | Estado |
|---|---|
| Conceptualización y especificación V1.1 | Cerrada |
| Prototipo móvil navegable (HTML) | Listo para revisión |
| 1 · Base tecnológica (Next.js + Supabase) | Fusionada |
| 2 · Web pública | Fusionada |
| 3 · Administración | En revisión (`feat/panel-admin`) |
| 4 · Kenji (motor en servidor + mascota animada) | Pendiente |
| 5 · Analítica | Pendiente |
| 6 · Validación, piloto y lanzamiento | Pendiente |

## Arranque

Requiere Node.js 20.11 o superior (CI usa 24).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Con `DEMO_CATALOG=1` (solo desarrollo y previews) la carta usa `menu.json` como demostración, con todo publicado y disponible y un aviso visible. Para usar la base real, completa `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.

| Comando | Qué hace |
|---|---|
| `npm run check` | Lint, typecheck, tests y build (lo mismo que CI) |
| `npm test` | Tests del recomendador y del catálogo (casos de `KENJI_LOGIC.md` §6) |
| `npm run import:menu` | Valida `menu.json` y simula la importación; `-- --apply` escribe en Supabase |
| `npm run build:prototipo` | Regenera el prototipo HTML |

### Supabase

1. Crea un proyecto y ejecuta `supabase/migrations/0001_catalogo_inicial.sql` (SQL Editor o Supabase CLI).
2. Completa `.env.local` y ejecuta `npm run import:menu -- --apply`. Los 74 platos entran **sin publicar** y con disponibilidad pendiente.
3. Publica y confirma disponibilidad desde el panel (Fase 3) o directamente en la tabla `dishes`.

La importación es idempotente: actualiza categorías, crea platos nuevos y nunca sobrescribe platos existentes.

## Estructura

```
src/app/                    Rutas: / · /plato/[id] · /favoritos · /admin · POST /api/kenji/recommend
src/lib/catalog/            Esquema (zod), DTO público, fuentes de datos (Supabase o demo)
src/lib/kenji/              Preguntas y motor de reglas de Kenji + tests
supabase/migrations/        Esquema con RLS: datos públicos separados de atributos y notas internas
scripts/import-menu.ts      Importación idempotente de la semilla
PRD.md               Alcance, experiencia, arquitectura y contrato de implementación
KENJI_LOGIC.md       Reglas del recomendador: modalidades, preguntas, puntuación y casos de prueba
menu.json            Semilla de 12 categorías y 74 platos (privada; no servir desde /public)
referencias/         Logo original, lámina conceptual de Kenji V1.0 y manual corporativo
prototipo/
  template.html      Fuente del prototipo móvil
  build.js           Genera carta-jirka.html con la proyección pública de menu.json
  carta-jirka.html   Prototipo generado (galería, detalle, favoritos y Kenji)
  assets/            Logo listo para web (color y líneas blancas)
```

## Prototipo

Requiere Node.js 18 o superior.

```bash
cd prototipo
node build.js
```

Abre `prototipo/carta-jirka.html` en el navegador, idealmente en vista móvil. El script solo copia campos públicos del catálogo y falla si detecta `internal_note` en la salida.

En el prototipo, la disponibilidad está simulada (todo disponible, salvo un plato marcado como agotado para mostrar el estado), las fotos son marcadores neutros y el recomendador se ejecuta en el navegador. En la plataforma real Kenji corre en el servidor (PRD §08, SEC-05).

## Stack aprobado

Next.js + TypeScript, Tailwind CSS y Motion; Supabase (PostgreSQL, Auth, Storage y RLS); despliegue propuesto en Vercel con plan comercial. Detalle en `PRD.md` §06.

## Convenciones

- Rama principal `main`; trabajo en ramas de funcionalidad (`feat/…`, `fix/…`) con revisión antes de fusionar.
- Antes de cada merge: lint, typecheck, tests y build en verde.
- Nunca subir secretos: solo `.env.example` sin valores reales.
- No incluir recetas, fórmulas de salsas ni la conversación de diseño (PRD SEC-04).
- No inventar platos, atributos, disponibilidad ni fotos.

## Pendientes de negocio

Vigencia de precios y disponibilidad, fotos y videos reales, animación final de Kenji, licencia web de Bahnschrift, presupuesto de alojamiento y dominio. Ver `PRD.md` §07.

## Panel de administración

1. Ejecuta `supabase/migrations/0002_permisos_api.sql` en el SQL Editor (permisos de la API).
2. Agrega `SUPABASE_ANON_KEY` (Publishable key) a `.env.local`.
3. Crea el usuario en Supabase → Authentication → Add user (con «Auto Confirm User»).
4. Dale rol: `npm run admin:add -- correo@ejemplo.com owner` (`owner`, `editor` o `viewer`).
5. Entra en `/admin`: publica, marca agotados y cambia precios. Cada cambio queda en `audit_log`.

### Fotos y videos

1. Una sola vez: `npm run storage:setup` crea el álbum público `media` (máx. 10 MB; JPG, PNG, WebP o MP4).
2. En `/admin`, botón **📷 Fotos** de cada plato: subir, elegir portada (★) o quitar.
3. Los archivos van directo a Supabase con una URL firmada; el servidor valida tipo y tamaño reales antes de registrarlos.
