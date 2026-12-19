"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, getDemoOrg } from "@/lib/courses";
import { formatCop } from "@/lib/trm";

export type NewState = { error: string } | null;

export async function createCampaign(_prev: NewState, form: FormData): Promise<NewState> {
  const org = await getDemoOrg();
  if (!org.sealTxHash) return { error: "Tu organización aún no tiene el Sello Renova. Aprueba los 3 cursos para pedirlo a la fundación." };

  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const goalCop = Number(form.get("goalCop"));
  const titles = form.getAll("mTitle").map((v) => String(v).trim());
  const descs = form.getAll("mDesc").map((v) => String(v).trim());
  const amounts = form.getAll("mAmount").map(Number);

  if (!title || !description) return { error: "Escribe el nombre de la campaña y para qué es el dinero." };
  if (!Number.isInteger(goalCop) || goalCop <= 0) return { error: "La meta debe ser un número entero de pesos, mayor que 0 (sin puntos ni comas)." };
  if (!titles.length) return { error: "Agrega al menos un hito: una compra o actividad en la que usarás el dinero." };
  if (titles.some((t) => !t) || descs.some((d) => !d)) return { error: "Cada hito necesita un nombre y un detalle. Completa los que estén vacíos." };
  if (amounts.some((a) => !Number.isInteger(a) || a <= 0)) return { error: "Cada hito debe costar un número entero de pesos mayor que 0." };
  const sum = amounts.reduce((a, b) => a + b, 0);
  if (sum !== goalCop) return { error: `Los hitos suman ${formatCop(sum)} y la meta es ${formatCop(goalCop)}. Ajusta los montos para que sean iguales.` };

  const c = await db.campaign.create({
    data: {
      organizationId: org.id, title, description, goalCop, status: "draft",
      milestones: { create: titles.map((t, i) => ({ order: i + 1, title: t, description: descs[i], amountCop: amounts[i] })) },
    },
  });
  revalidatePath("/organizacion/campanas");
  redirect(`/organizacion/campanas/${c.id}`);
}
