import type { PoolConfig } from "mariadb";

/**
 * Convierte DATABASE_URL (mysql://usuario:clave@host:puerto/base) en la
 * configuración del pool usada por el driver adapter de Prisma.
 * Compartido por la app (src/lib/prisma.ts) y el seed (prisma/seed.ts).
 */
export function poolConfigFromEnv(): PoolConfig {
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    throw new Error(
      "DATABASE_URL no está definida. Copia .env.example a .env y configúrala.",
    );
  }

  const url = new URL(raw);
  if (!["mysql:", "mariadb:"].includes(url.protocol)) {
    throw new Error("DATABASE_URL debe comenzar con mysql://");
  }

  // En serverless (Vercel) cada instancia abre su propio pool: se mantiene
  // pequeño para no agotar el límite de conexiones de MySQL (Railway).
  const poolSize = Number(process.env.DB_POOL_SIZE);

  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    connectionLimit: Number.isInteger(poolSize) && poolSize > 0 ? poolSize : 3,
    connectTimeout: 10_000,
    // Cierra conexiones inactivas antes de que el proxy de Railway las corte.
    idleTimeout: 60,
    // MySQL 8 usa caching_sha2_password; sin SSL local se requiere
    // obtener la clave pública del servidor.
    allowPublicKeyRetrieval: true,
  };
}
