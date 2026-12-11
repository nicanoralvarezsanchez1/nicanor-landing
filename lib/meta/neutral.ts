/**
 * Lo que se le manda a Meta va con nombres neutros. Meta bloquea eventos que
 * sugieren datos de salud (así bloqueó "DiagnosticoCompletado"), así que a
 * Meta nunca le llegan palabras como diagnóstico, terapia o consejería, ni las
 * respuestas de la persona (perfil, urgencia, disposición). Solo el nivel.
 */
/**
 * Evento personalizado que solo dice "este prospecto calificó" (aceptó el
 * precio). No lleva nombre, respuestas ni datos de salud: sin parámetros.
 * Sirve para crear una conversión personalizada y optimizar la campaña.
 */
export const EVENTO_CALIFICADO = "ProspectoCalificado";

export function rutaMeta(ruta: string | null | undefined): string {
  return ruta === "diagnostico" ? "test" : "agenda";
}

export function nombreFormularioMeta(ruta: string | null | undefined): string {
  return ruta === "diagnostico" ? "Formulario test" : "Formulario agenda";
}
