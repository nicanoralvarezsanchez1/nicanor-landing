/**
 * Lo que se le manda a Meta va con nombres neutros. Meta bloquea eventos que
 * sugieren datos de salud (así bloqueó "DiagnosticoCompletado"), así que a
 * Meta nunca le llegan palabras como diagnóstico, terapia o consejería, ni las
 * respuestas de la persona (perfil, urgencia, disposición). Solo el nivel.
 */
export function rutaMeta(ruta: string | null | undefined): string {
  return ruta === "diagnostico" ? "test" : "agenda";
}

export function nombreFormularioMeta(ruta: string | null | undefined): string {
  return ruta === "diagnostico" ? "Formulario test" : "Formulario agenda";
}
