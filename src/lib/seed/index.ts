import type {
  Organisation,
  Site,
  Utilisateur,
  Evaluation,
  Action,
  VeilleItem,
  Notification,
} from "@/lib/types";
import { TEXTES as TEXTES_BASE } from "./textes";
import { TEXTES_EXTRA } from "./textes-extra";

export const TEXTES = [...TEXTES_BASE, ...TEXTES_EXTRA];

// ─── ORGANISATIONS (clients / tenants) ──────────────────────────────────────
export const ORGANISATIONS: Organisation[] = [
  {
    id: "org-acme",
    nom: "Atlas Food Industries",
    secteur: "Agroalimentaire",
    ville: "Casablanca",
    offre: "Advance",
    logoCouleur: "#E8791E",
  },
  {
    id: "org-green",
    nom: "GreenEnergy Maroc",
    secteur: "Énergie",
    ville: "Rabat",
    offre: "Advance",
    logoCouleur: "#8EC73A",
  },
];

// ─── SITES (multi-sites) ─────────────────────────────────────────────────────
export const SITES: Site[] = [
  { id: "site-acme-cas", orgId: "org-acme", nom: "Usine Casablanca", ville: "Casablanca", effectif: 240, activite: "Transformation" },
  { id: "site-acme-ken", orgId: "org-acme", nom: "Usine Kénitra", ville: "Kénitra", effectif: 120, activite: "Conditionnement" },
  { id: "site-acme-log", orgId: "org-acme", nom: "Plateforme logistique", ville: "Berrechid", effectif: 60, activite: "Logistique / froid" },
  { id: "site-green-noor", orgId: "org-green", nom: "Centrale Noor", ville: "Ouarzazate", effectif: 90, activite: "Production solaire" },
  { id: "site-green-parc", orgId: "org-green", nom: "Parc éolien Tarfaya", ville: "Tarfaya", effectif: 45, activite: "Production éolienne" },
];

// ─── UTILISATEURS (3 rôles) ─────────────────────────────────────────────────
export const UTILISATEURS: Utilisateur[] = [
  {
    id: "usr-admin",
    nom: "Admin Provideff",
    email: "admin@provideff.com",
    role: "admin",
    orgId: null,
    fonction: "Administrateur plateforme",
    avatarCouleur: "#1A1F2E",
  },
  {
    id: "usr-gest-acme",
    nom: "Salma Bennani",
    email: "gestionnaire@atlasfood.ma",
    role: "gestionnaire",
    orgId: "org-acme",
    fonction: "Responsable QHSE",
    avatarCouleur: "#E8791E",
  },
  {
    id: "usr-client-acme",
    nom: "Youssef Amrani",
    email: "client@atlasfood.ma",
    role: "client",
    orgId: "org-acme",
    fonction: "Chef de site — Kénitra",
    avatarCouleur: "#6ba428",
  },
  {
    id: "usr-gest-green",
    nom: "Karim Idrissi",
    email: "gestionnaire@greenenergy.ma",
    role: "gestionnaire",
    orgId: "org-green",
    fonction: "Responsable conformité",
    avatarCouleur: "#8EC73A",
  },
];

const today = "2026-08-02";

// ─── ÉVALUATIONS DE CONFORMITÉ (exigence par exigence) ──────────────────────
// Générées pour donner un tableau de bord réaliste. On couvre l'org agroalimentaire.
function genEvaluations(): Evaluation[] {
  const statuts = [
    "Conforme",
    "Conforme",
    "Conforme",
    "Partiellement conforme",
    "Non conforme",
    "À évaluer",
    "Non applicable",
  ] as const;
  const foodTextes = TEXTES.filter(
    (t) => t.domaine === "Agroalimentaire" || t.domaine === "Santé & Sécurité" || t.domaine === "Environnement",
  );
  const evals: Evaluation[] = [];
  let i = 0;
  for (const site of SITES.filter((s) => s.orgId === "org-acme")) {
    for (const texte of foodTextes) {
      for (const ex of texte.exigences) {
        const statut = statuts[i % statuts.length];
        evals.push({
          id: `eval-${site.id}-${ex.id}`,
          orgId: "org-acme",
          siteId: site.id,
          exigenceId: ex.id,
          texteId: texte.id,
          statut,
          preuve:
            statut === "Conforme"
              ? "Procédure documentée + enregistrement disponible"
              : statut === "Partiellement conforme"
                ? "Mesures partielles en place, formalisation à compléter"
                : "",
          commentaire: "",
          evaluePar: "usr-gest-acme",
          dateEvaluation: today,
        });
        i++;
      }
    }
  }
  return evals;
}

export const EVALUATIONS: Evaluation[] = genEvaluations();

// ─── PLAN D'ACTIONS ──────────────────────────────────────────────────────────
export const ACTIONS: Action[] = [
  {
    id: "act-01",
    orgId: "org-acme",
    siteId: "site-acme-cas",
    exigenceId: "ex-food-01-1",
    texteId: "txt-food-01",
    titre: "Mettre à jour le plan HACCP de la ligne 2",
    description:
      "Réviser l'analyse des dangers de la ligne de conditionnement 2 suite au nouvel équipement et former les opérateurs.",
    responsable: "Salma Bennani",
    priorite: "Haute",
    statut: "En cours",
    echeance: "2026-08-20",
    avancement: 45,
  },
  {
    id: "act-02",
    orgId: "org-acme",
    siteId: "site-acme-log",
    exigenceId: "ex-food-02-2",
    texteId: "txt-food-02",
    titre: "Installer un enregistreur de température chambre froide C3",
    description:
      "Non-conformité chaîne du froid : la chambre C3 ne dispose pas d'enregistrement continu de température.",
    responsable: "Youssef Amrani",
    priorite: "Critique",
    statut: "En retard",
    echeance: "2026-07-25",
    avancement: 20,
  },
  {
    id: "act-03",
    orgId: "org-acme",
    siteId: "site-acme-ken",
    exigenceId: "ex-env-03-1",
    texteId: "txt-env-03",
    titre: "Créer le registre des déchets dangereux",
    description:
      "Mettre en place le registre de suivi des déchets dangereux et contractualiser avec un prestataire autorisé.",
    responsable: "Youssef Amrani",
    priorite: "Moyenne",
    statut: "À faire",
    echeance: "2026-09-15",
    avancement: 0,
  },
  {
    id: "act-04",
    orgId: "org-acme",
    siteId: "site-acme-cas",
    exigenceId: "ex-sst-02-1",
    texteId: "txt-sst-02",
    titre: "Formaliser le comité de sécurité et d'hygiène",
    description:
      "Constituer officiellement le CSH (site > 50 salariés), désigner les membres et planifier les réunions trimestrielles.",
    responsable: "Salma Bennani",
    priorite: "Haute",
    statut: "En cours",
    echeance: "2026-08-30",
    avancement: 60,
  },
  {
    id: "act-05",
    orgId: "org-acme",
    siteId: "site-acme-cas",
    exigenceId: "ex-food-01-3",
    texteId: "txt-food-01",
    titre: "Renouveler l'agrément sanitaire ONSSA",
    description:
      "Préparer le dossier de renouvellement de l'agrément sanitaire de l'établissement de Casablanca.",
    responsable: "Salma Bennani",
    priorite: "Critique",
    statut: "Terminée",
    echeance: "2026-06-30",
    avancement: 100,
  },
];

// ─── VEILLE — flux Bulletin Officiel ────────────────────────────────────────
export const VEILLE: VeilleItem[] = [
  {
    id: "veille-01",
    reference: "Arrêté n° 1424-26",
    titre:
      "Valeurs limites de rejet dans les eaux — secteur agroalimentaire",
    domaine: "Environnement",
    sourceBO: "BO n° 7420",
    dateDetection: "2026-07-30",
    url: "https://www.sgg.gov.ma/",
    statut: "Nouveau",
    scoreIA: 92,
    resumeIA:
      "Nouvel arrêté fixant des valeurs limites spécifiques de rejet pour les industries agroalimentaires. Impact fort pour les sites disposant de stations de prétraitement. À rattacher à la Loi 36-15.",
  },
  {
    id: "veille-02",
    reference: "Décret n° 2-26-118",
    titre: "Révision des seuils d'audit énergétique obligatoire",
    domaine: "Énergie",
    sourceBO: "BO n° 7418",
    dateDetection: "2026-07-28",
    url: "https://www.sgg.gov.ma/",
    statut: "Qualifié",
    scoreIA: 84,
    resumeIA:
      "Abaissement des seuils de consommation déclenchant l'audit énergétique obligatoire. Modifie le décret 2-13-874. Concerne davantage d'établissements industriels.",
  },
  {
    id: "veille-03",
    reference: "Circulaire ONSSA n° 08-26",
    titre: "Nouvelles modalités de traçabilité électronique",
    domaine: "Agroalimentaire",
    sourceBO: "BO n° 7415",
    dateDetection: "2026-07-22",
    url: "https://www.onssa.gov.ma/",
    statut: "Nouveau",
    scoreIA: 88,
    resumeIA:
      "L'ONSSA introduit des exigences de traçabilité électronique renforcée pour les produits d'origine animale. Nécessitera une mise à jour des systèmes de traçabilité des clients food.",
  },
  {
    id: "veille-04",
    reference: "Communiqué — projet de loi",
    titre: "Projet de révision du Code du travail (volet SST)",
    domaine: "À qualifier",
    sourceBO: "—",
    dateDetection: "2026-07-18",
    url: "https://www.sgg.gov.ma/",
    statut: "Nouveau",
    scoreIA: 61,
    resumeIA:
      "Projet en discussion, non encore publié au BO. Pourrait renforcer les obligations de prévention. À surveiller, pas d'action requise à ce stade.",
  },
];

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────────
export const NOTIFICATIONS: Notification[] = [
  {
    id: "notif-01",
    orgId: "org-acme",
    type: "Nouveau texte",
    titre: "Nouveau texte applicable détecté",
    message:
      "Arrêté n° 1424-26 (valeurs limites de rejet — agroalimentaire) vous concerne. Score de pertinence 92%.",
    date: "2026-07-30",
    lu: false,
  },
  {
    id: "notif-02",
    orgId: "org-acme",
    type: "Échéance action",
    titre: "Action en retard",
    message:
      "« Installer un enregistreur de température chambre froide C3 » a dépassé son échéance (25/07/2026).",
    date: "2026-07-26",
    lu: false,
  },
  {
    id: "notif-03",
    orgId: "org-acme",
    type: "Non-conformité",
    titre: "Non-conformité ouverte",
    message:
      "Une non-conformité est ouverte sur l'exigence Art. 11 (chaîne du froid) — site Plateforme logistique.",
    date: "2026-07-24",
    lu: true,
  },
];
