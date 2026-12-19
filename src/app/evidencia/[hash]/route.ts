import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/courses";
import { UPLOADS } from "@/lib/evidence";

const MIME: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".pdf": "application/pdf",
};

export async function GET(_req: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  if (!/^[0-9a-f]{64}$/.test(hash)) return new Response("Hash inválido", { status: 400 });
  const m = await db.milestone.findFirst({ where: { evidenceHash: hash } });
  if (!m?.evidencePath) return new Response("No encontrado", { status: 404 });
  try {
    // basename: nunca salimos de uploads/ aunque el valor en BD cambie.
    const file = await readFile(path.join(UPLOADS, path.basename(m.evidencePath)));
    const type = MIME[path.extname(m.evidencePath).toLowerCase()] ?? "application/octet-stream";
    return new Response(file, { headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("Archivo no disponible", { status: 404 });
  }
}
