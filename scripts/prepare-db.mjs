/**
 * Prepara la base de datos durante el build en Vercel:
 *   1. prisma migrate deploy  → crea/actualiza las tablas
 *   2. prisma db seed         → carga datos de ejemplo y el administrador
 *
 * Solo actúa cuando el build corre en Vercel (VERCEL=1) o si se fuerza con
 * PREPARE_DB=1, así `npm run build` local no necesita base de datos.
 * Si falla, el build falla: Vercel conserva el deploy anterior y el error
 * queda visible en el log.
 */
import { execSync } from "node:child_process";

const enVercel = process.env.VERCEL === "1";
const forzado = process.env.PREPARE_DB === "1";

if (!enVercel && !forzado) {
  console.log("[prepare-db] Build local: se omiten migraciones y seed.");
  process.exit(0);
}

if (!process.env.DATABASE_URL) {
  console.error("[prepare-db] ✖ Falta la variable DATABASE_URL en Vercel (Settings → Environment Variables).");
  process.exit(1);
}

function run(label, command) {
  console.log(`\n[prepare-db] ▶ ${label}: ${command}`);
  execSync(command, { stdio: "inherit" });
}

run("Migraciones", "npx prisma migrate deploy");
run("Seed", "npx prisma db seed");
console.log("\n[prepare-db] ✔ Base de datos lista.\n");
