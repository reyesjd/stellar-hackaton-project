import { cookies } from "next/headers";

export const ROLES = ["fundacion", "organizacion", "donante"] as const;
export type Role = (typeof ROLES)[number];

// Rol mock guardado en la cookie `role` (sin login real, ver ADR-05).
// Sin cookie (o "visitante") no hay rol: modo visitante.
export async function getRole(): Promise<Role | "visitante"> {
  const v = (await cookies()).get("role")?.value;
  return ROLES.find((r) => r === v) ?? "visitante";
}
