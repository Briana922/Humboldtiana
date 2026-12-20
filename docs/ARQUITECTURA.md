# Arquitectura de HUMBOLDTIANA

## Visión general

```
Navegador ──► Next.js (App Router)
               ├─ Páginas con renderizado en servidor (src/app/**/page.tsx)
               ├─ API REST (src/app/api/**/route.ts) ──► src/server (dominio) ──► Prisma ──► PostgreSQL
               ├─ middleware.ts (exige sesión en /panel)
               └─ Archivos: storage/uploads (fuera de /public, descarga con control de acceso)
Servicios externos opcionales (solo lectura): GBIF, Catalogue of Life, iNaturalist, teselas OSM
```

- **Páginas públicas**: componentes de servidor que leen la base de datos directamente con Prisma. Las piezas interactivas (citar, compartir, mapa, formularios, panel) son componentes de cliente que llaman a la API.
- **API**: cada ruta usa `handler()` (`src/lib/api.ts`) para responder errores de forma uniforme (`HttpError`, errores de `zod` → 422) y `requireApiUser()` para exigir sesión, rol y mismo origen.
- **Dominio** (`src/server`): reglas del flujo editorial, publicación, estadísticas, taxonomía y mapa. Las páginas del panel y la API comparten estas funciones, de modo que las reglas se aplican igual en ambos caminos.

## Modelo de datos

25 tablas (nombres de tabla entre paréntesis).

### Personas
- **User** (`users`): cuenta con `roles[]` (AUTHOR, REVIEWER, EDITOR, EDITOR_IN_CHIEF), `active`, `isDemo`.
- **Author** (`authors`): perfil público (ORCID, afiliación, biografía); se vincula opcionalmente a un `User`.
- **Reviewer** (`reviewers`): perfil de revisor (áreas de experiencia), 1:1 con `User`.
- **EditorialBoardMember** (`editorial_board`): composición del comité; admite puestos vacantes.

### Publicación
- **Volume** (`volumes`) 1─N **Issue** (`issues`) 1─N **Article** (`articles`).
- **Article** guarda metadatos bilingües, fechas del proceso, DOI (`doiIsExample`), declaraciones (financiamiento, conflictos, CRediT, datos) y el cuerpo en `body` (JSON con secciones).
- **ArticleAuthor** (`article_authors`): N─M Article↔Author con orden, afiliación en el momento de publicar y autor de correspondencia.
- **Figure** (`figures`), **ArticleTable** (`tables`), **Reference** (`references`), **SupplementaryMaterial** (`supplementary_materials`): 1─N desde Article.

### Biodiversidad
- **Taxon** (`taxa`): árbol autorreferenciado (`parentId`) con rango, autoría, nombre común e `externalIds` (GBIF, COL, iNaturalist).
- **ArticleTaxon** (`article_taxa`): N─M Article↔Taxon con papel (taxón nuevo, nuevo registro, estudiado, mencionado).
- **Locality** (`localities`): punto (lat/lon, altitud) o geometría GeoJSON (rutas de expedición, áreas de estudio), opcionalmente ligada a un artículo.
- **SpeciesRecord** (`records`): registro tipo Darwin Core (taxón + localidad + fecha, colector, número de catálogo, institución).

### Proceso editorial
- **Manuscript** (`manuscripts`): envío con código `HUMB-AAAA-NNNN`, autores declarados (`authorsData` JSON), declaraciones, `status`, `round`, `currentVersion`; 1:1 opcional con el `Article` publicado.
- **ManuscriptSequence** (`manuscript_sequences`): contador por año; el código se reserva dentro de la misma transacción que crea el envío.
- **ManuscriptStatusEvent** (`manuscript_status_events`): historial completo de cambios de estado (quién, cuándo, nota).
- **ManuscriptRevision** (`manuscript_revisions`): versiones corregidas con carta de respuesta.
- **Review** (`reviews`): invitación e informe por revisor y ronda (único por manuscrito + revisor + ronda).
- **EditorialDecision** (`editorial_decisions`): decisión y carta al autor.
- **StoredFile** (`files`): metadatos de cada archivo (tipo, versión, tamaño, SHA‑256); el contenido vive en el proveedor de almacenamiento.

### Sitio
- **Policy** (`policies`): textos de las 13 políticas, editables desde el panel.
- **ContactMessage** (`contact_messages`).

## Flujo editorial

`src/lib/workflow.ts` define `TRANSITIONS` (máquina de estados), `DECISION_TO_STATUS` y los estados en que el autor puede revisar o el editor invitar revisores. `src/server/manuscripts.ts` aplica cada operación dentro de una transacción que también registra el `ManuscriptStatusEvent`.

- Invitar un revisor desde «Evaluación editorial» pasa automáticamente a «En revisión».
- Enviar una versión corregida incrementa `round` y `currentVersion` y devuelve el manuscrito a «Evaluación editorial».
- Publicar (`src/server/publish.ts`) solo es posible desde «Corrección de pruebas»: crea o reutiliza los perfiles de autor, crea el artículo en el número elegido, asigna el DOI con el patrón de la revista y marca el manuscrito como publicado.

## Seguridad

- Contraseñas con bcrypt (coste 12). Sesión JWT HS256 firmada con `AUTH_SECRET`, en cookie `httpOnly`, `SameSite=Lax`, `Secure` en producción, 7 días.
- Los roles se vuelven a leer de la base de datos en cada solicitud: revocar un rol o desactivar una cuenta surte efecto de inmediato.
- Las escrituras rechazan solicitudes que el navegador marca como entre sitios y las que traen un `Origin` distinto del host.
- Límite de intentos de inicio de sesión por correo (en memoria; en un despliegue con varias instancias conviene moverlo a Redis o a la base de datos).
- Validación de toda entrada con `zod`; subida de archivos con lista de extensiones y tipos MIME permitidos y tamaño máximo; nombres de almacenamiento aleatorios.
- Revisión doble ciego aplicada en el servidor (vistas filtradas y control de descargas), no solo en la interfaz.
- Cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`); JSON‑LD escapado.

## Búsqueda

`src/lib/search.ts` combina filtros Prisma con una CTE recursiva para que buscar un taxón incluya sus descendientes (buscar «Scarabaeidae» devuelve los artículos sobre sus especies). El texto libre usa la columna normalizada `searchText` (sin acentos, en minúsculas), regenerada al publicar o editar. Para colecciones grandes se recomienda un índice `pg_trgm` o búsqueda de texto completo de PostgreSQL.

## Decisiones de diseño

- **Monolito Next.js** en lugar de un backend separado: un solo despliegue, tipos compartidos de punta a punta y la misma lógica para páginas y API.
- **Cuerpo del artículo en JSON por secciones**: permite índice lateral, anclas y generación de PDF sin depender de un editor externo. El siguiente paso natural es importar/exportar JATS XML.
- **DOI y ISSN nunca se inventan**: el prefijo de ejemplo `10.XXXX` no corresponde a ningún registrante (los prefijos reales son numéricos), así que no puede confundirse con uno real, y la interfaz etiqueta cada DOI como ejemplo mientras `doiIsExample` sea verdadero.
