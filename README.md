# Jirka Nikkei · Kenji

Carta digital interactiva de **Jirka Restaurant Nikkei** (Huaraz, Perú), con **Kenji** como anfitrión gastronómico que recomienda platos reales de la carta. El cliente entra por QR desde su celular, sin registro ni descarga. No es una tienda ni un sistema de pedidos: el pedido se hace con el personal.

> Repositorio privado. Contiene la semilla de la carta con notas internas y recursos de marca. No hacerlo público.

## Estado

| Fase | Estado |
|---|---|
| Conceptualización y especificación V1.1 | Cerrada |
| Prototipo móvil navegable (HTML) | Listo para revisión |
| 1 · Base tecnológica (Next.js + Supabase) | Pendiente |
| 2 · Web pública | Pendiente |
| 3 · Administración | Pendiente |
| 4 · Kenji (motor en servidor + mascota animada) | Pendiente |
| 5 · Analítica | Pendiente |
| 6 · Validación, piloto y lanzamiento | Pendiente |

## Estructura

```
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
