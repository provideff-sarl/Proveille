// ─── Types métier PRO'VEILLE ────────────────────────────────────────────────

export type Role = "admin" | "gestionnaire" | "client";

export type Domaine =
  | "Santé & Sécurité"
  | "Environnement"
  | "Énergie"
  | "Agroalimentaire";

export type TypeTexte =
  | "Loi"
  | "Décret"
  | "Arrêté"
  | "Circulaire"
  | "Norme"
  | "Convention";

export type StatutTexte = "En vigueur" | "Abrogé" | "Modifié" | "Projet";

export type StatutConformite =
  | "Conforme"
  | "Non conforme"
  | "Partiellement conforme"
  | "Non applicable"
  | "À évaluer";

export type Priorite = "Faible" | "Moyenne" | "Haute" | "Critique";

export type StatutAction =
  | "À faire"
  | "En cours"
  | "En retard"
  | "Terminée"
  | "Annulée";

export interface Organisation {
  id: string;
  nom: string;
  secteur: string;
  ville: string;
  offre: "Basic" | "Advance";
  logoCouleur: string;
}

export interface Site {
  id: string;
  orgId: string;
  nom: string;
  ville: string;
  effectif: number;
  activite: string;
}

export interface Utilisateur {
  id: string;
  nom: string;
  email: string;
  role: Role;
  orgId: string | null; // null = admin Provideff (transverse)
  fonction: string;
  avatarCouleur: string;
}

export interface Exigence {
  id: string;
  texteId: string;
  numero: string; // ex "Art. 12"
  intitule: string;
  detail: string;
}

export interface TexteReglementaire {
  id: string;
  reference: string; // ex "Loi n° 65-99"
  titre: string;
  domaine: Domaine;
  sousDomaine: string;
  theme: string;
  type: TypeTexte;
  statut: StatutTexte;
  datePublication: string; // ISO
  sourceBO: string; // n° Bulletin Officiel
  url: string;
  resumeTechnique: string;
  resumeIA?: string; // généré par IA
  exigences: Exigence[];
  motsCles: string[];
}

export interface Evaluation {
  id: string;
  orgId: string;
  siteId: string;
  exigenceId: string;
  texteId: string;
  statut: StatutConformite;
  preuve: string; // référence de preuve / commentaire
  commentaire: string;
  evaluePar: string; // userId
  dateEvaluation: string; // ISO
}

export interface Action {
  id: string;
  orgId: string;
  siteId: string;
  exigenceId: string | null;
  texteId: string | null;
  titre: string;
  description: string;
  responsable: string;
  priorite: Priorite;
  statut: StatutAction;
  echeance: string; // ISO
  avancement: number; // 0-100
}

export interface VeilleItem {
  id: string;
  reference: string;
  titre: string;
  domaine: Domaine | "À qualifier";
  sourceBO: string;
  dateDetection: string; // ISO
  url: string;
  statut: "Nouveau" | "Qualifié" | "Intégré" | "Écarté";
  scoreIA: number; // pertinence 0-100
  resumeIA: string;
}

export interface Notification {
  id: string;
  orgId: string | null;
  type: "Nouveau texte" | "Échéance action" | "Non-conformité" | "Système";
  titre: string;
  message: string;
  date: string; // ISO
  lu: boolean;
}
