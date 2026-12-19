"use server";
import { revalidatePath } from "next/cache";
import { getRole } from "@/lib/role";
import { db } from "@/lib/courses";

export async function setVerificado(id: string, value: boolean) {
  if ((await getRole()) !== "fundacion") throw new Error("Solo la fundación puede verificar donantes. Cambia tu perfil a Fundación e inténtalo de nuevo.");
  await db.donor.update({ where: { id }, data: { kycVerified: value } });
  revalidatePath("/fundacion/donantes");
}
