"use server";
import { revalidatePath } from "next/cache";
import { getRole } from "@/lib/role";
import { grantSeal, revokeSeal } from "@/lib/seal";
import { db as prisma } from "@/lib/courses";

async function org(id: string) {
  if ((await getRole()) !== "fundacion") throw new Error("Solo la fundación puede entregar o retirar el sello. Cambia tu rol a Fundación e inténtalo de nuevo.");
  const o = await prisma.organization.findUniqueOrThrow({ where: { id } });
  if (!o.stellarPublicKey) throw new Error("Esta organización aún no tiene una cuenta Stellar configurada para recibir el sello.");
  return o;
}

export async function otorgarSello(id: string) {
  const o = await org(id);
  const passed = await prisma.courseProgress.count({ where: { organizationId: id, passed: true } });
  const total = await prisma.course.count();
  if (passed < total) throw new Error(`La organización solo aprobó ${passed} de ${total} cursos. Debe aprobarlos todos para recibir el sello.`);
  const hash = await grantSeal(o.stellarPublicKey);
  if (hash) await prisma.organization.update({ where: { id }, data: { sealTxHash: hash, sealGrantedAt: new Date() } });
  revalidatePath("/fundacion/sello");
}

export async function revocarSello(id: string) {
  const o = await org(id);
  await revokeSeal(o.stellarPublicKey);
  await prisma.organization.update({ where: { id }, data: { sealTxHash: null, sealGrantedAt: null } });
  revalidatePath("/fundacion/sello");
}
