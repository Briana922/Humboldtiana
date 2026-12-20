# HUMBOLDTIANA v3

**Revista Internacional de Biodiversidad, Historia Natural y Ciencias de la Vida**

> «Documentando la diversidad de la vida, explorando sus patrones y comprendiendo sus conexiones.»

Edición integral **3.0** de la revista científica digital de acceso abierto (**CC BY 4.0**), con ilustraciones naturalistas (Nano Banana), estudio editorial completo en 7 pestañas, correo SMTP + recuperación de contraseña, estándares internacionales (**JATS XML 1.3**, **Darwin Core / GBIF**, **OAI-PMH 2.0**, **Crossref XML**), interfaz bilingüe **ES / EN**, mapa interactivo en portada y PDFs con fuentes Unicode embebidas e ilustraciones reales.

---

## Todo lo incorporado en la versión 3.0

### 1. Identidad visual, mapa en vivo y gráficos científicos
- **11 ilustraciones naturalistas (Nano Banana)** en `public/illustrations/` (hero andino, 2 portadas y 8 láminas científicas) + cabecera tipográfica editorial `IssueCover`.
- **Mapa interactivo en vivo en la portada** (Leaflet) mostrando localidades tipo, estaciones y rutas de expedición directamente desde la base de datos.
- **Gráficos vectoriales científicos renovados** (`accumulation.svg`, `elevation.svg`) y **tarjeta Open Graph editorial** (`src/app/opengraph-image.tsx`).

### 2. Estudio editorial integral en `/panel`
- **Editor completo de artículos (`/panel/articulos/:id`) en 7 pestañas**:
  1. *Metadatos y DOI* (áreas temáticas, declaraciones CRediT, financiación, estado).
  2. *Secciones* (reordenación, plantilla IMRyD, vista previa científica en vivo).
  3. *Figuras* (subida directa `POST /api/uploads/media` + galería Nano Banana).
  4. *Tablas* (editor de columnas, filas y notas).
  5. *Referencias* (con DOI y reordenación).
  6. *Taxones* (vincular especies/roles y crear nuevos taxones en el árbol).
  7. *Mapa / Localidades* (añadir y editar coordenadas WGS84, altitud y tipo).
- **Gestión del Comité Editorial y Checklist de lanzamiento (`/panel/comite`)**: CRUD completo del equipo editorial + verificación automática de ISSN, DOI, SMTP/Resend, URL pública y estado DEMO.
- **Editor de portadas de números (`/panel/numeros`)** con subida de imagen y vista previa en vivo.
- **Notificaciones internas + correo electrónico real (`src/lib/mailer.ts`)**: soporte para **SMTP (`nodemailer`)**, **Resend API** y buzón local automático (`storage/outbox/`) en desarrollo.

### 3. Acceso, seguridad y recuperación de contraseña
- **Flujo completo de recuperación de contraseña**: `/recuperar` → `POST /api/auth/forgot` → token de un solo uso (hash SHA-256, 1 hora de vigencia) → `/restablecer` → `POST /api/auth/reset`.
- Cabecera `Content-Security-Policy`, control de roles en base de datos, protección de origen y revisión doble ciego aplicada en servidor.

### 4. Experiencia de lectura e interfaz bilingüe ES / EN
- **Selector de idioma `ES | EN`** persistente en cabecera y menú móvil.
- **Barra de progreso**, **índice scroll-spy**, **Lightbox con zoom (100–250 %)**, **temas Papel / Sepia / Noche**, **tamaño de texto (`A−/A/A+`)**, **Modo lectura**, enlaces cruzados automáticos a `Figura N` / `Tabla N`, **artículos relacionados**, **autocompletado de búsqueda** y **beacon cliente de vistas**.

### 5. PDFs Unicode con figuras reales y estándares abiertos
- **PDF editorial (`src/lib/pdf.ts`)**: fuentes Unicode reales **IBM Plex Serif & IBM Plex Sans** embebidas vía `@pdf-lib/fontkit`, más incrustación de figuras JPG/PNG y portada del número completo.
- **JATS XML 1.3** (`/api/articles/:id/jats`) listo para SciELO, Redalyc y PubMed Central.
- **Darwin Core CSV** por artículo (`/api/articles/:id/dwc`) y global (`/api/biodiversidad/dwc`) listo para GBIF.
- **OAI-PMH 2.0** con filtrado por `set` y paginación `resumptionToken`, además de Crossref XML, BibTeX, RIS, Highwire `citation_*`, Dublin Core y JSON-LD.

---

## Puesta en marcha inmediata (SQLite)

```powershell
npm run dev
```

Abre http://localhost:3000 (o `npm run dev -- -p 3002` si ya tienes otra versión corriendo).

### Cuentas DEMO (contraseña: `Demo-Humboldt-2027`)
- `editor.jefe@demo.humboldtiana.example` (Editor en jefe)
- `editor@demo.humboldtiana.example` (Editor)
- `revisor@demo.humboldtiana.example` (Revisor)
- `autor@demo.humboldtiana.example` (Autor)
