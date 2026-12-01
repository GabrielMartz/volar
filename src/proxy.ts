import { NextResponse, type NextRequest } from "next/server";

// Debe coincidir con SESSION_COOKIE de src/lib/auth/session.ts. No se importa
// para no arrastrar dependencias de servidor (Prisma) al proxy.
const SESSION_COOKIE = "volar_sesion";

/**
 * Comprobación optimista: si no hay cookie de sesión, redirige al login sin
 * renderizar la página. La validación real de la sesión y del rol se hace
 * siempre en el servidor (requireUser / requireAdmin / assertAdmin).
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/mi-cuenta/:path*", "/admin/:path*", "/paquetes/:slug/reservar"],
};
