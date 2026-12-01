/**
 * Seed reproducible de VOLAR: destinos, paquetes y administrador de demostración.
 * Se ejecuta automáticamente en cada deploy de Vercel (script vercel-build) y
 * también a mano con: npm run db:seed  (requiere DATABASE_URL y ADMIN_*).
 *
 * Es seguro repetirlo:
 *  - El catálogo de ejemplo solo se carga si no hay ningún destino.
 *  - El administrador se crea si no existe; su contraseña solo se reescribe
 *    si ADMIN_RESET_PASSWORD="true".
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { poolConfigFromEnv } from "../src/lib/db-config";

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(poolConfigFromEnv()) });

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=75&auto=format&fit=crop`;

type DestinoSeed = {
  slug: string;
  nombre: string;
  pais: string;
  descripcion: string;
  imagen: string;
  destacado: boolean;
};

const destinos: DestinoSeed[] = [
  {
    slug: "cartagena",
    nombre: "Cartagena",
    pais: "Colombia",
    destacado: true,
    imagen: img("1536308037887-165852797016"),
    descripcion:
      "La ciudad amurallada es un museo a cielo abierto: balcones floridos, plazas coloniales y atardeceres sobre el Caribe.\n\nRecorre el barrio Getsemaní, navega hacia las Islas del Rosario y termina el día con la mejor gastronomía costeña.",
  },
  {
    slug: "san-andres",
    nombre: "San Andrés",
    pais: "Colombia",
    destacado: true,
    imagen: img("1506929562872-bb421503ef21"),
    descripcion:
      "El mar de los siete colores te espera con playas de arena blanca, arrecifes de coral y la cultura raizal del archipiélago.\n\nIdeal para bucear, hacer snorkel en el Acuario y recorrer la isla en carrito de golf.",
  },
  {
    slug: "santa-marta",
    nombre: "Santa Marta",
    pais: "Colombia",
    destacado: true,
    imagen: img("1519046904884-53103b34b206"),
    descripcion:
      "Donde la Sierra Nevada se encuentra con el mar. Santa Marta es la puerta de entrada al Parque Tayrona, Minca y la Ciudad Perdida.\n\nPlayas vírgenes, selva tropical y la ciudad más antigua de Colombia en un mismo viaje.",
  },
  {
    slug: "medellin",
    nombre: "Medellín",
    pais: "Colombia",
    destacado: false,
    imagen: img("1568632234157-ce7aecd03d0d"),
    descripcion:
      "La ciudad de la eterna primavera sorprende con su innovación, su metrocable, la Comuna 13 y una vida cultural vibrante.\n\nA pocas horas están Guatapé y su piedra del Peñol, perfectas para una escapada.",
  },
  {
    slug: "paris",
    nombre: "París",
    pais: "Francia",
    destacado: true,
    imagen: img("1502602898657-3e91760cbb34"),
    descripcion:
      "La Ciudad de la Luz combina arte, historia y gastronomía en cada esquina: la Torre Eiffel, el Louvre, Montmartre y los paseos junto al Sena.\n\nUn clásico que siempre vale la pena vivir.",
  },
  {
    slug: "cusco",
    nombre: "Cusco",
    pais: "Perú",
    destacado: true,
    imagen: img("1587595431973-160d0d94add1"),
    descripcion:
      "La antigua capital del imperio inca es el punto de partida hacia Machu Picchu y el Valle Sagrado.\n\nCalles empedradas, mercados llenos de color y paisajes andinos que quitan el aliento.",
  },
  {
    slug: "roma",
    nombre: "Roma",
    pais: "Italia",
    destacado: false,
    imagen: img("1552832230-c0197dd311b5"),
    descripcion:
      "Tres mil años de historia en una ciudad viva: el Coliseo, el Foro Romano, el Vaticano y plazas donde el tiempo se detiene.\n\nY, por supuesto, la mejor pasta y el mejor gelato.",
  },
  {
    slug: "cancun",
    nombre: "Cancún",
    pais: "México",
    destacado: false,
    imagen: img("1510097467424-192d713fd8b2"),
    descripcion:
      "Playas de arena fina, aguas turquesa y una infraestructura hotelera de primer nivel en el Caribe mexicano.\n\nDesde aquí puedes visitar cenotes, Isla Mujeres y zonas arqueológicas mayas.",
  },
];

type PaqueteSeed = {
  slug: string;
  destino: string;
  nombre: string;
  descripcion: string;
  precio: string; // COP por persona
  duracionDias: number;
  capacidad: number;
  imagen: string;
  destacado: boolean;
  incluye: string[];
};

const paquetes: PaqueteSeed[] = [
  {
    slug: "cartagena-colonial-y-playas",
    destino: "cartagena",
    nombre: "Cartagena colonial y playas",
    precio: "1890000",
    duracionDias: 4,
    capacidad: 20,
    destacado: true,
    imagen: img("1536308037887-165852797016"),
    descripcion:
      "Cuatro días para enamorarte de Cartagena: tour guiado por la ciudad amurallada y el Castillo de San Felipe, noche en Getsemaní y un día completo de playa en Islas del Rosario.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "3 noches en hotel boutique en el centro histórico",
      "Desayunos diarios",
      "Tour guiado por la ciudad amurallada",
      "Pasadía en Islas del Rosario con almuerzo",
      "Traslados aeropuerto – hotel – aeropuerto",
    ],
  },
  {
    slug: "cartagena-romantica",
    destino: "cartagena",
    nombre: "Cartagena romántica",
    precio: "2450000",
    duracionDias: 5,
    capacidad: 10,
    destacado: false,
    imagen: img("1507525428034-b723cf961d3e"),
    descripcion:
      "Una escapada pensada para parejas: hotel con piscina en la terraza, cena frente al mar, paseo en coche por el centro histórico y atardecer en velero por la bahía.",
    incluye: [
      "4 noches en hotel con piscina",
      "Desayunos diarios",
      "Cena romántica frente al mar",
      "Paseo en velero al atardecer",
      "Traslados privados",
    ],
  },
  {
    slug: "san-andres-todo-incluido",
    destino: "san-andres",
    nombre: "San Andrés todo incluido",
    precio: "2350000",
    duracionDias: 5,
    capacidad: 24,
    destacado: true,
    imagen: img("1506929562872-bb421503ef21"),
    descripcion:
      "Cinco días en el mar de los siete colores con todas las comidas y bebidas incluidas. Visita Johnny Cay, el Acuario y Haynes Cay, y recorre la isla a tu ritmo.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "4 noches en hotel todo incluido",
      "Tour a Johnny Cay y el Acuario",
      "Vuelta a la isla",
      "Tarjeta de turismo de San Andrés",
      "Traslados aeropuerto – hotel – aeropuerto",
    ],
  },
  {
    slug: "buceo-mar-de-siete-colores",
    destino: "san-andres",
    nombre: "Buceo en el mar de siete colores",
    precio: "2690000",
    duracionDias: 4,
    capacidad: 8,
    destacado: false,
    imagen: img("1544551763-46a013bb70d5"),
    descripcion:
      "Para amantes del mundo submarino: cuatro inmersiones guiadas en los arrecifes de San Andrés, con equipo completo e instructores certificados. Apto para principiantes con curso introductorio.",
    incluye: [
      "3 noches de alojamiento",
      "Desayunos diarios",
      "4 inmersiones guiadas con equipo",
      "Curso introductorio para principiantes",
      "Seguro de buceo",
    ],
  },
  {
    slug: "tayrona-aventura",
    destino: "santa-marta",
    nombre: "Tayrona aventura",
    precio: "1590000",
    duracionDias: 4,
    capacidad: 14,
    destacado: true,
    imagen: img("1519046904884-53103b34b206"),
    descripcion:
      "Caminatas por la selva hasta Cabo San Juan, noche en ecohabs frente al mar y una tarde en Minca entre cascadas y fincas cafeteras.",
    incluye: [
      "3 noches de alojamiento (1 en ecohab)",
      "Entrada al Parque Nacional Tayrona",
      "Guía local certificado",
      "Excursión a Minca",
      "Desayunos y almuerzos",
    ],
  },
  {
    slug: "medellin-eterna-primavera",
    destino: "medellin",
    nombre: "Medellín, eterna primavera",
    precio: "1390000",
    duracionDias: 4,
    capacidad: 20,
    destacado: false,
    imagen: img("1568632234157-ce7aecd03d0d"),
    descripcion:
      "Descubre la transformación de Medellín: Comuna 13 con sus grafitis, metrocable al Parque Arví, tour de café y un día completo en Guatapé.",
    incluye: [
      "3 noches en hotel en El Poblado",
      "Desayunos diarios",
      "Tour Comuna 13",
      "Día completo en Guatapé y El Peñol",
      "Tour de café de especialidad",
    ],
  },
  {
    slug: "paris-clasico",
    destino: "paris",
    nombre: "París clásico",
    precio: "9800000",
    duracionDias: 7,
    capacidad: 16,
    destacado: true,
    imagen: img("1502602898657-3e91760cbb34"),
    descripcion:
      "Una semana para recorrer lo esencial de París: Torre Eiffel, Louvre, Montmartre, crucero por el Sena y excursión al Palacio de Versalles.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "6 noches en hotel 4★",
      "Desayunos diarios",
      "Entradas al Louvre y a Versalles",
      "Crucero por el Sena",
      "Asistencia médica de viaje",
    ],
  },
  {
    slug: "paris-romantico",
    destino: "paris",
    nombre: "París romántico",
    precio: "8450000",
    duracionDias: 5,
    capacidad: 10,
    destacado: false,
    imagen: img("1499856871958-5b9627545d1a"),
    descripcion:
      "Cinco días para vivir París en pareja: cena en un bistró, atardecer en Trocadero, paseo por los puentes del Sena y tarde libre en Le Marais.",
    incluye: [
      "4 noches en hotel boutique",
      "Desayunos diarios",
      "Cena en bistró parisino",
      "Crucero con cena por el Sena",
      "Traslados privados",
    ],
  },
  {
    slug: "cusco-y-machu-picchu",
    destino: "cusco",
    nombre: "Cusco y Machu Picchu",
    precio: "5900000",
    duracionDias: 6,
    capacidad: 14,
    destacado: true,
    imagen: img("1587595431973-160d0d94add1"),
    descripcion:
      "Del Cusco imperial al Valle Sagrado y la ciudadela de Machu Picchu en tren panorámico. Incluye días de aclimatación para disfrutar cada momento.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "5 noches de hotel",
      "Tren panorámico a Aguas Calientes",
      "Entrada y guía en Machu Picchu",
      "Tour por el Valle Sagrado",
      "Desayunos diarios",
    ],
  },
  {
    slug: "roma-imperial",
    destino: "roma",
    nombre: "Roma imperial",
    precio: "8900000",
    duracionDias: 6,
    capacidad: 18,
    destacado: false,
    imagen: img("1552832230-c0197dd311b5"),
    descripcion:
      "Coliseo, Foro Romano, Museos Vaticanos y la Capilla Sixtina con guía en español, más tiempo libre para perderte por el Trastevere.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "5 noches en hotel céntrico",
      "Desayunos diarios",
      "Entradas al Coliseo y Museos Vaticanos",
      "Guía en español",
    ],
  },
  {
    slug: "cancun-todo-incluido",
    destino: "cancun",
    nombre: "Cancún todo incluido",
    precio: "5250000",
    duracionDias: 6,
    capacidad: 24,
    destacado: true,
    imagen: img("1510097467424-192d713fd8b2"),
    descripcion:
      "Resort frente al mar con todo incluido, excursión a Isla Mujeres en catamarán y visita a un cenote sagrado.",
    incluye: [
      "Tiquetes aéreos ida y regreso",
      "5 noches en resort todo incluido",
      "Catamarán a Isla Mujeres",
      "Visita a cenote",
      "Traslados aeropuerto – hotel – aeropuerto",
    ],
  },
];

async function seedDestinosYPaquetes() {
  // El seed se ejecuta en cada deploy: el catálogo de ejemplo solo se carga
  // en una base vacía, para no recrear lo que el administrador haya borrado.
  const existentes = await prisma.destino.count();
  if (existentes > 0) {
    console.log(`• Catálogo ya cargado (${existentes} destinos): no se modifica.`);
    return;
  }

  const idPorSlug = new Map<string, number>();

  for (const d of destinos) {
    const { slug, ...data } = d;
    const row = await prisma.destino.upsert({
      where: { slug },
      update: {}, // no pisa cambios hechos desde el panel
      create: { slug, ...data },
      select: { id: true },
    });
    idPorSlug.set(slug, row.id);
  }

  for (const p of paquetes) {
    const { slug, destino, ...data } = p;
    const destinoId = idPorSlug.get(destino);
    if (!destinoId) throw new Error(`Destino no encontrado para el paquete ${slug}`);
    await prisma.paquete.upsert({
      where: { slug },
      update: {},
      create: { slug, ...data, destinoId },
    });
  }

  console.log(`✔ ${destinos.length} destinos y ${paquetes.length} paquetes`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const nombre = process.env.ADMIN_NAME?.trim() || "Administrador";

  if (!email || !password) {
    console.warn("⚠ ADMIN_EMAIL o ADMIN_PASSWORD no están definidos: no se creó el administrador.");
    return;
  }
  if (password.length < 8 || password.startsWith("replace-with") || password === "CAMBIA_ESTA_CLAVE") {
    console.warn("⚠ ADMIN_PASSWORD debe tener al menos 8 caracteres y no ser el valor de ejemplo.");
    return;
  }

  const existente = await prisma.usuario.findUnique({ where: { email }, select: { id: true } });
  // Solo se reescribe la contraseña si se pide explícitamente; así un deploy
  // no pisa la contraseña que el administrador haya cambiado desde la web.
  const sincronizar = process.env.ADMIN_RESET_PASSWORD === "true";

  if (existente) {
    await prisma.usuario.update({
      where: { id: existente.id },
      data: {
        rol: "ADMIN",
        activo: true,
        ...(sincronizar ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
      },
    });
    console.log(`• Administrador ya existe: ${email}${sincronizar ? " (contraseña restablecida)" : ""}`);
    return;
  }

  await prisma.usuario.create({
    data: { email, nombre, apellido: "VOLAR", passwordHash: await bcrypt.hash(password, 12), rol: "ADMIN" },
  });
  console.log(`✔ Administrador creado: ${email}`);
}

async function main() {
  await seedDestinosYPaquetes();
  await seedAdmin();
}

main()
  .catch((error) => {
    console.error("✖ Error en el seed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
