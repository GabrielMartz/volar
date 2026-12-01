# VOLAR – Agencia de Viajes

Aplicación Full Stack para explorar destinos y paquetes, crear una cuenta, reservar con validación de capacidad
y completar un **pago simulado**. Incluye panel de usuario y panel administrativo con CRUD completo.
Especificación original: [`VOLAR-PROYECTO.md`](./VOLAR-PROYECTO.md).

> ⚠️ **Pagos de demostración.** No hay pasarela de pago ni cobros reales. La aplicación nunca solicita ni
> guarda números de tarjeta, CVV ni datos bancarios.

---

## Índice

1. [Funcionalidades](#funcionalidades)
2. [Stack](#stack)
3. [Deploy: Railway (MySQL) + Vercel (app)](#deploy-railway-mysql--vercel-app)
4. [Desarrollo local](#desarrollo-local)
5. [Scripts](#scripts)
6. [Arquitectura](#arquitectura)
7. [Reglas de negocio](#reglas-de-negocio)
8. [Seguridad](#seguridad)
9. [Lista de verificación tras el deploy](#lista-de-verificación-tras-el-deploy)

---

## Funcionalidades

| Módulo | Rutas | Qué incluye |
|---|---|---|
| Sitio público | `/`, `/destinos`, `/destinos/[slug]`, `/paquetes`, `/paquetes/[slug]`, `/contacto` | Inicio, catálogos, detalle, búsqueda y filtros (destino, país, precio, duración, orden), formulario de contacto guardado en MySQL |
| Autenticación | `/login`, `/registro` | Registro, inicio y cierre de sesión, roles `CLIENTE` / `ADMIN`, bloqueo tras 5 intentos fallidos |
| Reservas | `/paquetes/[slug]/reservar` | Fecha, pasajeros, cupos disponibles en vivo, total calculado en servidor, código único `VOL-XXXXXX` |
| Pagos simulados | `/mi-cuenta/reservas/[codigo]/pago` | Tarjeta de prueba o transferencia simulada, resultado aprobado/rechazado elegido por el usuario, referencia `SIM-…`, comprobante imprimible |
| Panel de usuario | `/mi-cuenta`, `/mi-cuenta/reservas`, `/mi-cuenta/perfil` | Resumen, historial con filtros, detalle, cancelación, edición de perfil y cambio de contraseña |
| Panel admin | `/admin/*` | Dashboard con indicadores reales, CRUD de destinos, paquetes y usuarios, gestión de estados de reservas y mensajes de contacto |
| Salud | `/api/salud` | Comprueba la conexión a MySQL (útil tras el deploy) |

## Stack

| Pieza | Versión |
|---|---|
| Next.js (App Router, Turbopack) | 16.4.6 |
| React | 19.3 |
| TypeScript | 5 |
| Tailwind CSS | 4.3 |
| Prisma ORM + `@prisma/adapter-mariadb` | 7.10.1 |
| MySQL | 8.x (Railway o local) |
| Zod / bcryptjs / lucide-react | 4.6 / 3.0 / 1.84 |

---

## Deploy: Railway (MySQL) + Vercel (app)

### Requisitos

- Cuenta en [GitHub](https://github.com), [Railway](https://railway.com) y [Vercel](https://vercel.com).
- Node.js 20.19+ en tu equipo (solo para ejecutar el seed una vez).

### Paso 1 · Subir el código a GitHub

```bash
git add .
git commit -m "VOLAR: aplicación completa"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/volar.git
git push -u origin main
```

`.env` está en `.gitignore` y **no** se sube.

### Paso 2 · Crear la base de datos en Railway

1. En Railway: **New Project → Deploy MySQL**.
2. Abre el servicio **MySQL → Variables** y copia el valor de **`MYSQL_PUBLIC_URL`**.
   Tiene la forma `mysql://root:XXXX@XXXX.proxy.rlwy.net:12345/railway`.
3. Usa la URL **pública** (`proxy.rlwy.net`); la interna (`mysql.railway.internal`) solo funciona dentro de Railway.

### Paso 3 · Crear el proyecto en Vercel

1. **Add New → Project** e importa el repositorio de GitHub.
2. Framework: **Next.js** (se detecta solo). **No** pongas un *Build Command* personalizado.
   El script `build` detecta que corre en Vercel (`VERCEL=1`) y, antes de compilar, ejecuta
   `scripts/prepare-db.mjs`: **crea las tablas** (`prisma migrate deploy`) y **carga los datos** (`prisma db seed`).
   En tu equipo ese paso se omite, así que `npm run build` local no necesita base de datos.
3. En **Environment Variables** añade (para *Production* y *Preview*):

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | La `MYSQL_PUBLIC_URL` de Railway |
   | `AUTH_SECRET` | Un texto aleatorio de 48+ caracteres (ver comando abajo) |
   | `ADMIN_NAME` | Nombre del administrador (ej.: `Administrador`) |
   | `ADMIN_EMAIL` | Correo con el que entrarás al panel |
   | `ADMIN_PASSWORD` | Contraseña del administrador (mínimo 8 caracteres) |

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

4. Opcional (latencia): en **Settings → Functions → Region**, elige la región más cercana a la de tu base de
   datos en Railway (por ejemplo, `iad1` si Railway está en *US East*).
5. **Deploy.** Al terminar, abre `https://TU-APP.vercel.app/api/salud`: debe responder
   `{"ok":true,"destinos":8,"paquetes":11}`.

### Paso 4 · Datos de demostración (automático)

En el log de build de Vercel verás `✔ 8 destinos y 11 paquetes` y `✔ Administrador creado: …`.
El seed corre en **cada deploy** y es seguro repetirlo:

- El catálogo de ejemplo **solo se carga si la base no tiene destinos** (el primer deploy). Lo que edites o
  borres desde el panel no vuelve a aparecer.
- El administrador se crea si no existe. Si ya existe, **no** se cambia su contraseña. Para restablecerla,
  añade en Vercel `ADMIN_RESET_PASSWORD=true`, vuelve a desplegar y después elimina esa variable.
- Si `ADMIN_EMAIL`/`ADMIN_PASSWORD` no están definidos, el deploy funciona igual pero no se crea el administrador.

También puedes ejecutarlo a mano desde tu equipo con `npm run db:seed` (con esas variables en tu `.env`).

### Paso 5 · Entrar como administrador

Ve a `/login` con `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Serás redirigido a `/admin`.

### Despliegues posteriores

Cada `git push` a `main` vuelve a desplegar. Si cambias `prisma/schema.prisma`, crea la migración en local
(`npm run db:migrate -- --name descripcion`) y súbela: Vercel la aplicará con `prisma migrate deploy`.

> **Nota sobre previews:** los despliegues *Preview* de Vercel usan las mismas variables; si comparten
> `DATABASE_URL` con producción, también aplican migraciones sobre esa base. Para separarlas, crea una segunda
> base en Railway y asígnala solo al entorno *Preview*.

---

## Desarrollo local

```bash
npm install                       # instala dependencias y genera el cliente de Prisma
cp .env.example .env              # edita DATABASE_URL, AUTH_SECRET y ADMIN_*
# En MySQL: CREATE DATABASE volar_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
npm run db:deploy                 # aplica las migraciones existentes
npm run db:seed                   # datos de demostración + administrador
npm run dev                       # http://localhost:3000
```

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y servidor de producción (en Vercel también migra y ejecuta el seed) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Genera tipos de rutas y ejecuta `tsc` |
| `npm run check` | Lint + typecheck |
| `npm run db:migrate` | Crea una migración nueva en desarrollo (`prisma migrate dev`) |
| `npm run db:deploy` | Aplica las migraciones pendientes (`prisma migrate deploy`) |
| `npm run db:seed` | Inserta datos de demostración y el administrador |
| `npm run db:reset` | Borra y recrea la base de datos (**destructivo**) |
| `npm run db:studio` | Prisma Studio |

---

## Arquitectura

```text
prisma/
  schema.prisma          Modelos: Usuario, Sesion, IntentoLogin, Destino, Paquete, Reserva, Pago, Mensaje
  migrations/            Migraciones SQL versionadas (aplicadas por Vercel)
  seed.ts                Datos de demostración + administrador desde variables de entorno
src/
  proxy.ts               Redirección optimista al login (la verificación real es en servidor)
  app/
    (public)/            Sitio público y panel de usuario (/mi-cuenta)
    (auth)/              Login, registro y sus Server Actions
    admin/               Panel administrativo (layout protegido + acciones por módulo)
    api/                 /api/salud y /api/paquetes/[slug]/disponibilidad
  components/            UI reutilizable (ui/, layout/, home/, packages/, account/, admin/, forms/)
  lib/
    prisma.ts            Cliente Prisma (adaptador MariaDB, inicialización perezosa)
    auth/                Sesiones, contraseñas, límite de intentos, guards (requireUser/requireAdmin)
    data/                Consultas de lectura (catálogo, reservas, admin)
    services/            Lógica transaccional (reservas, pagos)
    validations*.ts      Esquemas Zod
```

**Decisiones técnicas**

- **Sin `cacheComponents`.** Casi todas las páginas leen sesión o datos que deben estar frescos, así que se usa
  renderizado dinámico y `revalidatePath` tras cada mutación.
- **Prisma 7 + driver adapter.** Prisma 7 requiere un adaptador; `@prisma/adapter-mariadb` es compatible con MySQL 8.
  El cliente se inicializa al primer uso, así el build no necesita la base de datos.
- **Sesiones propias en lugar de Auth.js** (v5 sigue en beta y su proveedor de credenciales no admite sesiones en BD).
- **Imágenes:** `next/image` optimiza Unsplash, Pexels y Cloudinary. Otras URL https que cargue el administrador
  se muestran sin optimizar (componente `SmartImage`) en lugar de romperse. No hay subida de archivos porque
  el sistema de archivos de Vercel no es persistente.

## Reglas de negocio

- **Capacidad** = pasajeros máximos **por fecha de salida** de un paquete. Cuentan las reservas
  `PENDIENTE` y `CONFIRMADA`; las `CANCELADA` liberan cupos.
- Reserva con **3 a 365 días** de anticipación y **1 a 10 pasajeros** (sin superar la capacidad).
- Un usuario no puede tener dos reservas activas del mismo paquete para la misma fecha.
- El **precio** se toma de la base de datos al reservar y se guarda una copia (`precioUnitario`):
  cambiarlo después no altera reservas existentes.
- **Pago simulado:** aprobado → reserva `CONFIRMADA`; rechazado → sigue `PENDIENTE` y puede reintentarse
  (se actualiza el registro de pago y aumenta `intentos`). Cada reserva tiene como máximo un pago (1:1).
- El cliente puede cancelar solo reservas `PENDIENTE`. El administrador puede cambiar cualquier estado;
  reactivar una cancelada vuelve a validar la capacidad.
- Destinos con paquetes, paquetes con reservas y usuarios con reservas **no se eliminan**: se desactivan.

## Seguridad

- Contraseñas con **bcrypt (coste 12)**; nunca se devuelven al navegador.
- Sesión: token aleatorio de 256 bits en cookie `HttpOnly`, `SameSite=Lax`, `Secure` en producción, 7 días.
  En MySQL solo se guarda `HMAC-SHA256(AUTH_SECRET, token)`; cerrar sesión la invalida en el servidor.
- **Autorización en servidor:** cada página protegida llama a `requireUser`/`requireAdmin` y **cada Server Action**
  a `assertUser`/`assertAdmin`. Los usuarios sin rol `ADMIN` reciben 404 en `/admin`.
- Roles, precios, totales, usuario y estados **nunca** se toman del formulario: se calculan o leen en el servidor.
- Validación con **Zod** en el servidor para todas las entradas; actualizaciones con listas explícitas de campos.
- **Transacciones con bloqueo de fila** (`SELECT … FOR UPDATE`) en reservas y pagos para evitar sobreventa
  y pagos dobles concurrentes.
- Límite de intentos de login en MySQL (5 fallos / 15 min por correo), válido en entornos serverless.
- Redirecciones post-login restringidas a rutas internas; cabeceras `X-Frame-Options`, `nosniff`, etc.
- Errores registrados en el servidor; al usuario solo se muestran mensajes genéricos.

**Pendiente para un entorno real:** verificación de correo, recuperación de contraseña, CAPTCHA en contacto y
registro, y una pasarela de pagos real con su certificación.

`npm audit` reporta una vulnerabilidad en `effect`, dependencia interna del **CLI** de Prisma (solo desarrollo y
build). La única corrección que ofrece npm es bajar a Prisma 6, un cambio incompatible, así que no se aplica.

---

## Lista de verificación tras el deploy

La aplicación se desarrolló verificando lint, typecheck y build, **sin ejecutarse contra una base de datos**.
Tras el primer deploy, recorre estos flujos:

- [ ] `/api/salud` responde `ok: true` y, tras el seed, muestra 8 destinos y 11 paquetes.
- [ ] Inicio, `/destinos` y `/paquetes` muestran imágenes y datos; los filtros cambian los resultados.
- [ ] Registro de un cliente nuevo → redirige a `/mi-cuenta` con mensaje de bienvenida.
- [ ] Cerrar sesión e iniciar de nuevo; 5 contraseñas erróneas seguidas bloquean el correo 15 minutos.
- [ ] Reservar un paquete: los cupos aparecen al elegir fecha y el total coincide con precio × pasajeros.
- [ ] Pagar con "rechazado" → sigue pendiente; reintentar con "aprobado" → confirmada y comprobante imprimible.
- [ ] Cancelar otra reserva pendiente desde su detalle.
- [ ] Como cliente, `/admin` devuelve 404.
- [ ] Como admin: el dashboard muestra los indicadores; crear, editar, desactivar y eliminar un destino y un paquete.
- [ ] Como admin: cambiar el estado de una reserva y el rol de un usuario; marcar un mensaje como leído.
