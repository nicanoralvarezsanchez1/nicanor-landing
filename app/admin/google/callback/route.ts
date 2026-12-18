import { NextResponse, type NextRequest } from "next/server";
import { canjearCodigo, guardarRefreshToken } from "@/lib/google/calendar";

// Paso 2 de la conexión con Google Calendar: Google vuelve aquí con un
// código; se cambia por el refresh token y se guarda en `integraciones`.
export async function GET(request: NextRequest) {
  const volver = (estado: string) => {
    const respuesta = NextResponse.redirect(new URL(`/admin?google=${estado}`, request.url));
    respuesta.cookies.delete({ name: "google_oauth_state", path: "/admin/google" });
    return respuesta;
  };

  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  if (!code || !state || state !== request.cookies.get("google_oauth_state")?.value) return volver("error");

  try {
    const redirectUri = new URL("/admin/google/callback", request.url).toString();
    const tokens = await canjearCodigo(code, redirectUri);
    if (!tokens.refresh_token) return volver("sin-token");
    await guardarRefreshToken(tokens.refresh_token);
    return volver("conectado");
  } catch (error) {
    console.error("No se pudo conectar Google Calendar:", error);
    return volver("error");
  }
}
