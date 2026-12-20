# Publicar HUMBOLDTIANA en internet (Railway)

Railway ejecuta el `Dockerfile` del repositorio y ofrece PostgreSQL en el mismo proyecto. El plan Hobby cuesta unos 5 USD al mes.

## 1. Crear el proyecto

1. Entre a https://railway.com y regístrese con su cuenta de GitHub.
2. **New Project → Deploy from GitHub repo** y elija `humboldtiana` (si no aparece, pulse «Configure GitHub App» y dé acceso al repositorio).
3. En el mismo proyecto: **Create → Database → PostgreSQL**.

## 2. Variables del servicio web

En el servicio `humboldtiana` → **Variables**, añada:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `AUTH_SECRET` | `${{secret(48)}}` |
| `STORAGE_DRIVER` | `database` |
| `ADMIN_EMAIL` | su correo |
| `ADMIN_PASSWORD` | una contraseña de 12 caracteres o más |
| `ADMIN_NAME` | su nombre |

Opcionales: `SITE_URL` (si usa un dominio propio), `DEMO_ACCOUNTS_ACTIVE=true` y `SHOW_DEMO_ACCOUNTS=true` (solo si quiere mostrar las cuentas DEMO en público), `MAX_UPLOAD_MB`.

## 3. Dominio

Servicio web → **Settings → Networking → Generate Domain**. La dirección queda como `https://humboldtiana-production.up.railway.app` o similar.

## Qué ocurre en el primer arranque

1. Se aplican las migraciones de la base de datos.
2. Como la base está vacía, se cargan los datos DEMO y se crea su cuenta de administración (editor jefe). En arranques posteriores este paso no hace nada: **nunca borra datos**.
3. Las cuentas DEMO quedan desactivadas en producción, porque su contraseña es pública.

Los archivos subidos (manuscritos, figuras) se guardan dentro de PostgreSQL (`STORAGE_DRIVER=database`), así que no hace falta un volumen. Cada envío a la rama `main` del repositorio vuelve a desplegar el sitio.

## Recordatorios

- Los DOI usan el prefijo de EJEMPLO `10.XXXX` hasta que la revista obtenga uno de Crossref o DataCite (`DOI_PREFIX`, `DOI_IS_EXAMPLE=false`).
- La revista no tiene ISSN asignado; el sitio lo indica como «pendiente de asignación».
- Los artículos, autores e instituciones DEMO pueden retirarse desde el panel cuando haya contenido real.
