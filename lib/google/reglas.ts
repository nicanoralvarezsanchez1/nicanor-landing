/**
 * Reglas de agenda de la orientación gratuita (solo para quien agenda desde la página).
 * Es lógica pura, sin llamadas a Google: recibe lo ocupado y las citas de la web
 * (que da `leerCalendario` de ./calendar) y devuelve los horarios que se pueden ofrecer.
 * Zona horaria: Lima (UTC-5 todo el año, no tiene horario de verano).
 */
import type { EstadoCalendario, Intervalo } from "./calendar";

const OFFSET_LIMA = "-05:00";
const MIN = 60 * 1000;
const HORA = 60 * MIN;

export const REGLAS = {
  /** Duración de la orientación, en minutos. */
  duracionMin: 15,
  /** Cada cuántos minutos arranca un horario. Igual a la duración: las citas pueden ser continuas. */
  intervaloMin: 15,
  /** Margen entre citas, en minutos (0 = pueden ser seguidas). */
  descansoEntreCitasMin: 0,
  /** Horas de atención por día de la semana (0 = domingo … 6 = sábado). Sin entrada = no se atiende. */
  atencion: {
    1: { desde: "08:00", hasta: "20:00" }, // lunes
    2: { desde: "08:00", hasta: "20:00" }, // martes
    3: { desde: "08:00", hasta: "20:00" }, // miércoles
    4: { desde: "08:00", hasta: "20:00" }, // jueves
    5: { desde: "09:00", hasta: "20:00" }, // viernes (hora de cierre por confirmar)
  } as Record<number, { desde: string; hasta: string }>,
  /** Descansos fijos de todos los días. Otros descansos salen del calendario de Google (bloques ocupados). */
  descansos: [{ desde: "13:00", hasta: "15:00" }],
  /** Hasta cuántos días después de hoy se ofrece (hoy + 3 días). */
  diasHaciaAdelante: 3,
  /** Máximo de orientaciones agendadas desde la web por día. */
  maxPorDia: 7,
  /** Anticipación mínima para reservar, en horas. */
  anticipacionHoras: 3,
};

/** Fecha y hora de Lima ("2026-12-21", "08:00") como instante. */
function instante(dia: string, hhmm: string): Date {
  return new Date(`${dia}T${hhmm}:00${OFFSET_LIMA}`);
}

/** Día de Lima ("YYYY-MM-DD") de un instante. */
export function diaDeLima(fecha: Date): string {
  return new Date(fecha.getTime() - 5 * HORA).toISOString().slice(0, 10);
}

function diaSemanaLima(dia: string): number {
  return new Date(`${dia}T12:00:00${OFFSET_LIMA}`).getUTCDay();
}

function sumarDias(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function seCruzan(a: Intervalo, b: Intervalo): boolean {
  return a.inicio < b.fin && b.inicio < a.fin;
}

/** Rango que conviene pedirle a `leerCalendario` para esta ventana de días. */
export function rangoAConsultar(ahora: Date = new Date()): { desde: Date; hasta: Date } {
  const hoy = diaDeLima(ahora);
  return { desde: instante(hoy, "00:00"), hasta: instante(sumarDias(hoy, REGLAS.diasHaciaAdelante + 1), "00:00") };
}

/**
 * Horarios que se pueden ofrecer, ordenados. `estado` es lo que devuelve `leerCalendario`
 * para `rangoAConsultar()`. Si es null (calendario no conectado) no se ofrece nada.
 */
export function horariosDisponibles(estado: EstadoCalendario | null, ahora: Date = new Date()): Date[] {
  if (!estado) return [];
  const { duracionMin, intervaloMin, descansoEntreCitasMin, anticipacionHoras, maxPorDia, diasHaciaAdelante } = REGLAS;
  const hoy = diaDeLima(ahora);
  const primeraHora = new Date(ahora.getTime() + anticipacionHoras * HORA);
  const margen = descansoEntreCitasMin * MIN;
  const salida: Date[] = [];

  for (let i = 0; i <= diasHaciaAdelante; i++) {
    const dia = sumarDias(hoy, i);
    const horas = REGLAS.atencion[diaSemanaLima(dia)];
    if (!horas) continue;

    const yaAgendadas = estado.citas.filter((c) => diaDeLima(c) === dia).length;
    if (yaAgendadas >= maxPorDia) continue; // día completo

    const bloqueos: Intervalo[] = [
      ...REGLAS.descansos.map((d) => ({ inicio: instante(dia, d.desde), fin: instante(dia, d.hasta) })),
      ...estado.ocupado.map((o) => ({ inicio: new Date(o.inicio.getTime() - margen), fin: new Date(o.fin.getTime() + margen) })),
    ];

    const cierre = instante(dia, horas.hasta);
    for (let t = instante(dia, horas.desde); ; t = new Date(t.getTime() + intervaloMin * MIN)) {
      const fin = new Date(t.getTime() + duracionMin * MIN);
      if (fin > cierre) break;
      if (t < primeraHora) continue;
      if (bloqueos.some((b) => seCruzan({ inicio: t, fin }, b))) continue;
      salida.push(t);
    }
  }
  return salida;
}

/** Comprobación final, justo antes de crear la cita (evita pasarse del máximo o reservar un horario ya tomado). */
export function sePuedeAgendar(inicio: Date, estado: EstadoCalendario | null, ahora: Date = new Date()): boolean {
  const dia = diaDeLima(inicio);
  const hoy = horariosDisponibles(estado, ahora);
  const yaAgendadas = estado?.citas.filter((c) => diaDeLima(c) === dia).length ?? 0;
  return yaAgendadas < REGLAS.maxPorDia && hoy.some((h) => h.getTime() === inicio.getTime());
}
