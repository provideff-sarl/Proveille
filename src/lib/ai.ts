// ─── Couche IA (Anthropic) ───────────────────────────────────────────────────
// Utilisée par les routes /api/ai/*. Si ANTHROPIC_API_KEY est absente,
// on renvoie une réponse simulée pour que la démo reste fonctionnelle.

const API_URL = "https://api.anthropic.com/v1/messages";

export const isAIConfigured = !!process.env.ANTHROPIC_API_KEY;

interface AskOptions {
  system?: string;
  maxTokens?: number;
}

export async function askClaude(prompt: string, opts: AskOptions = {}): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

  if (!key) {
    // Mode démo — pas d'appel réseau.
    return simulate(prompt);
  }

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: opts.maxTokens ?? 1024,
      system:
        opts.system ??
        "Tu es un expert en réglementation HSE et agroalimentaire marocaine. Réponds en français, de façon concise, structurée et opérationnelle.",
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Erreur API IA (${res.status}): ${txt}`);
  }
  const data = await res.json();
  return data?.content?.[0]?.text ?? "";
}

function simulate(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("résume") || p.includes("resume") || p.includes("synthèse")) {
    return [
      "**Synthèse (généré en mode démonstration)**",
      "",
      "• Objet : le texte fixe des obligations applicables à l'exploitant.",
      "• Principales exigences : mise en place de procédures documentées, tenue d'enregistrements et contrôles périodiques.",
      "• Impact : nécessite une évaluation de conformité site par site et, le cas échéant, un plan d'action.",
      "",
      "_Configurez ANTHROPIC_API_KEY pour obtenir des résumés réels générés par l'IA._",
    ].join("\n");
  }
  return [
    "Réponse générée en mode démonstration (aucune clé IA configurée).",
    "",
    "D'après les textes de votre base, cette exigence relève de la maîtrise documentaire et du suivi de conformité. Je recommande de vérifier la présence d'une procédure, d'un enregistrement de preuve, puis d'ouvrir une action corrective si nécessaire.",
    "",
    "_Configurez ANTHROPIC_API_KEY dans .env.local pour activer l'assistant IA réel._",
  ].join("\n");
}
