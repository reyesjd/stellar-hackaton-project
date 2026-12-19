import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const UPLOADS = path.join(process.cwd(), "uploads");
const MAX = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"];

export async function saveEvidence(file: File): Promise<{ path: string; sha256: string }> {
  if (!file.size) throw new Error("Selecciona un archivo.");
  if (file.size > MAX) throw new Error("El archivo supera 5 MB.");
  if (!TYPES.includes(file.type)) throw new Error("Solo se aceptan imágenes (PNG, JPG, WebP, GIF) o PDF.");
  const buf = Buffer.from(await file.arrayBuffer());
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const rel = `${sha256}-${name}`;
  await mkdir(UPLOADS, { recursive: true });
  await writeFile(path.join(UPLOADS, rel), buf);
  return { path: path.join("uploads", rel), sha256 };
}
