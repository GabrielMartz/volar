import "server-only";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";
import { poolConfigFromEnv } from "@/lib/db-config";

function createPrismaClient() {
  const adapter = new PrismaMariaDb(poolConfigFromEnv());
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

type Client = ReturnType<typeof createPrismaClient>;

// Una única instancia por proceso (y entre recargas HMR en desarrollo).
const globalForPrisma = globalThis as unknown as { prisma?: Client };

function getClient(): Client {
  globalForPrisma.prisma ??= createPrismaClient();
  return globalForPrisma.prisma;
}

/**
 * Cliente de Prisma inicializado de forma perezosa: la conexión solo se
 * configura en el primer uso, así `next build` no requiere DATABASE_URL.
 */
export const prisma = new Proxy({} as Client, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
