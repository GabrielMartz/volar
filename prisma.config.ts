import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Se lee sin env() para que `prisma generate` (postinstall/build) funcione
    // aunque aún no exista .env; migrate/seed fallarán con un aviso si falta.
    url: process.env.DATABASE_URL,
  },
});
