import { NextResponse } from "next/server";
import { askClaude } from "@/lib/ai";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { reference, titre, resume, exigences } = await req.json();
    const prompt = [
      `Voici un texte réglementaire marocain à analyser pour un responsable QHSE.`,
      `Référence : ${reference}`,
      `Titre : ${titre}`,
      `Résumé technique : ${resume}`,
      `Exigences connues :`,
      ...(exigences ?? []).map((e: string) => `- ${e}`),
      ``,
      `Produis une analyse structurée et concise en français :`,
      `1. Synthèse en langage clair (2-3 phrases).`,
      `2. Obligations concrètes pour l'exploitant (liste courte).`,
      `3. Impact opérationnel et points de vigilance pour une évaluation de conformité.`,
    ].join("\n");

    const resumeIA = await askClaude(prompt, { maxTokens: 700 });
    return NextResponse.json({ resume: resumeIA });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Erreur" }, { status: 500 });
  }
}
