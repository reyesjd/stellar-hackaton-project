import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { db?: PrismaClient };
export const db = g.db ?? (g.db = new PrismaClient());

export const TOTAL_COURSES = 3;

// Organización demo única (Ritmo Reciclado).
export const getDemoOrg = () => db.organization.findFirstOrThrow();

// Cursos aprobados por organización (reutilizable por otras unidades).
export async function getOrgCourseProgress() {
  const orgs = await db.organization.findMany({
    include: { progress: { where: { passed: true } } },
    orderBy: { name: "asc" },
  });
  return orgs.map((o) => {
    const dates = o.progress.flatMap((p) => (p.passedAt ? [p.passedAt] : []));
    return {
      id: o.id,
      name: o.name,
      passed: o.progress.length,
      total: TOTAL_COURSES,
      lastPassedAt: dates.length ? new Date(Math.max(...dates.map((d) => +d))) : null,
      sealGrantedAt: o.sealGrantedAt,
    };
  });
}
