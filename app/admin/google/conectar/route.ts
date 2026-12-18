import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { SCOPE_CALENDAR, googleConfigurado } from "@/lib/google/calendar";

// Paso 1 de la conexión con Google Calendar (protegido por el middleware de
// /admin): manda a Nicanor a la pantalla de permisos de Google. El "state" va
// en una cookie para comprobarlo en el callback.
export function GET(request: NextRequest) {
  if (!googleConfigurado()) {
    return NextResponse.redirect(new URL("/admin?google=sin-claves", request.url));
  }
  const state = randomBytes(16).toString("hex");
  const redirectUri = new URL("/admin/google/callback", request.url).toString();
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPE_CALENDAR,
    // offline + consent: para que Google entregue siempre un refresh token.
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();

  const respuesta = NextResponse.redirect(url);
  respuesta.cookies.set("google_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/admin/google",
    maxAge: 600,
  });
  return respuesta;
}
