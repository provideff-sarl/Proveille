import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Envoi d'alerte email (Resend). En mode démo (pas de clé), on simule.
export async function POST(req: Request) {
  try {
    const { to, sujet, message } = await req.json();
    const key = process.env.RESEND_API_KEY;
    const from = process.env.ALERTS_FROM_EMAIL || "veille@provideff.com";

    if (!key) {
      return NextResponse.json({
        ok: true,
        mode: "demo",
        info: "Email simulé (configurez RESEND_API_KEY pour un envoi réel).",
        to,
        sujet,
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: sujet,
        html: `<div style="font-family:sans-serif;color:#1A1F2E">
          <h2 style="color:#8EC73A">PRO'VEILLE — Alerte réglementaire</h2>
          <p>${message}</p>
          <hr/><small>Provideff · We provide efficiency!</small></div>`,
      }),
    });
    const data = await res.json();
    return NextResponse.json({ ok: res.ok, data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Erreur" }, { status: 500 });
  }
}
