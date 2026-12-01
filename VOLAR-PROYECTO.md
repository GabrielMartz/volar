# VOLAR — Brief del proyecto y prompt para OpenCode

## 1. Objetivo

Desarrollar **VOLAR**, una agencia de viajes con una aplicación web Full Stack funcional, responsive y en español.

El proyecto debe permitir que los visitantes exploren destinos y paquetes, creen una cuenta, realicen reservas y completen un flujo de pago simulado. También debe incluir un panel de usuario y un panel administrativo protegido.

**Importante:** no construir únicamente una maqueta visual. Las operaciones principales deben persistir en MySQL y validarse en el servidor.

## 2. Stack tecnológico

- **Next.js** con App Router.
- **TypeScript**.
- **Tailwind CSS**.
- **MySQL** como base de datos.
- **Prisma ORM** para el acceso a datos.
- **Zod** para validar entradas.
- **bcryptjs** para hash de contraseñas.
- **Lucide React** para iconos.

Usa versiones compatibles entre sí. Antes de instalar o modificar dependencias, revisa `package.json`, la versión de Next.js y la configuración existente. No actualices dependencias principales sin necesidad.

## 3. Identidad visual

Crear una interfaz moderna, limpia, profesional y enfocada en viajes.

### Paleta

| Uso | Color |
|---|---|
| Azul principal | `#123B65` |
| Azul secundario | `#247BA0` |
| Turquesa / acento | `#39C6C8` |
| Fondo | `#F7FAFC` |
| Texto | `#172B3A` |
| Blanco | `#FFFFFF` |

### Dirección de diseño

- Fotografías grandes y atractivas de destinos.
- Hero principal con mensaje: **“El mundo te espera. Atrévete a VOLAR.”**
- Tarjetas de destinos y paquetes con imágenes, ubicación, precio y llamada a la acción.
- Bordes suaves, sombras discretas y espacios amplios.
- Navegación clara y responsive.
- Estados de carga, errores, confirmaciones y estados vacíos.
- Diseño mobile-first y accesible.
- Evitar una apariencia genérica de plantilla o exceso de gradientes.

El nombre y marca visible deben ser **VOLAR – Agencia de Viajes**.

## 4. Funcionalidades requeridas

### Sitio público

- Página de inicio.
- Catálogo de destinos.
- Catálogo de paquetes.
- Detalle de destino y detalle de paquete.
- Buscador y filtros por destino, país, rango de precio y duración.
- Formulario de contacto.
- Navegación responsive.

### Cuentas y autenticación

- Registro de usuario.
- Inicio y cierre de sesión.
- Contraseñas almacenadas únicamente como hash con bcryptjs.
- Perfil del usuario.
- Protección de rutas privadas.
- Roles `CLIENTE` y `ADMIN`.
- Autorización verificada en el servidor, no solamente ocultando botones en el frontend.

Implementa una solución de sesión segura y compatible con la versión instalada de Next.js. Preferir Auth.js si es compatible con el proyecto; si no, implementar sesiones seguras con cookies `HttpOnly`, `Secure` en producción, `SameSite` apropiado y expiración. Nunca guardar contraseñas ni tokens sensibles en `localStorage`.

### Reservas

- Usuario autenticado selecciona un paquete.
- Selección de fecha de viaje y cantidad de pasajeros.
- Validar disponibilidad/capacidad, fechas y cantidad de pasajeros en el servidor.
- Calcular el total en el servidor usando el precio vigente del paquete.
- Generar un código de reserva único.
- Mostrar confirmación y detalle de la reserva.
- Permitir consultar las reservas desde “Mis reservas”.
- Estados: `PENDIENTE`, `CONFIRMADA`, `CANCELADA`.

### Pagos simulados

- No integrar pasarelas ni realizar cobros reales.
- Crear una pantalla de pago de demostración.
- Permitir seleccionar un método ficticio, por ejemplo tarjeta de prueba o transferencia simulada.
- Simular aprobación o rechazo de manera claramente identificada como demostración.
- Guardar el resultado en MySQL.
- Si el pago se aprueba, actualizar la reserva a `CONFIRMADA`; si se rechaza, mantenerla pendiente o registrar el estado correspondiente.
- No solicitar ni almacenar números reales de tarjetas, CVV ni datos bancarios.
- Usar referencias ficticias únicas.

### Panel de usuario

- Resumen de cuenta.
- Datos del perfil.
- Historial de reservas.
- Estado de cada reserva y pago.
- Acceso al detalle de cada reserva.

### Panel administrativo

- Dashboard con indicadores reales consultados desde MySQL.
- CRUD de destinos.
- CRUD de paquetes.
- Gestión de reservas y estados.
- Listado de usuarios.
- Gestión de mensajes de contacto.
- Confirmar que solo un usuario con rol `ADMIN` pueda acceder y ejecutar operaciones administrativas.

## 5. Modelo de datos inicial

Diseña el esquema Prisma con relaciones y restricciones apropiadas. Como mínimo, contempla:

### Usuario
- id
- nombre
- apellido
- email único
- password hash
- teléfono opcional
- rol (`CLIENTE`, `ADMIN`)
- fechas de creación y actualización

### Destino
- id
- nombre
- país
- descripción
- imagen
- destacado
- activo
- relación con paquetes
- fecha de creación

### Paquete
- id
- nombre
- descripción
- precio decimal
- duración en días
- capacidad
- imagen
- incluye (JSON opcional)
- activo
- relación con destino
- fecha de creación

### Reserva
- id
- código único
- fecha de viaje
- cantidad de pasajeros
- precio total decimal
- estado
- relaciones con usuario y paquete
- relación opcional/única con pago
- fecha de creación

### Pago
- id
- método simulado
- referencia única
- monto decimal
- estado (`PENDIENTE`, `APROBADO`, `RECHAZADO`)
- relación con reserva
- fecha de creación

### Mensaje
- id
- nombre
- email
- asunto
- contenido
- leído
- fecha de creación

**Nota técnica:** en Prisma, los campos de texto largo deben declararse como `String @db.Text`, no como un tipo escalar `Text`. Usa `Decimal @db.Decimal(12, 2)` para importes monetarios y evita usar `Float` para dinero.

Añade índices y restricciones útiles. Considera guardar una copia del precio aplicado en la reserva para preservar el historial aunque cambie el precio del paquete.

## 6. Estructura sugerida

Adapta esta estructura a las convenciones de la versión instalada de Next.js:

```text
volar/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── destinos/
│   │   │   ├── paquetes/
│   │   │   └── contacto/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── registro/
│   │   ├── (user)/
│   │   │   ├── mis-reservas/
│   │   │   └── perfil/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── destinos/
│   │   │   ├── paquetes/
│   │   │   ├── reservas/
│   │   │   └── usuarios/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── layout/
│   │   ├── home/
│   │   ├── destinations/
│   │   ├── packages/
│   │   ├── forms/
│   │   └── ui/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   └── validations.ts
│   └── types/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

No es obligatorio crear carpetas vacías. Cada ruta enlazada en la interfaz debe existir y funcionar; no dejes botones o enlaces que conduzcan a páginas inexistentes.

## 7. Datos de demostración

Crear un seed reproducible que inserte destinos y paquetes de ejemplo, por ejemplo:

- Cartagena, Colombia.
- San Andrés, Colombia.
- Santa Marta, Colombia.
- Medellín, Colombia.
- París, Francia.

Incluye varios paquetes con precios, duración, capacidad, descripción e imágenes. Usa imágenes remotas de fuentes permitidas o imágenes locales. Si usas imágenes remotas, configura correctamente `next/image` o utiliza `<img>` conscientemente; no rompas la carga por dominios no permitidos.

Crea un usuario administrador de demostración mediante variables de entorno para sus credenciales. No hardcodees una contraseña real ni la publiques en el repositorio. Documenta cómo crear el administrador.

## 8. Seguridad y calidad

- Validar todos los formularios en cliente y servidor.
- No confiar en precios, roles, IDs de usuario ni estados enviados por el navegador.
- Usar consultas Prisma parametrizadas.
- Manejar errores sin exponer secretos ni trazas al usuario.
- Proteger endpoints y acciones administrativas.
- Evitar asignación masiva de campos sensibles.
- Usar transacciones para operaciones relacionadas de reserva y pago.
- Evitar reservas duplicadas o sobrepasar capacidad.
- No almacenar datos de tarjetas reales.
- Añadir estados `loading`, `error`, `success` y vacíos.
- Mantener componentes reutilizables y código tipado.
- No introducir datos personales reales en el seed.

## 9. Variables de entorno

Crear `.env.example` con las variables necesarias, por ejemplo:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/volar_db"
AUTH_SECRET="replace-with-a-long-random-secret"
ADMIN_NAME="Administrador"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace-with-a-local-demo-password"
```

No sobrescribir un `.env` existente. No mostrar sus secretos en logs ni commits.

## 10. Comandos y documentación

El `README.md` debe explicar:

1. Requisitos previos.
2. Instalación de dependencias.
3. Creación de la base de datos MySQL.
4. Configuración de variables de entorno.
5. Migraciones Prisma.
6. Ejecución del seed.
7. Cómo iniciar el servidor.
8. Cómo iniciar sesión con el administrador local.
9. Cómo ejecutar lint, typecheck y pruebas.

Añade scripts útiles a `package.json` sin eliminar los existentes.

---

# 11. Prompt principal para OpenCode

Copia el siguiente prompt en OpenCode desde la raíz del proyecto:

```text
Actúa como un desarrollador Full Stack senior especializado en Next.js,
TypeScript, Tailwind CSS, Prisma y MySQL.

Necesito que desarrolles una aplicación web completa llamada VOLAR,
una agencia de viajes. El documento VOLAR-PROYECTO.md contiene los
requisitos funcionales, técnicos, visuales y de seguridad. Léelo completo
antes de modificar archivos y úsalo como especificación principal.

OBJETIVO:
Construir una aplicación Full Stack real, responsive y en español.
No quiero solamente una landing page ni una maqueta. Las funcionalidades
deben estar conectadas a MySQL y funcionar de extremo a extremo.

STACK:
- Next.js App Router
- TypeScript
- Tailwind CSS
- MySQL
- Prisma ORM
- Zod
- bcryptjs
- Lucide React

DISEÑO:
Usa la identidad visual de VOLAR definida en el documento:
azul #123B65, azul #247BA0, turquesa #39C6C8,
fondo #F7FAFC y texto #172B3A.
El resultado debe ser moderno, profesional, limpio, atractivo,
mobile-first y completamente responsive.

MÓDULOS:
1. Sitio público: inicio, destinos, paquetes, detalles y contacto.
2. Autenticación: registro, login, logout y roles CLIENTE/ADMIN.
3. Reservas: fechas, pasajeros, capacidad, precio y código único.
4. Pagos simulados: aprobación/rechazo ficticios, sin cobros reales
   ni almacenamiento de datos bancarios.
5. Usuario: perfil e historial de reservas.
6. Administrador: dashboard y CRUD de destinos, paquetes,
   reservas y usuarios.
7. Base de datos: modelos y relaciones Prisma con MySQL.
8. Seed: destinos, paquetes y administrador de demostración.

FORMA DE TRABAJO:
- Primero inspecciona el repositorio, package.json, estructura,
  versiones y archivos existentes.
- Si el proyecto está vacío, inicialízalo con la configuración
  apropiada. Si ya existe, conserva lo que funcione.
- Lee el documento de requisitos completo.
- Propón un plan breve por etapas y comienza a implementarlo.
- Trabaja directamente sobre los archivos del proyecto.
- No te limites a mostrar fragmentos de código o instrucciones:
  crea y modifica los archivos necesarios.
- No reemplaces archivos completos sin revisar su contenido.
- No inventes que una operación funcionó si no la ejecutaste.
- No dejes botones, enlaces, formularios o rutas sin implementar.
- Usa componentes reutilizables y separa UI, lógica y acceso a datos.
- Todos los textos visibles deben estar en español.
- No uses información de tarjetas real; los pagos son demostrativos.

REGLAS TÉCNICAS:
- Verifica compatibilidad entre las versiones instaladas.
- Corrige cualquier error del schema Prisma antes de migrar.
- Los textos largos de Prisma deben ser String @db.Text.
- Los precios deben usar Decimal, nunca Float.
- Implementa autenticación y autorización reales en servidor.
- No guardes contraseñas ni tokens sensibles en localStorage.
- No confíes en precios, roles, usuario o estados enviados por el cliente.
- Valida con Zod en el servidor.
- Usa transacciones para operaciones críticas.
- Protege todas las rutas y operaciones de administración.
- No expongas secretos ni sobrescribas .env.
- Configura las imágenes para que funcionen en Next.js.
- Añade estados de carga, error, éxito y sin resultados.

VERIFICACIÓN:
Al terminar cada etapa:
1. Ejecuta las comprobaciones disponibles (lint, typecheck y build).
2. Corrige los errores que hayas introducido.
3. Indica qué archivos creaste o modificaste.
4. Explica qué funcionalidades ya están operativas.
5. Indica qué comandos debo ejecutar.
6. Señala claramente cualquier tarea bloqueada por credenciales,
   configuración de MySQL o decisiones que requieran mi intervención.

ORDEN DE IMPLEMENTACIÓN:
ETAPA 1: revisar/inicializar proyecto, instalar dependencias necesarias,
configurar Tailwind, Prisma y MySQL, crear schema y conexión.
ETAPA 2: crear seed y construir la interfaz pública completa.
ETAPA 3: conectar catálogo, búsqueda, filtros y detalles a MySQL.
ETAPA 4: implementar registro, login, sesiones y roles.
ETAPA 5: implementar reservas y validación de disponibilidad/capacidad.
ETAPA 6: implementar pagos simulados y comprobantes.
ETAPA 7: implementar panel de usuario.
ETAPA 8: implementar panel administrativo y CRUD.
ETAPA 9: probar flujos completos, corregir errores y documentar.

IMPORTANTE:
No intentes generar todo apresuradamente en un solo archivo.
Implementa por módulos, mantén el proyecto ejecutable y prueba cada etapa.
Si una etapa depende de una variable o servicio que no está configurado,
prepara el código y explícame exactamente qué debo configurar.

Comienza inspeccionando el proyecto y leyendo VOLAR-PROYECTO.md.
Después presenta el plan y ejecuta la ETAPA 1.
```

---

# 12. Cómo utilizarlo en OpenCode

1. Guarda este documento en la raíz del proyecto con el nombre `VOLAR-PROYECTO.md`.
2. Abre la carpeta `volar` en OpenCode.
3. Asegúrate de que OpenCode tenga acceso de lectura y escritura al proyecto.
4. Comprueba que MySQL esté instalado y funcionando.
5. Pega el prompt principal en el chat de OpenCode.
6. Revisa los cambios y los comandos antes de ejecutarlos, especialmente migraciones y modificaciones de dependencias.
7. Ejecuta las pruebas y verifica cada etapa en el navegador.

## 13. Criterios para considerar terminado el proyecto

- [ ] La página de inicio se ve correctamente en móvil y escritorio.
- [ ] Los destinos y paquetes se consultan desde MySQL.
- [ ] Los filtros y buscadores funcionan.
- [ ] Un usuario puede registrarse e iniciar sesión.
- [ ] Un cliente puede crear y consultar reservas.
- [ ] El sistema valida fechas, precios y capacidad.
- [ ] El pago simulado registra aprobación o rechazo.
- [ ] El administrador puede gestionar destinos y paquetes.
- [ ] El administrador puede gestionar reservas y usuarios.
- [ ] Las rutas privadas están protegidas.
- [ ] No existen enlaces o botones principales sin funcionalidad.
- [ ] El proyecto supera las comprobaciones de tipos, lint y build.
