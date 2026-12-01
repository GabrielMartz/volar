import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;

// Hash válido de una contraseña aleatoria: permite comparar aunque el correo
// no exista, para que el tiempo de respuesta no revele qué cuentas existen.
const DUMMY_HASH = "$2b$12$Is705P4n7FleRNNPcIc.aOMpzUgDHI/E2gurE8BDG1kqfkQNzd4ea";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}

export async function verifyPassword(password: string, hash: string | null | undefined): Promise<boolean> {
  const ok = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return Boolean(hash) && ok;
}
