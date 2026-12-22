"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin/auth";
import { ESTADOS, type Estado } from "@/lib/leads/opciones";
import { getLead, logEstado, updateLead } from "@/lib/leads/store";

async function exigirSesion() {
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!(await verifyAdminSessionToken(token))) throw new Error("No autorizado");
}

/**
 * Cambia el estado de un contacto. Es un registro interno: a Meta no se le
 * informa lo que pasa en el panel (agendó, asistió, paciente). Meta solo recibe
 * el nivel (calificado, tibio o frío) cuando la persona completa el formulario.
 */
export async function cambiarEstado(leadId: string, estado: Estado) {
  await exigirSesion();
  if (!ESTADOS.includes(estado)) return { ok: false };
  const lead = await getLead(leadId);
  if (!lead || lead.estado === estado) return { ok: true };

  const marcarAgenda = (estado === "agendo" || estado === "asistio" || estado === "paciente") && !lead.agendado_at;
  await updateLead(leadId, { estado, ...(marcarAgenda && { agendado_at: new Date().toISOString() }) });
  await logEstado(leadId, lead.estado, estado);

  revalidatePath("/admin");
  return { ok: true };
}

export async function guardarNota(leadId: string, notas: string) {
  await exigirSesion();
  await updateLead(leadId, { notas: notas.slice(0, 4000) });
  revalidatePath("/admin");
  return { ok: true };
}
