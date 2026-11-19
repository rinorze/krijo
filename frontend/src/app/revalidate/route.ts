import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";

// Called by the API when the owner publishes page text or changes public settings.
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = request.headers.get("x-revalidate-secret") ?? "";
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ ok: false }, { status: 401 });
  revalidateTag("content", { expire: 0 });
  return Response.json({ ok: true });
}
