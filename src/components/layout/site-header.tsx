import { unstable_rethrow } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { MainNav } from "@/components/layout/main-nav";
import { AccountDesktop, AccountMobile } from "@/components/layout/account-links";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";

async function safeSessionUser(): Promise<SessionUser | null> {
  // Si la base de datos falla, la cabecera se muestra como visitante
  // en lugar de romper toda la página.
  try {
    return await getSessionUser();
  } catch (error) {
    unstable_rethrow(error);
    console.error("[cabecera] No se pudo leer la sesión:", error);
    return null;
  }
}

export async function SiteHeader() {
  const user = await safeSessionUser();

  return (
    <header className="sticky top-0 z-40 border-b border-volar-line/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 print:hidden">
      <Container className="relative flex h-16 items-center justify-between gap-4 md:h-18">
        <Logo />
        <MainNav
          accountSlot={<AccountDesktop user={user} />}
          mobileAccountSlot={<AccountMobile user={user} />}
        />
      </Container>
    </header>
  );
}
