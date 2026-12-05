# Kenji | Especificación funcional del recomendador V1.1

**Producto:** Jirka Nikkei · **Fecha:** 4 de diciembre de 2026  
**Estado:** reglas iniciales de implementación propuestas a partir de la carta y las validaciones del responsable; probar en el piloto. Complementa `PRD.md` y `menu.json`.

## 1. Principio y límites

Kenji es un anfitrión gastronómico, no un chatbot general, vendedor insistente ni sistema de pedidos. Su objetivo es ayudar a descubrir platos reales con pocas decisiones. Utilizar reglas deterministas en el servidor, sin IA generativa, búsquedas externas ni recetas confidenciales. No necesita cuenta de cliente. La interacción será visual, breve, guiada por opciones táctiles y sin audio automático.

- No sugerir platos que no figuren en el catálogo vigente ni que estén agotados, ocultos o con disponibilidad desconocida. No inventar características, niveles de picante, ingredientes, novedad, popularidad o tiempo de preparación.
- No implementar preguntas, filtros o módulo de alérgenos. Si alguien necesita confirmar alergias, restricciones estrictas o insumos no documentados, indicar: «Nuestro personal puede confirmar los ingredientes y la preparación antes de que pidas». No prometer ausencia de trazas o cocción completa por estar flameado. La etiqueta vegana/vegetariana se refiere exclusivamente a la preparación base; salsas y condiciones de cocina deben confirmarse con el personal.
- Descripciones y razones de recomendación: máximo dos frases breves, ingredientes principales o perfil de sabor confirmado. No divulgar composiciones específicas de salsas, métodos reservados ni proporciones. No revelar datos internos ni notas de revisión.

## 2. Experiencia y estados

Saludo por sesión: «¡Hola! Soy Kenji. ¿Qué te provoca hoy?». El saludo es discreto, no modal obligatorio. Al tocar la mascota abajo a la derecha, abrir panel ascendente expandible; pausar galería y video. El usuario puede cerrar, volver atrás, cambiar respuesta o reiniciar sin perder posición en galería. Mantener modo y respuestas en `sessionStorage`; no almacenar un perfil en servidor. Cerrar pestaña normalmente termina sesión, salvo restauración del navegador. Se puede limpiar estado desde «Empezar de nuevo».

Estados: `idle → greeting → choose_mode → question → results`; `empty` cuando no hay resultados; `error` recuperable. Kenji usa animaciones ligeras en reposo, saludo, pensando y recomendando; no introducir espera ficticia ni bloquear la pantalla. Siempre mostrar cierre, progreso real (p. ej. 1 de 2), y opción «Volver» cuando corresponda. Las preguntas opcionales se pueden omitir («Me da igual»). El resultado contiene 1–3 tarjetas, nombre, foto o portada estática disponible, precio, motivo y «Ver plato». Corazón para favoritos con el mismo estado global. Sin total ni pedido digital. Opciones finales: «Ver otras opciones» (página siguiente sin repetir hasta agotar), «Cambiar mis preferencias» o «Explorar la carta».

## 3. Contrato de datos

`menu.json` es semilla de 12 categorías y 74 platos; base de datos vigente manda. Para evitar fugas, el servidor aplica reglas y devuelve un DTO público. No enviar `attributes` completos ni `internal_note` a navegador. Usar IDs estables, nunca nombres como claves; Nigiris y Sashimi pueden compartir denominaciones y se distinguen por ID/categoría.

Atributos utilizados: `proteins`, `flavors`, `spice_level`, `textures`, `temperature`, `methods`, `raw_or_seared_protein`, `diet`, `serving`, `pieces`, `shareable`, `course`, `style`, `discovery_tags`, `inferred_flavors`, `inferred_textures`. Metadatos: `availability`, `is_published`, `is_featured`, `is_new`. Todos los nulos y listas vacías representan dato desconocido/no documentado, no un negativo confirmado. `spice_level`: `ninguno`, `suave`, `medio`, `intenso` o null. `has_wasabi=true` significa contiene picante, pero no define intensidad. `diet`: `vegano_base`, `vegetariano_base`, `no_vegetariano` o null. Los perfiles inferidos/editoriales solo dan puntos secundarios; jamás satisfacen restricciones explícitas ni se presentan como hechos confirmados. `shareable=true` es confirmación; número de piezas solo permite sugerir una degustación sin afirmar que alcanza para N personas. `raw_or_seared_protein` describe la proteína conocida, no toda la receta. No ofrecer filtro «sin crudos» mientras no se tenga confirmación de plato completo. Si se solicita evitar crudos, sugerir consultar al personal y no prometer cocción completa.

Definiciones de preferencias normalizadas:
- Proteína pescado: `salmon`, `atun`, `corvina`, `trucha`, `pejerrey`, `pescado_no_especificado`. Mariscos: `langostino`, `pulpo`, `cangrejo`, `calamar`, `conchas`. Pollo: `pollo`; res: `res`; cerdo: `cerdo`; no agrupar una especie desconocida con otra. Una salsa con pescado puede tener ese atributo, pero no debe promoverse como proteína protagonista: excluir `anguila` de chips de proteína, no usar `huevo` como sustituto de plato vegetariano. Si el cliente prefiere un grupo, basta que coincida un componente principal; no implica exclusividad.
- Perfil: `dulce` (predominante; `dulce_sutil` solo afinidad parcial), `salado`, `agridulce`, `acido`/`citrico`, `ahumado`, `umami`, `ligero`/`refrescante`. «Crocante» y «consistente» consultan `textures`. «Picante» usa niveles confirmados. `ninguno` es distinto de null; «sin picante» requiere nivel `ninguno` y `has_wasabi != true`. Esto describe sabor, no tolerancia médica. Acompañamientos opcionales no alteran etiqueta del plato base, pero indicar que pueden elegirse aparte cuando corresponda.
- `course`: `salado` (plato no dulce, incluidos makis y fondos), `entrada`, `postre`. Si el usuario elige «salado», incluir `salado` y `entrada`. `style` y `discovery_tags` son etiquetas editoriales de exploración; no certificar autenticidad, fecha de lanzamiento o valor nutricional.

## 4. Modalidades y preguntas

Las preguntas específicas son el diseño inicial del recomendador; Codex debe implementarlas sin ampliar el alcance. Toda modalidad incluye opciones que permitan continuar sin responder. No mostrar chips sin candidatos si se conocen previamente (excepto «Me da igual»); si queda una sola opción relevante, no obligar al cliente a seleccionarla. En móvil, 1 pregunta por paso.

### M1 · Recomiéndame algo

Para indecisos. Dos preguntas máximo.

1. «¿Qué te provoca hoy?» — Fresco o ligero (`light`), Crocante (`crunch`), Un sabor intenso o consistente (`bold`), Dulce (`sweet`), Sorpréndeme (`any`). Opciones de perfil son preferencias de ranking, no requisitos estrictos.
2. «¿Qué ingrediente prefieres?» — Pescado, Mariscos, Pollo, Res o cerdo, Opciones vegetales, Me da igual. Si se eligió Dulce, preguntar en vez de proteína: «¿Buscas un postre o un plato salado con toque dulce?» — Postre / Salado / Me da igual. Postre y salado son filtros explícitos. «Opciones vegetales» significa preparación base vegetariana o vegana confirmada.

Ranking: afinidad con respuesta 1, luego proteína elegida (filtro de ingrediente principal cuando no se omite), destacados aprobados solo en desempate. Fresco/ligero no implica bajo en calorías; intenso/consistente no equivale a picante. Para `any`, priorizar diversidad de categorías. Si no se indicó postre o salado, evitar mezclar postres con salados en resultados de perfiles no dulces; postres quedan accesibles por la opción Dulce.

### M2 · Quiero probar algo nuevo

Para explorar la propuesta particular de Jirka. Dos preguntas máximo. «Nuevo» significa descubrir algo diferente, no un lanzamiento reciente. La marca «Nuevo» de la galería es independiente y requiere confirmación administrativa.

1. «¿Qué te gustaría descubrir?» — Creaciones de Jirka (`autor`), Sabores con identidad regional (`regional`), Fusión peruano-japonesa (`fusion`), Estilo japonés (`japones`), Sorpréndeme (`any`).
2. «¿Qué tipo de experiencia prefieres?» — Algo salado / Un postre / Me da igual. Las opciones se adaptan a candidatos; por ejemplo, si elige autor no mostrar postre cuando no exista.

Priorizar `category_id=autor` en primera opción, `discovery_tags=regional` en segunda, `discovery_tags=fusion` o `style=fusion` en tercera, y `style=japones` en cuarta. En «Sorpréndeme»: un plato de autor, uno regional o fusión, y uno japonés si están disponibles; no repetir plato ni categoría cuando exista variedad suficiente. Usar motivo real del plato, p. ej. cushuro, quinua, trucha, udon o salmón flameado. No revelar recetas ni asegurar que algo es inusual para todas las personas.

### M3 · Según mis gustos

Flujo con hasta tres preguntas; no obligar a completar todas. Aquí preferencias son más precisas.

1. «¿Qué ingrediente te gusta más?» — Pescado, Mariscos, Pollo, Res o cerdo, Opciones vegetarianas, Opciones veganas, Me da igual. Si se elige vegetariana/vegana, usar solo `diet` confirmado; para vegana exclusivamente `vegano_base`; para vegetariana ambos valores.
2. «¿Qué sabor o textura disfrutas?» — Salado, Dulce, Agridulce, Ácido o cítrico, Ahumado, Umami, Crocante, Ligero o refrescante, Me da igual. Afinidad, no restricción dura salvo que el usuario de forma explícita pida solo ese perfil mediante la selección de alternativas; en V1 se mantiene como ranking.
3. «¿Cómo prefieres el picante?» — Sin picante, Suave, Medio, Intenso, Me da igual. «Sin picante» filtro duro de nivel confirmado; suave/medio/intenso son preferencias con coincidencia exacta primero. No sustituir por un nivel más fuerte ni indicar coincidencia si dato desconocido. Si no existe coincidencia confirmada, solicitar cambiar esa preferencia; no dar un plato sin nivel como coincidencia.

No recomendar Veggie Teriyaki como vegetal (salsa de ostión); Veggie Poke no es vegano (miel); Veggie Ramen no es vegano (huevo). Para Veggie Maki y tempura de verduras: solo preparación base, verificar salsas aparte. Mostrar aviso breve para preferencias vegetales: «Opciones según su preparación base. Confirma las salsas y cualquier restricción con nuestro personal». No divulgar recetas. Si elige preferencia vegetal, no ofrecer una salsa de anguila como complemento vegetal.

### M4 · Para compartir

Dos preguntas máximo; evitar extrapolar porciones.

1. «¿Con cuántas personas compartirás?» — 2 / 3 o más / Me da igual.
2. «¿Qué les gustaría compartir?» — Algo para picar / Una experiencia diferente / Un postre / Me da igual.

Candidatos: `shareable=true`, y makis (10 piezas) como candidatos editoriales únicamente para degustar; no afirmar porción colectiva confirmada de makis. Para 2, priorizar Piqueo de Fronteras (`serving=dos`) si compatible con el tipo de experiencia; para 3 o más, sugerir variedad de opciones, nunca garantizar suficiencia ni calcular pedido. «Picar»: Age Mono, Sashimi, Teba y makis de 10 piezas; Piqueo de Fronteras como entrada para compartir si compatible (clasificación editorial); «experiencia diferente»: autor compartible, makis de descubrimiento y otras opciones compartibles con etiqueta editorial; «postre»: solo postres compartibles. Si no hay coincidencias para el tipo elegido, ofrecer ajustar. Mostrar cantidad confirmada cuando exista; Sashimi 3.000 no está confirmado como compartible y no entra por defecto. Evitar recomendar platos individuales de fondos como colectivos por su precio.

### M5 · Algo rápido

Rapidez de decisión, no preparación ni servicio. Sin cuestionario largo.

1. «¿Qué buscas?» — Algo para empezar / Un plato de fondo / Makis o sushi / Un postre / Sorpréndeme.

Filtrar por agrupaciones editoriales: empezar = Age Mono, Sashimi, Nigiris; fondo = Oshokuji, Ramen, Yakimeshi, Pokebowls, Perú Ryōri; makis o sushi = Makis, Nigiris; postre = Postres. «Sorpréndeme» no filtra categoría y busca variedad. Priorizar destacados aprobados y diversidad, no llamar «más vendido» a ninguno. Una respuesta basta; mostrar hasta tres opciones de inmediato. No estimar tiempos de servicio; ante pregunta, «El tiempo de preparación te lo confirma nuestro personal».

## 5. Algoritmo reproducible

Implementar función pura `recommend(catalog, mode, answers, excludedIds = [])`, validada por esquema. Endpoint de servidor utiliza catálogo publicado actual, nunca acepta platos/precios enviados por cliente como autoridad. El usuario solo envía IDs de modo y opciones permitidas. No exponer consultas arbitrarias ni texto libre. Incluir razón basada en código y texto corto; limitar longitud.

1. **Elegibilidad universal:** `is_published === true && availability === true`. Eliminar `excludedIds` únicamente al solicitar más; al cambiar filtros reiniciar exclusiones. No recomendar platos con estado null. Descartar registros inválidos. Si hay opciones con disponibilidad recién cambiada, comprobar antes de devolver el resultado; en la vista individual mostrar estado actual.
2. **Filtros explícitos:** curso/categoría cuando la modalidad lo exige, proteína principal solicitada, dieta de base confirmada, ausencia de picante confirmada. Para M4 candidatos compartibles o makis de 10 piezas; para M2 intención editorial seleccionada. Para nivel suave/medio/intenso exigir una coincidencia confirmada en el primer conjunto; no sustituir silenciosamente. Para M1 perfiles no dulces, excluir postres cuando se omite curso. No degradar estos filtros automáticamente.
3. **Puntuación aditiva propuesta:** +40 coincidencia de perfil confirmado; +20 textura confirmada; +15 afinidad parcial (p. ej., dulce_sutil cuando se busca dulce o umami con consistente para bold, no equivalencia estricta); +8 perfil/texture inferidos (solo si no se puntuó el mismo atributo confirmado); +30 picante exacto solicitado; +25 etiqueta de descubrimiento correspondiente M2; +20 porción de dos confirmada en M4 para 2; +10 compartible confirmado en M4 (los makis no reciben este bono). Cada bloque se aplica a la preferencia activa como máximo una vez por plato; no sumar múltiples sinónimos. Sin puntos por precio, margen, ventas ni supuesta novedad. `light` compara ligero/refrescante, `crunch` crocante, `bold` consistente o umami/ahumado, `sweet` dulce o dulce_sutil. Si la respuesta 1 es any no aplicar puntos de perfil. Para M5 no hay puntuación sensorial.
4. **Orden estable:** puntuación descendente; destacado aprobado (`is_featured===true`) primero en empate, luego orden de categoría, luego ID ascendente. Para M2 «Sorpréndeme», tomar primero el mejor de cada grupo autor/regional-fusión/japonés, sin duplicados; si faltan grupos completar con otros elegibles. Para M1/M5 «Sorpréndeme», M4 «Me da igual» y demás situaciones con varias categorías válidas, diversificar en empate o cuando el siguiente plato tiene puntuación a no más de 10 puntos del mejor restante. No sacrificar restricciones por variedad. Mostrar hasta 3; si hay 1 o 2 no rellenar artificialmente. Sin azar que cambie resultados al recargar. «Ver otras opciones» excluye los IDs ya mostrados y aplica el mismo algoritmo; si se agotaron, comunicarlo y permitir reiniciar.
5. **Motivos:** priorizar hecho confirmado que coincide con preferencia: «Tiene un sabor agridulce y combina trucha con quinua»; si solo coincide etiqueta editorial, usar descripción pública: «Una creación de Jirka con tres pescados y camote». Si no coincide perfil opcional, no afirmar afinidad inexistente: «Otra opción con el ingrediente que elegiste». Si solo queda afinidad débil, mostrar como alternativa explícita. No inferir características ausentes. Mostrar imágenes solo si son reales o placeholder neutro.
6. **Vacío y errores:** si no hay coincidencias, «No encontré platos que coincidan con esas preferencias en este momento. ¿Quieres ajustar tu elección?». Ofrecer volver a cambiar la restricción o explorar la carta; no mostrar opciones que la incumplan como si coincidieran. Si no hay disponibilidad confirmada, explicar que las recomendaciones no están disponibles; la carta sigue accesible según publicación. Error técnico: reintentar o explorar; no bloquear favoritos.

### API propuesta

`POST /api/kenji/recommend` — solicitud `{mode, answers, excluded_ids}` con enums definidos en UI y validados en servidor; límites propuestos: 3 respuestas, hasta 74 exclusiones en catálogo inicial (ajustar si crece), sin texto libre. Respuesta `{status, results, has_more, message}` con `status` `ok|empty|unavailable`; para error técnico usar HTTP apropiado. Cada resultado `{dish_id, category_id, name, price_pen, description, cover_image, reason, detail_url}` y estado de favorito en cliente, nunca notas internas. No usar el nombre de ruta como requisito rígido si Codex elige una alternativa equivalente. Preferencias dietarias opcionales añaden aviso de base; no son módulo de alérgenos.

## 6. Casos de prueba obligatorios (fixtures)

Crear fixtures en entorno de test con `is_published=true` y `availability=true` explícitos; el JSON real inicia pendiente. Los ejemplos comprueban elegibilidad, no garantizan ranking exacto cuando hay otros candidatos compatibles. Añadir pruebas automatizadas para:

| Caso | Resultado esperado |
|---|---|
| M1: dulce + salado | Golden Maki y Poke Tropical son candidatos de perfil dulce; no postres. Costillar BBQ y Alitas BBQ también pueden ser candidatos. |
| M1: crocante + pollo | Chicken Maki / Chicken Katsu / Tori tempura son candidatos según etiquetas; nunca recomendar solo pescado. No afirmar textura confirmada si es inferida. |
| M2: autor + salado | Solo Ceviche Jirka, Piqueo de Fronteras y Sashimi 3.000, si disponibles. No afirmar que son recientes. |
| M2: regional | Poke Jirka, Poke Huascarán, Ceviche Jirka y otras etiquetas regionales pueden participar. |
| M3: vegano | Solo Veggie Maki y Tempura de verduras en la semilla actual, con aviso de preparación base; no Veggie Poke, Veggie Ramen ni Veggie Teriyaki. |
| M3: vegetariano | Veggie Maki, Veggie Ramen, Veggie Poke y Tempura de verduras pueden participar; excluir Veggie Teriyaki. |
| M3: sin picante | Ramen, Yakimeshi y Age Mono son candidatos de nivel confirmado, según demás filtros. No Nigiris, Red Maki ni platos de intensidad desconocida. |
| M3: pollo + intenso | Alitas Buffalo coincide; Alitas Picantes (medio) no se presenta como coincidencia intensa. |
| M3: pescado + agridulce | Poke Jirka es candidato confirmado; no afirmar que Golden Maki es agridulce (dulce confirmado). |
| M4: 2 + algo para picar | Piqueo de Fronteras puede priorizarse; indicar porción para dos, no asegurar porciones de otros platos. |
| M4: 3+ + postre | Solo postres compartibles; no afirmar que una porción alcanza a tres. |
| M5: fondo | Solo categorías agrupadas como fondo; sin promesas de minutos. |
| M5: postre | Solo postres. |
| Agotado, oculto o null | Excluir siempre, aun si tiene mejor puntuación o está destacado. |
| Filtro incompatible | Resultado vacío y opción de ajustar; no relajar dieta, proteína ni picante silenciosamente. |
| Datos desconocidos | No se tratan como sin picante, sin crudo, veganos o disponibles. |
| Más opciones | No repetir IDs ya mostrados; al agotarse, ofrecer reinicio. |
| Confidencialidad | Ningún DTO público ni log incluye fórmulas, notas internas o atributos privados completos. |
| Favoritos desde Kenji | Corazón sincronizado con galería/detalle; aviso temporal; sin pedido ni total. |
| Error/red lenta | Carta accesible, Kenji ofrece reintento; no bloquea la navegación. |

## 7. Gestión y evaluación

Las preguntas y etiquetas son configuraciones versionadas; el administrador modifica datos del plato, disponibilidad y destacados sin código. No construir un editor arbitrario de reglas en V1 salvo aprobación: ajustes de reglas mediante versión controlada y pruebas. Registrar modos, opciones codificadas, cantidad de resultados, aperturas y guardados de favoritos como eventos anónimos; no registrar texto libre, recetas ni datos personales. Medir tasa de uso, abandono por pregunta, apertura de recomendados y sesiones sin resultados, sin equipararlos a ventas. Validar con personal y clientes en el restaurante. Los pesos, etiquetas editoriales, orden de chips y microcopy son propuestas ajustables dentro del alcance; no inventar atributos para mejorar tasas.
