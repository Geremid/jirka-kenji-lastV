# PRD | Jirka Nikkei · Kenji

**Versión:** 1.1 · 4 de diciembre de 2026  
**Estado:** Conceptualización aprobada, carta revisada y especificación de recomendación V1 propuesta para implementación. Atributos no confirmados y activos reales pendientes; no es software implementado.  
**Producto:** Carta digital interactiva de Jirka Nikkei, Huaraz, Perú.

## 01 · Visión, alcance e identidad

**Propósito.** Transformar la consulta de la carta en una experiencia de descubrimiento gastronómico que permita conocer platos nikkei, comprender sus características y elegir con confianza. No es una tienda ni un sistema de pedidos.

**Usuarios.** Clientes del restaurante (principalmente desde su celular, mediante QR) y personal autorizado que administra la carta, contenido y analítica desde una interfaz independiente.

**Pilares.** Galería editorial e inmersiva; multimedia inteligente; Kenji como anfitrión gastronómico; analítica para decisiones del negocio.

### Alcance V1
- Web pública sin registro ni descarga de aplicación; acceso directo a la galería por QR.
- Galería multimedia, categorías, buscador, vista individual de platos y favoritos temporales.
- Kenji animado con onboarding híbrido y cinco modalidades de recomendación. Preguntas y reglas especificadas en `KENJI_LOGIC.md`; catálogo inicial en `menu.json`.
- Panel privado de administración y dashboard de analítica.
- Fuera de alcance: pedidos digitales, carrito de compras, pagos, cuentas de clientes, integración con POS, módulo de alérgenos y bebidas (carta no entregada). Las consultas sobre alergias y restricciones estrictas se atienden presencialmente con el personal; no ofrecer garantías digitales. No se requiere IA generativa para el recomendador inicial.

### Identidad visual
- Dirección aprobada: contraste editorial, combinando zonas claras y oscuras; composición asimétrica e inmersiva. La comida tiene prioridad sobre la interfaz.
- Paleta del manual: rojo #C11F31, negro #000000, terracota #964C33 y azul #8FADBF. Blanco cálido #FAF7F0 como complemento de interfaz aprobado. Rojo como acento; negro/blanco cálido como bases; terracota y azul secundarios.
- Tipografía única: Bahnschrift. Títulos Bold, platos Semibold, descripciones Light, precios Medium y Kenji Regular. Verificar licencia de distribución web y legibilidad antes de publicar; cualquier sustitución requiere aprobación.
- Logotipo original de Jirka, respetando versiones, márgenes de protección y tamaños mínimos del manual (pág. 6–9). No reemplazarlo por el logo referencial de la lámina de Kenji.

**Fuentes del producto:** acuerdos de los bloques 1–34 de la conversación; MANUAL CORPORATIVO JIRKA.pdf (págs. 5–10); prototipo gráfico de Kenji V1.0 aprobado. Los ejemplos de platos y precios de los bocetos no son datos reales.

## 02 · Web pública: navegación y galería

### Recorrido principal
QR de mesa → galería principal → exploración libre o consulta a Kenji → detalle de un plato → favoritos opcionales → pedido presencial con el personal. No hay pantallas obligatorias ni registro.

### Requisitos de navegación
- **PUB-01.** Diseño mobile-first, adaptable a pantallas mayores. Cabecera compacta con logotipo, buscador y acceso permanente a favoritos. Kenji es el único elemento flotante permanente, abajo a la derecha.
- **PUB-02.** Barra horizontal fija de categorías, desplazable táctilmente. Filtrado inmediato sin recarga completa. Búsqueda por nombre o ingrediente. Categorías de la carta entregada: 12, en `menu.json`. Mostrar nombres japoneses y aclaraciones en español cuando correspondan.
- **PUB-03.** Galería editorial asimétrica con tarjetas de diversos tamaños, destacados de mayor formato y espacios visuales amplios. Ningún plato debe quedar inaccesible por su tamaño.
- **PUB-04.** Cada tarjeta presenta portada multimedia, nombre, precio, corazón para favoritos y distintivo discreto cuando corresponda (nuevo, recomendado, no disponible). No saturar con descripciones e ingredientes en la galería.

### Movimiento y reproducción inteligente
- **PUB-05.** Scroll automático contemplativo solo en la galería principal, tras 5 segundos sin interacción; lento, suave y constante. Detener de inmediato ante contacto, navegación manual o apertura de Kenji. Reactivar tras 5 segundos de inactividad si la galería sigue siendo apta. Nunca en detalle, favoritos o panel de Kenji; opción de desactivación y respeto a movimiento reducido.
- **PUB-06.** Portada en video de hasta 5 segundos. Solo puede reproducirse un video a la vez, silencioso, en bucle suave, cuando la tarjeta se encuentre en la mitad superior visible de la pantalla. Si coinciden varias, priorizar la de mayor visibilidad. Las demás muestran su imagen estática.
- **PUB-07.** Detener el video al salir de la zona activa, abrir Kenji, abandonar la galería o cuando la pestaña no esté visible. Usar imagen de portada si la reproducción no está disponible. Precargar como máximo el siguiente video candidato; carga progresiva del resto.

**Aceptación:** al deslizar una galería con varias tarjetas visibles no se reproducen dos videos simultáneamente; el toque tiene prioridad sobre el desplazamiento automático; al cerrar Kenji o volver del detalle se mantiene la posición previa.

## 03 · Detalle del plato y favoritos

### Experiencia individual
- **PUB-08.** Al seleccionar una tarjeta, abrir una vista inmersiva con transición suave, nombre, precio, breve descripción, ingredientes principales, perfil de sabor y consejo de Kenji cuando esté disponible y validado.
- **PUB-09.** Galería de fotografías con deslizamiento horizontal, indicadores y opción de ampliar a pantalla completa. El acuerdo más reciente sustituye los videos de detalle por fotografías para evitar saturación. No hay scroll vertical automático. Volver conserva filtros y posición previa.
- **PUB-10.** Mostrar información de disponibilidad. Los platos agotados tienen un distintivo visible; no deben aparecer como opciones disponibles en recomendaciones. Si faltan datos culinarios, no inventarlos.

### Mis favoritos (no es un carrito)
- **FAV-01.** Corazón accesible en la tarjeta y detalle. Pulsarlo alterna guardado/retirada; el estado se sincroniza entre galería, detalle y favoritos.
- **FAV-02.** Al guardar, mostrar aviso temporal al pie: «Añadido a favoritos», con acción «Ver favoritos». Duración inicial aproximada: 3 segundos. No bloquear navegación ni superponerse a Kenji.
- **FAV-03.** Acceso permanente en cabecera; CTA «Ver favoritos» visible cuando corresponda. Vista resumen ordenada con fotografía, nombre, descripción de una línea y opción de quitar. No mostrar precios en este resumen, cantidades, total, botón de compra ni de envío de pedido. Los precios individuales permanecen visibles en galería y detalle.
- **FAV-04.** Texto de contexto: «Guarda los platos que te interesan. Realiza tu pedido con nuestro personal». Aclaración: «Esta sección no genera pedidos».
- **FAV-05.** Favoritos, preferencias e historial de Kenji se mantienen temporalmente con sessionStorage, incluso al recargar o cambiar de aplicación. Normalmente se eliminan al cerrar la pestaña; la restauración del navegador puede conservarlos. No vincularlos a una cuenta ni persistirlos como perfil en el backend.

### Accesibilidad y estados especiales
- **UX-01.** Conexión lenta o error de video: usar fotografía; contenido textual siempre consultable. Cargas con esqueletos visuales y errores recuperables. Búsqueda sin resultados: ofrecer alternativas; favoritos vacíos: invitar a explorar.
- **UX-02.** Microinteracciones de 200–350 ms como referencia: cambio de categoría, apertura de detalle, confirmación de favoritos y panel ascendente de Kenji. Sin animaciones innecesarias durante lectura. Respetar preferencias de movimiento reducido y ofrecer controles accesibles.

**Aceptación:** guardar, quitar y volver a la galería conserva el contexto; favoritos no se interpreta como un pedido y el cliente puede consultar precios individualmente.

## 04 · Kenji: anfitrión gastronómico

**Identidad aprobada.** Kenji V1.0: pez flotante inspirado en el isotipo de Jirka, 3D minimalista, acabado mate, rojo predominante, blanco cálido y ojos negros. Personalidad elegante, tranquila, conocedora, curiosa, cercana y carismática; tono breve, natural y no infantil. El diseño podrá evolucionar. La lámina es conceptual, no un archivo de animación ni un nuevo logotipo.

- **KEN-01.** Onboarding híbrido: un saludo sutil por sesión, sin bloquear la galería: «¡Hola! Soy Kenji. ¿Qué te provoca hoy?». El cliente puede ignorarlo y explorar libremente.
- **KEN-02.** Mascota flotante abajo a la derecha, al alcance del pulgar. Al tocarla, panel ascendente desde abajo, expandible y cerrable al deslizar hacia abajo o pulsar cerrar. Suspender scroll y videos; al cerrar, recuperar contexto. En detalle, consejo integrado del plato.
- **KEN-03.** Cinco modalidades: «Recomiéndame algo», «Quiero probar algo nuevo», «Según mis gustos», «Para compartir» y «Algo rápido». Cada una tendrá un flujo independiente, guiado por botones rápidos y respuestas breves. Evitar un chat genérico o audio automático.
- **KEN-04.** Estados visuales: reposo (flotación y aletas), saludo (inclinación y sonrisa), pensando (mirada curiosa), recomendando (entusiasmo sutil). Crear recursos animados ligeros fieles al prototipo; evitar movimiento excesivo.
- **KEN-05.** Motor inicial por atributos y reglas, sin API de IA generativa. Recomendar platos reales disponibles y justificar su afinidad con la preferencia; incluir imagen, nombre, precio y acceso al detalle. Máximo tres resultados; una a tres preguntas según modalidad, con opción de omitir y reiniciar. Reglas, preguntas, puntuación, exclusiones y pruebas en `KENJI_LOGIC.md`. Son decisiones de implementación propuestas dentro del alcance acordado, a validar en el piloto.

**Base gastronómica V1.** `menu.json` contiene los 74 platos y 12 categorías de las siete imágenes de la carta, enriquecidos con las respuestas del responsable de Jirka. Las descripciones son breves y editoriales; atributos desconocidos permanecen nulos o vacíos. Las etiquetas inferidas se distinguen de datos confirmados. No inventar platos, recetas, popularidad, novedad, tiempos de cocina ni disponibilidad. No implementar módulo de alérgenos; ante consultas de alergias, indicar que el personal debe confirmarlas antes de pedir. No interpretar la clasificación de la preparación base como garantía dietaria.

## 05 · Multimedia, administración y analítica

### Estándar de producción audiovisual
- Portadas: videos de hasta 5 s, estilo cinematográfico y sensorial, fondos oscuros, luz lateral, detalles y movimientos suaves. MP4/H.264, 720p, 30 FPS como referencia; peso ideal 500 KB–1.5 MB y objetivo máximo 2 MB (ajustar compresión tras pruebas).
- Detalle: fotografías editoriales naturales y sensoriales, tonos cálidos, luz suave, presentación real, texturas y preparación cuando haya imágenes disponibles. Cantidad variable por plato; no exigir video a todos. Optimizar tamaños y formatos de imágenes; conservar portada estática.
- Cargar contenido bajo demanda, evitar reproducción simultánea y mantener la interfaz funcional con red lenta. Validar y optimizar multimedia al subirla.

### Panel administrativo privado
- **ADM-01.** Interfaz independiente de la web pública, desktop-first y adaptable; autenticación obligatoria. Módulos: dashboard, carta, multimedia, categorías/galería, Kenji, analítica y configuración.
- **ADM-02.** Crear, editar, ocultar, retirar y marcar agotados los platos; gestionar nombre, precio, descripción, ingredientes, perfil, categoría y disponibilidad. Mantener datos de Kenji en una fuente común con la carta.
- **ADM-03.** Subir, ordenar y retirar fotos/videos, configurar portadas, destacados y orden de categorías; previsualizar cambios antes de publicar. Actualizar la plataforma pública y las recomendaciones al publicar.
- **ADM-04.** Administrar accesos y permisos por rol; registrar modificaciones. Operación sin necesidad de programar.

### Analítica anónima
- **ANA-01.** Dashboard con visitas/sesiones, tiempo de navegación, uso de Kenji, modalidades, recomendaciones abiertas, categorías, platos y búsquedas más explorados, preferencias agregadas y uso multimedia. Registrar guardados de favoritos sin construir perfiles personales.
- **ANA-02.** Definir eventos y métricas de manera consistente. Diferenciar impresiones producidas por scroll automático de acciones voluntarias; no confundir interés, favoritos o recomendaciones con ventas reales. Los indicadores y objetivos numéricos se fijarán con datos del piloto.

**Aceptación:** el personal puede publicar una actualización sin código y verla reflejada en la web; no se muestran recomendaciones de platos retirados; la analítica distingue navegación de intención explícita.

## 06 · Arquitectura, privacidad y calidad

### Stack aprobado
- Next.js + TypeScript para las interfaces pública y administrativa; Tailwind CSS y Motion para UI y transiciones.
- Next.js para lógica de servidor/API compartida; Supabase con PostgreSQL, Auth para administradores y Storage para recursos multimedia.
- GitHub: repositorio privado propuesto `jirka-kenji`; Codex para implementación y pruebas; Vercel como alojamiento propuesto, sujeto a costo comercial y transferencia.
- Dos interfaces independientes, conectadas al mismo backend y base de datos. Propuesta de implementación: un repositorio con rutas públicas y administrativas separadas; decidir estructura exacta al iniciar desarrollo.

### Seguridad y privacidad
- **SEC-01.** HTTPS, secretos solo en servidor, credenciales protegidas, permisos mínimos y políticas de acceso a datos (RLS en Supabase). Lectura pública únicamente de información publicada; escritura y administración solo para usuarios autorizados.
- **SEC-02.** Validar archivos, tipo y tamaño; impedir publicación de contenido no autorizado; separar borradores de contenido público. Registro de cambios administrativos y respaldo periódico; frecuencia pendiente de presupuesto.
- **SEC-03.** Sin cuentas de clientes. Estado temporal en navegador; analítica agregada sin identificación de clientes. Evitar guardar búsquedas o textos con datos personales, limitar retención y documentar tratamiento de datos. La configuración final deberá revisarse antes del lanzamiento.

### Criterios transversales
- Probar en dispositivos Android/iOS y conexiones reales del restaurante; interfaz táctil, legibilidad, contraste y navegación accesible. No bloquear el acceso a la carta si falla Kenji o el video.
- Validar carga progresiva, estabilidad visual, pausas de reproducción, recuperación de filtros/posición, permisos del panel y disponibilidad actualizada.
- Metas cuantitativas de rendimiento, retención y costos aún no fijadas; medir en piloto y aprobar umbrales antes de publicar. Mantener los parámetros de 5 s y 200–350 ms como valores iniciales ajustables.

### Modelo de datos conceptual (propuesta técnica)
Categorías, platos, ingredientes/atributos, recursos multimedia, destacados, reglas del recomendador, eventos de analítica y usuarios/roles administrativos. Definir relaciones y migraciones con la carta real; no inventar datos de producción.

## 07 · Roadmap y criterios de cierre

### Fases de desarrollo
1. **Base tecnológica.** Crear repo privado, estructura del proyecto, entornos, migraciones y permisos iniciales. Incorporar PRD y recursos de marca; definir convenciones de código y pruebas.
2. **Web pública.** Construir galería, filtros, búsqueda, reproducción inteligente, detalle, favoritos y estados accesibles. Usar el catálogo real como semilla privada, con disponibilidad pendiente, y datos de prueba claramente marcados para previsualizar antes de publicar.
3. **Administración.** Gestión de carta, categorías, multimedia, destacados y publicación con permisos. Conectar con web pública.
4. **Kenji.** Preparar mascota animada y onboarding; implementar flujos y motor de reglas según `KENJI_LOGIC.md`, usando los atributos de `menu.json` y comprobando los casos de prueba.
5. **Analítica.** Instrumentar eventos, dashboard y comprobaciones de privacidad; verificar coherencia de indicadores.
6. **Validación y lanzamiento.** Pruebas de uso, seguridad, rendimiento, fidelidad al branding y disponibilidad; piloto en restaurante; despliegue comercial, dominio y QR definitivo.

### Pendientes y dependencias
- Confirmar vigencia de precios, disponibilidad y los datos gastronómicos pendientes que realmente se quieran usar como filtros. La carta de 74 platos ya está transcrita; bebidas no incluidas. La disponibilidad comienza sin confirmar y requiere publicación por el administrador.
- Bloque 9: especificación de las cinco modalidades y casos de prueba entregados en `KENJI_LOGIC.md`; validar comportamiento en el piloto. No se requiere completar todos los atributos desconocidos para construir la plataforma.
- Fotos y videos reales; versiones animadas de Kenji V1.0; logotipos originales listos para web; licencia tipográfica.
- Presupuesto de alojamiento y almacenamiento, transferencia multimedia, dominio, respaldos y retención de analítica. Vercel Hobby es solo para uso personal no comercial; elegir plan comercial o alternativa antes de publicar.
- Ajustar velocidad del scroll, prioridades de reproducción, criterios de rendimiento y textos definitivos mediante pruebas. Definir roles y esquema de base de datos detallados.

### Gobierno del producto
El PRD recoge los acuerdos vigentes; las decisiones posteriores sobre favoritos y multimedia prevalecen sobre bocetos previos. Los criterios técnicos añadidos son propuestas de implementación, sujetos a validación. No ampliar el alcance sin aprobación. Cada funcionalidad debe tener pruebas de aceptación y revisión antes de fusionarse a la rama principal.

**Definición de lanzamiento:** carta real validada, recursos de marca aprobados, funcionamiento en móviles y red real, privacidad y permisos verificados, recomendador consistente, panel operativo y despliegue comercial listo. La conceptualización está cerrada y la especificación V1.1 lista para construir; el producto no está aún implementado.


## 08 · Contrato de implementación para Codex (V1.1)

### Archivos y prioridad
- `PRD.md`: alcance, experiencia y arquitectura. `KENJI_LOGIC.md`: reglas detalladas del recomendador. `menu.json`: semilla de datos, no API pública. Si hay conflicto, respetar decisiones más recientes de V1.1; registrar y consultar discrepancias antes de cambiar alcance. No usar fotografías de la carta como activos individuales sin verificar su correspondencia.
- Implementar en un repositorio privado, con un único proyecto Next.js inicialmente: rutas públicas `/`, `/plato/[id]`, `/favoritos`; rutas protegidas `/admin` y submódulos. Rutas propuestas, no URLs obligatorias. Supabase para persistencia, autorización y almacenamiento. No crear infraestructura ni efectuar gastos sin autorización.
- Importación idempotente del JSON por identificador estable, con validación de esquema y revisión previa; transacción para categorías/platos, sin duplicados. No sobrescribir cambios manuales del administrador en cada despliegue; conservar versión del catálogo y migraciones. Precio en PEN, validar mayor que cero. Los 74 registros se crean no publicados y con disponibilidad nula hasta revisión. No usar fixtures en producción.

### Confidencialidad y publicación
- **SEC-04.** La composición específica de salsas, procesos reservados, proporciones y recetas del chef no se incorporan al producto. El catálogo utiliza nombres de salsas, ingredientes relevantes y etiquetas gastronómicas suficientes. No almacenar las fórmulas completas en GitHub, prompts, logs, analítica ni archivos públicos; tampoco copiar la conversación íntegra al repositorio.
- **SEC-05.** Separar datos públicos de atributos y notas internos. La API pública solo devuelve identificador, categoría, nombre, precio, descripción, ingredientes principales aprobados, porción pública, perfil de sabor validado, estado de disponibilidad, distintivos autorizados y medios publicados. No servir `menu.json` desde `/public` ni importar el catálogo privado en componentes de cliente; ejecutar recomendador en servidor y devolver resultados proyectados, no reglas internas ni notas. Usar vistas o tablas separadas y RLS; una política por fila por sí sola no protege columnas privadas.
- **SEC-06.** No módulo ni filtros de alérgenos. No etiquetar platos como libres de un alérgeno, sin trazas o seguros para alergias. Si el cliente pregunta por alergias, ingredientes no confirmados o restricciones estrictas, remitir al mesero/cocina antes de ordenar. Para opciones vegetarianas/veganas, distinguir preparación base y salsas; no prometer seguridad. La salsa de anguila contiene pescado; no incluirla como opción vegetal. La información de ingredientes públicamente visible no sustituye la confirmación presencial.

### Datos y publicación administrativa
- Categoría: ID, nombre, etiqueta de navegación, orden y metadatos comunes. Plato: ID, categoría, nombre, precio, descripción, ingredientes relevantes, atributos de recomendación, disponibilidad, estado de publicación, marcas editoriales, multimedia y notas de revisión privadas. Recursos multimedia: tipo, URL/clave, orden, portada y texto alternativo. Separar datos públicos e internos físicamente o mediante proyecciones protegidas.
- Distinguir publicado, disponible, agotado y oculto. Un plato publicado agotado puede verse en la carta con aviso, pero nunca aparecer en recomendaciones. Disponibilidad nula no se interpreta como disponible. El administrador debe confirmar estado antes de publicar. Cambios de disponibilidad se reflejan en recomendaciones sin recompilar; evitar caché obsoleta y revalidar al abrir detalle.
- Los precios siguen visibles en galería y detalle; favoritos no muestra precios ni total. Mostrar CTA «Ver favoritos (n)» sin competir con Kenji; contador de platos únicos, no cantidades. Aviso de guardado ~3 s, respetando zona segura inferior y sin tapar controles.
- Carga multimedia: no inventar assets; permitir portada estática cuando no exista video. Verificar dimensiones, duración, MIME real y tamaño en servidor; fotos y videos aprobados solo en almacenamiento público tras publicar. Eliminar audio de portadas cuando sea viable. Mantener video inline, muted, sin reproducción cuando pestaña oculta, panel abierto o movimiento reducido. Definir mitad superior del área de contenido visible (excluir cabecera fija); desempatar por distancia al centro de esa zona y luego orden estable.
- Para scroll automático, pausar en interacción, foco de controles, modal, pestaña oculta o lectura de detalle. Tras regresar, reiniciar temporizador sin salto; en el final de galería, detener sin vuelta brusca. Velocidad y umbrales a ajustar en pruebas.

### Analítica y calidad de entrega
- Eventos propuestos: `session_start`, `category_select`, `dish_impression`, `dish_open`, `favorite_add`, `favorite_remove`, `favorites_open`, `kenji_open`, `kenji_mode_select`, `kenji_preference_select`, `kenji_results_shown`, `kenji_result_open`, `media_play`. Registrar ID de plato/categoría y códigos de opciones, no texto libre, IP en eventos de aplicación ni perfiles persistentes. Distinguir origen manual/automático; métricas de sesiones y duración aproximadas, no ventas. ID de sesión efímero solo si necesario, sin vincular visitas ni cuentas. Definir retención antes de lanzamiento.
- Pruebas unitarias del recomendador y validación del catálogo; pruebas de integración de RLS, endpoints y publicación; pruebas end-to-end de QR, categorías, búsqueda, scroll, videos, detalle, favoritos, Kenji y admin; comprobar contraste, navegación con teclado, lectores de pantalla, reducción de movimiento, red lenta y móvil real. No considerar terminado si solo existe un mockup. Incluir instrucciones de arranque, `.env.example` sin secretos, migraciones, seed, tests y README en el repositorio.
- Antes de cada merge: lint, typecheck, tests y build correctos. Entornos separados (desarrollo, preview y producción); revisar migraciones y permisos antes de despliegue. Usar ramas de funcionalidad y revisiones; no desplegar producción hasta aprobación del restaurante.

### Pendientes de datos y alcance
Los datos específicos sin confirmar (p. ej. fondo del sudado, cantidad de muslitos, cocción interior del Maki Furay, intensidad de wasabi, bases y salsas no detalladas) no se completan por inferencia. Los atributos editoriales propuestos son útiles para ordenar, no para afirmar características no confirmadas. No hay métricas de popularidad ni tiempos reales de cocina. El administrador podrá enriquecer estos datos sin exponer recetas. Recursos reales de Kenji y comida, licencia tipográfica y costos siguen pendientes.

### Referencias visuales adjuntas al paquete
- `referencias/logo-jirka-original.png`: archivo original de marca; aplicar variantes del manual y verificar contraste.
- `referencias/kenji-v1-concepto.png`: lámina aprobada del personaje, no es un modelo 3D ni una animación; usar solo como referencia de la mascota. El logo dentro de la lámina no es oficial.
- `referencias/manual-corporativo-jirka.pdf`: fuente de identidad visual; no copiar fuentes tipográficas sin licencia. Mantener referencias fuera del directorio público y exportar solo activos finales autorizados.
- No se incluyen fotos/video individuales de los platos ni imágenes generadas para sustituirlas. Usar placeholders neutros exclusivamente durante desarrollo.
