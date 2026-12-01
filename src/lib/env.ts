import "server-only";

/** Secreto usado para derivar el hash de los tokens de sesión. */
export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("replace-with")) {
    throw new Error(
      "AUTH_SECRET no está configurado o es demasiado corto (mínimo 32 caracteres).",
    );
  }
  return secret;
}

export const isProduction = process.env.NODE_ENV === "production";
