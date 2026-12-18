import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Google Calendar de Nicanor, con llamadas directas a la API (sin SDK), igual
 * que Sinapsis /agenda. Nicanor conecta su cuenta una vez desde /admin
 * (/admin/google/conectar); el refresh token queda en la tabla `integraciones`
 * de Supabase y desde ahí se piden access tokens cuando hacen falta.
 *
 * Variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET y, opcional,
 * GOOGLE_CALENDAR_ID (por defecto "primary").
 */

const CLAVE_TOKEN = "google_calendar_refresh_token";
/** Leer disponibilidad y crear citas. Google manda la invitación con Meet a la persona. */
export const SCOPE_CALENDAR =
  "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly";
/** Marca de las citas creadas desde la web (para contarlas por día). */
const ORIGEN = "nicanor-web";

const calendarId = () => encodeURIComponent(process.env.GOOGLE_CALENDAR_ID || "primary");

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function googleConfigurado(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SECRET_KEY,
  );
}

export async function guardarRefreshToken(token: string) {
  const { error } = await db()
    .from("integraciones")
    .upsert({ clave: CLAVE_TOKEN, valor: token, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

async function leerRefreshToken(): Promise<string | null> {
  const { data } = await db().from("integraciones").select("valor").eq("clave", CLAVE_TOKEN).maybeSingle();
  return (data as { valor?: string } | null)?.valor ?? null;
}

/** Cambia el código del callback de OAuth por tokens (incluye el refresh token). */
export async function canjearCodigo(code: string, redirectUri: string) {
  const respuesta = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  const datos = (await respuesta.json()) as { refresh_token?: string; error?: string };
  if (!respuesta.ok) throw new Error(datos.error ?? `Google respondió ${respuesta.status}`);
  return datos;
}

async function accessToken(): Promise<string | null> {
  if (!googleConfigurado()) return null;
  const refresh = await leerRefreshToken().catch(() => null);
  if (!refresh) return null;
  const respuesta = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!respuesta.ok) {
    console.error("Google no renovó el token:", respuesta.status, await respuesta.text());
    return null;
  }
  return ((await respuesta.json()) as { access_token: string }).access_token;
}

/** Correo de la cuenta conectada (el id del calendario principal), o null si no está conectado. */
export async function correoDeLaCuenta(): Promise<string | null> {
  const token = await accessToken();
  if (!token) return null;
  const respuesta = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!respuesta.ok) return null;
  return ((await respuesta.json()) as { id?: string }).id ?? null;
}

export interface Intervalo {
  inicio: Date;
  fin: Date;
}

export interface EstadoCalendario {
  ocupado: Intervalo[];
  /** Inicio de cada cita ya creada desde la web (para el máximo por día). */
  citas: Date[];
}

/** Bloques ocupados del calendario y citas de la web entre dos fechas. Null si no está conectado. */
export async function leerCalendario(desde: Date, hasta: Date): Promise<EstadoCalendario | null> {
  const token = await accessToken();
  if (!token) return null;
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  const [libre, eventos] = await Promise.all([
    fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
      method: "POST",
      headers,
      body: JSON.stringify({
        timeMin: desde.toISOString(),
        timeMax: hasta.toISOString(),
        items: [{ id: decodeURIComponent(calendarId()) }],
      }),
      cache: "no-store",
    }),
    fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId()}/events?` +
        new URLSearchParams({
          timeMin: desde.toISOString(),
          timeMax: hasta.toISOString(),
          singleEvents: "true",
          privateExtendedProperty: `origen=${ORIGEN}`,
          maxResults: "250",
        }),
      { headers, cache: "no-store" },
    ),
  ]);
  if (!libre.ok || !eventos.ok) {
    console.error("Error leyendo Google Calendar:", libre.status, eventos.status);
    return null;
  }

  const datosLibre = (await libre.json()) as {
    calendars: Record<string, { busy: { start: string; end: string }[] }>;
  };
  const ocupado = Object.values(datosLibre.calendars).flatMap((c) =>
    c.busy.map((b) => ({ inicio: new Date(b.start), fin: new Date(b.end) })),
  );
  const datosEventos = (await eventos.json()) as {
    items?: { status?: string; start?: { dateTime?: string } }[];
  };
  const citas = (datosEventos.items ?? [])
    .filter((e) => e.status !== "cancelled" && e.start?.dateTime)
    .map((e) => new Date(e.start!.dateTime!));
  return { ocupado, citas };
}

interface NuevaCita {
  inicio: Date;
  fin: Date;
  nombre: string;
  email: string;
  whatsapp: string;
  detalle: string;
  leadId: string;
}

/** Crea la cita con link de Google Meet e invita a la persona por correo (Google manda la invitación). */
export async function crearCita(cita: NuevaCita): Promise<{ ok: true; meet?: string } | { ok: false }> {
  const token = await accessToken();
  if (!token) return { ok: false };
  const respuesta = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId()}/events?conferenceDataVersion=1&sendUpdates=all`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: `Orientación gratuita · ${cita.nombre}`,
        description: `Agendada desde nicanoralvarezpsicologo.vercel.app\n\nWhatsApp: ${cita.whatsapp}\nCorreo: ${cita.email}\n\n${cita.detalle}`,
        start: { dateTime: cita.inicio.toISOString() },
        end: { dateTime: cita.fin.toISOString() },
        attendees: [{ email: cita.email, displayName: cita.nombre }],
        conferenceData: { createRequest: { requestId: cita.leadId, conferenceSolutionKey: { type: "hangoutsMeet" } } },
        extendedProperties: { private: { origen: ORIGEN, lead: cita.leadId } },
        reminders: { useDefault: true },
      }),
      cache: "no-store",
    },
  );
  if (!respuesta.ok) {
    console.error("Google no creó la cita:", respuesta.status, await respuesta.text());
    return { ok: false };
  }
  const evento = (await respuesta.json()) as { hangoutLink?: string };
  return { ok: true, meet: evento.hangoutLink };
}
