import type { TexteReglementaire } from "@/lib/types";

// Textes réglementaires supplémentaires (démo) — élargit la couverture des 4 domaines.

export const TEXTES_EXTRA: TexteReglementaire[] = [
  // ─── SANTÉ & SÉCURITÉ ──────────────────────────────────────────────────────
  {
    id: "txt-sst-05",
    reference: "Décret n° 2-12-431",
    titre: "Conditions d'utilisation des appareils et équipements de travail",
    domaine: "Santé & Sécurité",
    sousDomaine: "Équipements de travail",
    theme: "Sécurité des machines",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2013-01-10",
    sourceBO: "BO n° 6128",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Fixe les prescriptions de sécurité relatives à la conception, l'installation et l'utilisation des machines et appareils de levage, ainsi que les vérifications périodiques obligatoires.",
    exigences: [
      { id: "ex-sst-05-1", texteId: "txt-sst-05", numero: "Art. 6", intitule: "Vérification périodique des appareils de levage", detail: "Les appareils et accessoires de levage font l'objet de vérifications périodiques par un organisme agréé, avec tenue d'un registre de sécurité." },
      { id: "ex-sst-05-2", texteId: "txt-sst-05", numero: "Art. 12", intitule: "Protecteurs et dispositifs d'arrêt d'urgence", detail: "Les machines sont équipées de protecteurs et de dispositifs d'arrêt d'urgence accessibles et maintenus en état." },
    ],
    motsCles: ["machines", "levage", "vérification", "registre de sécurité", "EPI"],
  },
  {
    id: "txt-sst-06",
    reference: "Arrêté n° 3126-13",
    titre: "Prévention des risques liés au bruit en milieu de travail",
    domaine: "Santé & Sécurité",
    sousDomaine: "Risques physiques",
    theme: "Bruit",
    type: "Arrêté",
    statut: "En vigueur",
    datePublication: "2013-11-04",
    sourceBO: "BO n° 6212",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Définit les valeurs limites d'exposition au bruit, les obligations de mesurage, d'information et de fourniture de protections auditives lorsque les seuils sont dépassés.",
    exigences: [
      { id: "ex-sst-06-1", texteId: "txt-sst-06", numero: "Art. 3", intitule: "Mesurage de l'exposition au bruit", detail: "L'employeur évalue et, si nécessaire, mesure le niveau de bruit auquel les salariés sont exposés." },
      { id: "ex-sst-06-2", texteId: "txt-sst-06", numero: "Art. 7", intitule: "Protections auditives au-delà des seuils", detail: "Au-delà des valeurs d'exposition, des protecteurs auditifs individuels adaptés sont fournis et leur port contrôlé." },
    ],
    motsCles: ["bruit", "exposition", "protection auditive", "mesurage"],
  },

  // ─── ENVIRONNEMENT ─────────────────────────────────────────────────────────
  {
    id: "txt-env-06",
    reference: "Loi n° 11-03",
    titre: "Protection et mise en valeur de l'environnement",
    domaine: "Environnement",
    sousDomaine: "Cadre général",
    theme: "Protection de l'environnement",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2003-06-19",
    sourceBO: "BO n° 5118",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Loi cadre posant les principes de protection de l'environnement contre toute forme de pollution et de nuisance, et les obligations générales des installations vis-à-vis des milieux naturels.",
    exigences: [
      { id: "ex-env-06-1", texteId: "txt-env-06", numero: "Art. 8", intitule: "Réduction des rejets et nuisances", detail: "Les installations prennent les mesures nécessaires pour réduire les émissions, rejets et nuisances à la source." },
    ],
    motsCles: ["environnement", "pollution", "nuisances", "installations"],
  },
  {
    id: "txt-env-07",
    reference: "Loi n° 77-15",
    titre: "Interdiction des sacs en matières plastiques (Zéro Mika)",
    domaine: "Environnement",
    sousDomaine: "Déchets",
    theme: "Plastiques",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2015-12-10",
    sourceBO: "BO n° 6422",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Interdit la fabrication, l'importation, la commercialisation et l'utilisation des sacs en plastique, avec sanctions à la clé. Concerne les emballages et la distribution.",
    exigences: [
      { id: "ex-env-07-1", texteId: "txt-env-07", numero: "Art. 2", intitule: "Interdiction des sacs plastiques", detail: "La production, l'importation et l'usage des sacs en plastique sont interdits, sous réserve des exceptions prévues." },
    ],
    motsCles: ["plastique", "zéro mika", "emballage", "interdiction"],
  },
  {
    id: "txt-env-08",
    reference: "Décret n° 2-09-139",
    titre: "Gestion des déchets médicaux et pharmaceutiques",
    domaine: "Environnement",
    sousDomaine: "Déchets",
    theme: "Déchets spéciaux",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2009-07-21",
    sourceBO: "BO n° 5744",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Encadre le tri, le conditionnement, le stockage, le transport et l'élimination des déchets médicaux et pharmaceutiques, avec traçabilité obligatoire.",
    exigences: [
      { id: "ex-env-08-1", texteId: "txt-env-08", numero: "Art. 5", intitule: "Tri à la source et conditionnement", detail: "Les déchets médicaux sont triés à la source et conditionnés dans des contenants conformes selon leur catégorie de risque." },
    ],
    motsCles: ["déchets médicaux", "tri", "traçabilité", "élimination"],
  },

  // ─── ÉNERGIE ───────────────────────────────────────────────────────────────
  {
    id: "txt-ene-04",
    reference: "Loi n° 48-15",
    titre: "Régulation du secteur de l'électricité (ANRE)",
    domaine: "Énergie",
    sousDomaine: "Marché de l'électricité",
    theme: "Régulation",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2016-06-09",
    sourceBO: "BO n° 6480",
    url: "https://www.mem.gov.ma/",
    resumeTechnique:
      "Crée l'Autorité Nationale de Régulation de l'Électricité (ANRE) et fixe les règles d'accès au réseau électrique national de moyenne, haute et très haute tension.",
    exigences: [
      { id: "ex-ene-04-1", texteId: "txt-ene-04", numero: "Art. 10", intitule: "Accès régulé au réseau", detail: "L'accès au réseau électrique national de transport est régulé par l'ANRE selon des règles transparentes et non discriminatoires." },
    ],
    motsCles: ["ANRE", "électricité", "réseau", "régulation"],
  },
  {
    id: "txt-ene-05",
    reference: "Décret n° 2-13-874 (RTCM)",
    titre: "Règlement thermique de construction au Maroc",
    domaine: "Énergie",
    sousDomaine: "Bâtiment",
    theme: "Performance énergétique du bâtiment",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2014-11-06",
    sourceBO: "BO n° 6306",
    url: "https://www.amee.ma/",
    resumeTechnique:
      "Fixe les exigences minimales de performance thermique des bâtiments neufs (résidentiel et tertiaire) selon les zones climatiques, pour réduire les besoins de chauffage et de climatisation.",
    exigences: [
      { id: "ex-ene-05-1", texteId: "txt-ene-05", numero: "Art. 4", intitule: "Exigences thermiques minimales", detail: "Les bâtiments neufs respectent les besoins thermiques spécifiques maximaux ou les caractéristiques minimales de l'enveloppe selon la zone climatique." },
    ],
    motsCles: ["RTCM", "bâtiment", "isolation", "zones climatiques", "AMEE"],
  },

  // ─── AGROALIMENTAIRE (FOOD) ────────────────────────────────────────────────
  {
    id: "txt-food-04",
    reference: "Loi n° 13-83",
    titre: "Répression des fraudes sur les marchandises",
    domaine: "Agroalimentaire",
    sousDomaine: "Loyauté & fraude",
    theme: "Répression des fraudes",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "1984-10-05",
    sourceBO: "BO n° 3777",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Réprime les tromperies et falsifications sur la nature, la qualité, la composition ou l'origine des marchandises, notamment alimentaires.",
    exigences: [
      { id: "ex-food-04-1", texteId: "txt-food-04", numero: "Art. 1", intitule: "Interdiction de tromperie", detail: "Est interdite toute tromperie sur la nature, l'espèce, l'origine, les qualités substantielles ou la composition des produits." },
    ],
    motsCles: ["fraude", "tromperie", "qualité", "étiquetage"],
  },
  {
    id: "txt-food-05",
    reference: "Décret n° 2-12-389",
    titre: "Étiquetage et information du consommateur — denrées alimentaires",
    domaine: "Agroalimentaire",
    sousDomaine: "Étiquetage",
    theme: "Information du consommateur",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2013-05-27",
    sourceBO: "BO n° 6166",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Fixe les mentions obligatoires de l'étiquetage des denrées (dénomination, liste des ingrédients, allergènes, DLC/DDM, lot, conditions de conservation).",
    exigences: [
      { id: "ex-food-05-1", texteId: "txt-food-05", numero: "Art. 3", intitule: "Mentions obligatoires", detail: "L'étiquette comporte la dénomination de vente, la liste des ingrédients, les allergènes, la date de durabilité et le numéro de lot." },
      { id: "ex-food-05-2", texteId: "txt-food-05", numero: "Art. 9", intitule: "Déclaration des allergènes", detail: "Les substances allergènes présentes sont clairement mises en évidence dans la liste des ingrédients." },
    ],
    motsCles: ["étiquetage", "allergènes", "DLC", "ingrédients", "lot"],
  },
  {
    id: "txt-food-06",
    reference: "Arrêté n° 386-16",
    titre: "Agrément et autorisation sanitaires des établissements",
    domaine: "Agroalimentaire",
    sousDomaine: "Sécurité sanitaire",
    theme: "Agrément sanitaire",
    type: "Arrêté",
    statut: "En vigueur",
    datePublication: "2016-02-04",
    sourceBO: "BO n° 6446",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Précise la liste des activités soumises à agrément ou autorisation sanitaire de l'ONSSA et les conditions à remplir par les établissements du secteur alimentaire.",
    exigences: [
      { id: "ex-food-06-1", texteId: "txt-food-06", numero: "Art. 2", intitule: "Activités soumises à agrément", detail: "Les établissements manipulant des produits d'origine animale sont soumis à agrément sanitaire préalable de l'ONSSA." },
    ],
    motsCles: ["ONSSA", "agrément", "autorisation sanitaire", "produits animaux"],
  },
];
