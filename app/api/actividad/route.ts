import { mantenerActiva } from "@/lib/leads/store";

export const dynamic = "force-dynamic";

/** La llama Vercel una vez al día (vercel.json) para que Supabase no pause la base por inactividad. */
export async function GET() {
  const ok = await mantenerActiva();
  return new Response(null, { status: ok ? 204 : 503 });
}
