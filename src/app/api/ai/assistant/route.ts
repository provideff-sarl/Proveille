import { NextResponse } from "next/server";
import { askClaude } from "@/lib/ai";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { question, contexte } = await req.json();
    const textesList = (contexte?.textes ?? []).slice(0, 40).join("\n");
    const prompt = [
      `Contexte client : secteur ${contexte?.secteur ?? "non précisé"}.`,
      `Base réglementaire disponible :`,
      textesList,
      ``,
      `Question de l'utilisateur : ${question}`,
      ``,
      `Réponds de façon opérationnelle et concise. Cite les références de textes pertinentes de la base quand c'est utile. Si une évaluation de conformité ou un plan d'action est nécessaire, indique-le.`,
    ].join("\n");

    const reponse = await askClaude(prompt, {
      maxTokens: 800,
      system:
        "Tu es l'assistant conformité de PRO'VEILLE, expert de la réglementation HSE et agroalimentaire marocaine (droit du travail, environnement, énergie, ONSSA). Tu réponds en français, avec rigueur et prudence, en invitant à vérifier les textes officiels pour toute décision.",
    });
    return NextResponse.json({ reponse });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Erreur" }, { status: 500 });
  }
}
