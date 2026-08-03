import type { Evaluation, StatutConformite } from "@/lib/types";

// Pondération d'un statut dans le score de conformité (0..1), null = exclu du calcul.
export function poidsStatut(statut: StatutConformite): number | null {
  switch (statut) {
    case "Conforme":
      return 1;
    case "Partiellement conforme":
      return 0.5;
    case "Non conforme":
      return 0;
    case "Non applicable":
    case "À évaluer":
      return null; // hors calcul
  }
}

export interface ScoreResult {
  score: number; // 0..100
  total: number; // exigences évaluées (hors NA / à évaluer)
  conformes: number;
  partiels: number;
  nonConformes: number;
  nonApplicables: number;
  aEvaluer: number;
  couverture: number; // % d'exigences évaluées
}

export function calculerScore(evals: Evaluation[]): ScoreResult {
  let cumul = 0;
  let base = 0;
  let conformes = 0,
    partiels = 0,
    nonConformes = 0,
    nonApplicables = 0,
    aEvaluer = 0;

  for (const e of evals) {
    switch (e.statut) {
      case "Conforme":
        conformes++;
        break;
      case "Partiellement conforme":
        partiels++;
        break;
      case "Non conforme":
        nonConformes++;
        break;
      case "Non applicable":
        nonApplicables++;
        break;
      case "À évaluer":
        aEvaluer++;
        break;
    }
    const p = poidsStatut(e.statut);
    if (p !== null) {
      cumul += p;
      base += 1;
    }
  }

  const evaluables = evals.length - nonApplicables;
  return {
    score: base > 0 ? Math.round((cumul / base) * 100) : 0,
    total: base,
    conformes,
    partiels,
    nonConformes,
    nonApplicables,
    aEvaluer,
    couverture:
      evaluables > 0 ? Math.round(((base) / evaluables) * 100) : 0,
  };
}

export function couleurScore(score: number): string {
  if (score >= 85) return "#8EC73A"; // vert
  if (score >= 60) return "#E8791E"; // orange
  return "#dc2626"; // rouge
}
