import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Signale quelles intégrations sont configurées (booléens uniquement, aucun secret exposé).
export async function GET() {
  return NextResponse.json({
    supabase: !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabaseService: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    ia: !!process.env.ANTHROPIC_API_KEY,
    iaModel: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5",
    email: !!process.env.RESEND_API_KEY,
    veilleCron: !!process.env.VEILLE_CRON_SECRET,
    horodatage: new Date().toISOString(),
  });
}
