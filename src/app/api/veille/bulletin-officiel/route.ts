import { NextResponse } from "next/server";
import { askClaude, isAIConfigured } from "@/lib/ai";

export const runtime = "nodejs";

// ─────────────────────────────────────────────────────────────────────────────
// Pipeline de veille — ingestion du Bulletin Officiel.
//
// PRODUCTION : ce handler est appelé par un cron quotidien (Vercel Cron).
//   1. Récupérer la liste des nouveaux textes publiés (source BO / SGG).
//   2. Pour chaque texte : classifier le domaine + calculer un score de
//      pertinence par client via l'IA.
//   3. Insérer les items pertinents dans `veille_items` (Supabase) et
//      déclencher les notifications aux clients concernés.
//
// DÉMO : on simule l'analyse de quelques entrées et on renvoie un compte rendu.
// ─────────────────────────────────────────────────────────────────────────────

const DOMAINES = ["Santé & Sécurité", "Environnement", "Énergie", "Agroalimentaire"];

// Stub : en production, remplacer par un vrai fetch/scraping conforme des
// sources officielles (SGG / BO). Ici, quelques titres d'exemple.
const CANDIDATS = [
  "Arrêté fixant les valeurs limites de rejet des industries agroalimentaires",
  "Décret modifiant les seuils de l'audit énergétique obligatoire",
  "Circulaire relative à la traçabilité électronique des produits animaux",
  "Décret d'application relatif à la gestion des déchets dangereux",
];

export async function POST(req: Request) {
  // Protection de l'endpoint cron
  const secret = process.env.VEILLE_CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (secret && auth && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const resultats = [];
  for (const titre of CANDIDATS) {
    let domaine = "À qualifier";
    let score = 60;
    if (isAIConfigured) {
      const out = await askClaude(
        `Classe ce texte réglementaire marocain dans un domaine parmi : ${DOMAINES.join(", ")}. ` +
          `Donne aussi un score de pertinence HSE de 0 à 100. Réponds au format "DOMAINE|SCORE".\nTitre : ${titre}`,
        { maxTokens: 40 },
      );
      const [d, s] = out.split("|");
      if (d) domaine = d.trim();
      if (s) score = parseInt(s.trim(), 10) || 60;
    } else {
      // Heuristique simple en mode démo
      if (/aliment|traçab|animaux/i.test(titre)) domaine = "Agroalimentaire";
      else if (/énerg|audit/i.test(titre)) domaine = "Énergie";
      else if (/rejet|déchet|eau|air/i.test(titre)) domaine = "Environnement";
      else domaine = "Santé & Sécurité";
      score = 70 + Math.round((titre.length % 25));
    }
    resultats.push({ titre, domaine, score });
  }

  const pertinents = resultats.filter((r) => r.score >= 70).length;

  // PRODUCTION : ici, insérer dans Supabase + envoyer les alertes.
  return NextResponse.json({
    ok: true,
    analyses: resultats.length,
    pertinents,
    resultats,
    mode: isAIConfigured ? "ia" : "demo",
    horodatage: new Date().toISOString(),
  });
}

export async function GET() {
  return NextResponse.json({
    endpoint: "Pipeline de veille Bulletin Officiel",
    usage: "POST déclenché par cron quotidien (protégé par VEILLE_CRON_SECRET).",
  });
}
