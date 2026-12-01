import { getDbStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await getDbStatus();
  return Response.json(status, { status: status.ok ? 200 : 503 });
}
