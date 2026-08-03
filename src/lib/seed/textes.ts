import type { TexteReglementaire } from "@/lib/types";

// ─────────────────────────────────────────────────────────────────────────────
// BASE RÉGLEMENTAIRE DE DÉMONSTRATION — réglementation marocaine HSE + food.
// Données de test destinées à peupler la plateforme en mode démo.
// En production, ce contenu est géré par l'admin Provideff dans Supabase
// (table `textes` + `exigences`) et enrichi par le pipeline de veille.
// ─────────────────────────────────────────────────────────────────────────────

export const TEXTES: TexteReglementaire[] = [
  // ─── SANTÉ & SÉCURITÉ ──────────────────────────────────────────────────────
  {
    id: "txt-sst-01",
    reference: "Loi n° 65-99",
    titre: "Code du travail — Hygiène et sécurité des salariés",
    domaine: "Santé & Sécurité",
    sousDomaine: "Conditions de travail",
    theme: "Hygiène et sécurité",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2003-09-11",
    sourceBO: "BO n° 5210",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Le Livre II du Code du travail fixe les obligations de l'employeur en matière d'hygiène et de sécurité : locaux de travail salubres, prévention des risques, équipements de protection, propreté et aération. L'employeur doit informer et former les salariés sur les risques liés à leur poste.",
    exigences: [
      {
        id: "ex-sst-01-1",
        texteId: "txt-sst-01",
        numero: "Art. 281",
        intitule: "Maintien des locaux en état de salubrité",
        detail:
          "L'employeur veille à ce que les locaux de travail soient tenus dans un état constant de propreté et présentent les conditions d'hygiène et de salubrité nécessaires à la santé des salariés.",
      },
      {
        id: "ex-sst-01-2",
        texteId: "txt-sst-01",
        numero: "Art. 282",
        intitule: "Prévention des risques et équipements de protection",
        detail:
          "L'employeur doit garantir que les machines, équipements et produits ne portent pas atteinte à la santé des salariés et met à disposition les équipements de protection individuelle appropriés.",
      },
      {
        id: "ex-sst-01-3",
        texteId: "txt-sst-01",
        numero: "Art. 289",
        intitule: "Information et formation à la sécurité",
        detail:
          "L'employeur est tenu d'informer les salariés des dispositions légales relatives à la protection des dangers et d'assurer leur formation en matière de sécurité.",
      },
    ],
    motsCles: ["hygiène", "sécurité", "EPI", "prévention", "salariés"],
  },
  {
    id: "txt-sst-02",
    reference: "Décret n° 2-12-236",
    titre: "Comité de sécurité et d'hygiène (CSH)",
    domaine: "Santé & Sécurité",
    sousDomaine: "Organisation de la prévention",
    theme: "Comité de sécurité et d'hygiène",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2013-07-25",
    sourceBO: "BO n° 6184",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Précise les conditions de constitution et de fonctionnement du comité de sécurité et d'hygiène obligatoire dans les entreprises employant au moins 50 salariés : composition, périodicité des réunions, missions d'analyse des risques et d'enquête après accident.",
    exigences: [
      {
        id: "ex-sst-02-1",
        texteId: "txt-sst-02",
        numero: "Art. 2",
        intitule: "Constitution du CSH ≥ 50 salariés",
        detail:
          "Toute entreprise occupant au moins 50 salariés doit créer un comité de sécurité et d'hygiène présidé par l'employeur ou son représentant.",
      },
      {
        id: "ex-sst-02-2",
        texteId: "txt-sst-02",
        numero: "Art. 5",
        intitule: "Réunions périodiques et rapport annuel",
        detail:
          "Le comité se réunit au moins une fois par trimestre et établit un rapport annuel sur l'évolution des risques professionnels dans l'entreprise.",
      },
    ],
    motsCles: ["CSH", "comité", "50 salariés", "accident", "risques"],
  },
  {
    id: "txt-sst-03",
    reference: "Loi n° 18-12",
    titre: "Réparation des accidents du travail et maladies professionnelles",
    domaine: "Santé & Sécurité",
    sousDomaine: "Accidents du travail",
    theme: "Assurance & réparation",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2014-12-29",
    sourceBO: "BO n° 6328",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Réforme le régime de réparation des accidents du travail et des maladies professionnelles : obligation d'assurance de l'employeur, procédure de déclaration des accidents, indemnisation des victimes et de leurs ayants droit.",
    exigences: [
      {
        id: "ex-sst-03-1",
        texteId: "txt-sst-03",
        numero: "Art. 3",
        intitule: "Obligation d'assurance",
        detail:
          "L'employeur doit souscrire une assurance couvrant la réparation des accidents du travail et maladies professionnelles au bénéfice de ses salariés.",
      },
      {
        id: "ex-sst-03-2",
        texteId: "txt-sst-03",
        numero: "Art. 14",
        intitule: "Déclaration de l'accident sous 48h",
        detail:
          "Tout accident du travail doit être déclaré par l'employeur dans un délai de 48 heures (non compris les jours fériés) à l'entreprise d'assurance.",
      },
    ],
    motsCles: ["accident du travail", "assurance", "déclaration", "indemnisation"],
  },
  {
    id: "txt-sst-04",
    reference: "Arrêté n° 93-08",
    titre: "Médecine du travail — services médicaux inter/intra-entreprises",
    domaine: "Santé & Sécurité",
    sousDomaine: "Santé au travail",
    theme: "Médecine du travail",
    type: "Arrêté",
    statut: "En vigueur",
    datePublication: "2008-06-12",
    sourceBO: "BO n° 5680",
    url: "https://www.mtip.gov.ma/",
    resumeTechnique:
      "Fixe les modalités d'organisation des services de médecine du travail, la périodicité des visites médicales et les obligations de surveillance médicale des salariés exposés à des risques particuliers.",
    exigences: [
      {
        id: "ex-sst-04-1",
        texteId: "txt-sst-04",
        numero: "Art. 4",
        intitule: "Service médical du travail obligatoire",
        detail:
          "Les entreprises industrielles et commerciales occupant au moins 50 salariés doivent disposer d'un service médical du travail, autonome ou interentreprises.",
      },
      {
        id: "ex-sst-04-2",
        texteId: "txt-sst-04",
        numero: "Art. 9",
        intitule: "Visite médicale d'embauche et périodique",
        detail:
          "Chaque salarié bénéficie d'une visite médicale d'embauche puis de visites périodiques dont la fréquence est renforcée pour les postes à risque.",
      },
    ],
    motsCles: ["médecine du travail", "visite médicale", "surveillance", "aptitude"],
  },

  // ─── ENVIRONNEMENT ─────────────────────────────────────────────────────────
  {
    id: "txt-env-01",
    reference: "Loi-cadre n° 99-12",
    titre:
      "Charte nationale de l'environnement et du développement durable",
    domaine: "Environnement",
    sousDomaine: "Cadre général",
    theme: "Développement durable",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2014-03-06",
    sourceBO: "BO n° 6240",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Établit les droits et devoirs en matière de protection de l'environnement, les principes (précaution, prévention, pollueur-payeur, responsabilité) et engage l'État et les acteurs économiques dans une trajectoire de développement durable.",
    exigences: [
      {
        id: "ex-env-01-1",
        texteId: "txt-env-01",
        numero: "Art. 2",
        intitule: "Principe pollueur-payeur",
        detail:
          "Toute personne qui cause un dommage à l'environnement supporte les coûts des mesures de prévention, de réduction et de réparation de la pollution.",
      },
      {
        id: "ex-env-01-2",
        texteId: "txt-env-01",
        numero: "Art. 10",
        intitule: "Intégration environnementale des activités",
        detail:
          "Les unités industrielles intègrent les exigences environnementales dans leurs procédés et adoptent les meilleures techniques disponibles.",
      },
    ],
    motsCles: ["développement durable", "pollueur-payeur", "précaution", "charte"],
  },
  {
    id: "txt-env-02",
    reference: "Loi n° 12-03",
    titre: "Études d'impact sur l'environnement (EIE)",
    domaine: "Environnement",
    sousDomaine: "Évaluation environnementale",
    theme: "Étude d'impact",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2003-06-19",
    sourceBO: "BO n° 5118",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Impose la réalisation d'une étude d'impact environnemental préalable pour les projets susceptibles d'affecter l'environnement, et l'obtention d'une acceptabilité environnementale avant autorisation.",
    exigences: [
      {
        id: "ex-env-02-1",
        texteId: "txt-env-02",
        numero: "Art. 2",
        intitule: "EIE préalable obligatoire",
        detail:
          "Les projets listés en annexe sont soumis à une étude d'impact environnemental préalable à toute décision d'autorisation ou d'approbation.",
      },
      {
        id: "ex-env-02-2",
        texteId: "txt-env-02",
        numero: "Art. 7",
        intitule: "Acceptabilité environnementale",
        detail:
          "L'autorisation du projet est subordonnée à une décision d'acceptabilité environnementale délivrée après avis du comité national ou régional des EIE.",
      },
    ],
    motsCles: ["EIE", "impact", "acceptabilité environnementale", "autorisation"],
  },
  {
    id: "txt-env-03",
    reference: "Loi n° 28-00",
    titre: "Gestion des déchets et leur élimination",
    domaine: "Environnement",
    sousDomaine: "Déchets",
    theme: "Gestion des déchets",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2006-12-07",
    sourceBO: "BO n° 5480",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Encadre la gestion des déchets ménagers, industriels, dangereux et médicaux : classification, obligation de tri, transport, traitement et élimination dans des installations autorisées. Interdit le rejet et l'enfouissement non contrôlés.",
    exigences: [
      {
        id: "ex-env-03-1",
        texteId: "txt-env-03",
        numero: "Art. 22",
        intitule: "Gestion des déchets dangereux",
        detail:
          "Les générateurs de déchets dangereux tiennent un registre et confient leur traitement à des installations spécialement autorisées.",
      },
      {
        id: "ex-env-03-2",
        texteId: "txt-env-03",
        numero: "Art. 42",
        intitule: "Interdiction des décharges sauvages",
        detail:
          "Il est interdit de déposer, jeter ou enfouir des déchets en dehors des lieux et installations désignés à cet effet.",
      },
    ],
    motsCles: ["déchets", "déchets dangereux", "tri", "registre", "élimination"],
  },
  {
    id: "txt-env-04",
    reference: "Loi n° 13-03",
    titre: "Lutte contre la pollution de l'air",
    domaine: "Environnement",
    sousDomaine: "Air & émissions",
    theme: "Qualité de l'air",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2003-06-19",
    sourceBO: "BO n° 5118",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Vise à prévenir et réduire les émissions de polluants atmosphériques. Fixe des valeurs limites d'émission pour les installations fixes et impose des mesures de surveillance et de réduction à la source.",
    exigences: [
      {
        id: "ex-env-04-1",
        texteId: "txt-env-04",
        numero: "Art. 4",
        intitule: "Respect des valeurs limites d'émission",
        detail:
          "Les exploitants d'installations émettrices respectent les valeurs limites d'émission fixées par voie réglementaire et prennent les mesures pour réduire les rejets.",
      },
      {
        id: "ex-env-04-2",
        texteId: "txt-env-04",
        numero: "Art. 7",
        intitule: "Auto-surveillance des rejets atmosphériques",
        detail:
          "Les installations concernées mettent en place une auto-surveillance de leurs émissions et tiennent les résultats à disposition de l'administration.",
      },
    ],
    motsCles: ["pollution de l'air", "émissions", "VLE", "surveillance"],
  },
  {
    id: "txt-env-05",
    reference: "Loi n° 36-15",
    titre: "Loi sur l'eau",
    domaine: "Environnement",
    sousDomaine: "Eau",
    theme: "Gestion et protection de l'eau",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2016-08-10",
    sourceBO: "BO n° 6494",
    url: "https://www.environnement.gov.ma/",
    resumeTechnique:
      "Régit l'utilisation, la gestion et la protection des ressources en eau. Soumet les déversements, écoulements et rejets dans les eaux à autorisation et impose le paiement d'une redevance de déversement.",
    exigences: [
      {
        id: "ex-env-05-1",
        texteId: "txt-env-05",
        numero: "Art. 51",
        intitule: "Autorisation de déversement",
        detail:
          "Tout déversement d'eaux usées dans le milieu naturel est soumis à autorisation préalable de l'agence de bassin hydraulique compétente.",
      },
      {
        id: "ex-env-05-2",
        texteId: "txt-env-05",
        numero: "Art. 52",
        intitule: "Redevance de déversement",
        detail:
          "Les rejets font l'objet d'une redevance calculée en fonction du volume et de la charge polluante déversée.",
      },
    ],
    motsCles: ["eau", "rejets", "déversement", "redevance", "agence de bassin"],
  },

  // ─── ÉNERGIE ───────────────────────────────────────────────────────────────
  {
    id: "txt-ene-01",
    reference: "Loi n° 47-09",
    titre: "Efficacité énergétique",
    domaine: "Énergie",
    sousDomaine: "Maîtrise de l'énergie",
    theme: "Efficacité énergétique",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2011-11-17",
    sourceBO: "BO n° 5990",
    url: "https://www.mem.gov.ma/",
    resumeTechnique:
      "Institue l'obligation d'audit énergétique périodique pour les consommateurs importants d'énergie, la performance énergétique dans le bâtiment et l'étiquetage énergétique des appareils.",
    exigences: [
      {
        id: "ex-ene-01-1",
        texteId: "txt-ene-01",
        numero: "Art. 5",
        intitule: "Audit énergétique obligatoire et périodique",
        detail:
          "Les entreprises dont la consommation dépasse les seuils fixés réalisent un audit énergétique périodique par un organisme agréé.",
      },
      {
        id: "ex-ene-01-2",
        texteId: "txt-ene-01",
        numero: "Art. 3",
        intitule: "Performance énergétique des bâtiments",
        detail:
          "Les nouveaux bâtiments respectent les exigences de performance énergétique fixées par la réglementation thermique.",
      },
    ],
    motsCles: ["efficacité énergétique", "audit énergétique", "bâtiment", "RTCM"],
  },
  {
    id: "txt-ene-02",
    reference: "Loi n° 13-09",
    titre: "Énergies renouvelables",
    domaine: "Énergie",
    sousDomaine: "Production d'énergie",
    theme: "Énergies renouvelables",
    type: "Loi",
    statut: "Modifié",
    datePublication: "2010-03-11",
    sourceBO: "BO n° 5822",
    url: "https://www.mem.gov.ma/",
    resumeTechnique:
      "Ouvre la production d'électricité à partir de sources renouvelables au secteur privé, définit le régime d'autorisation/déclaration et les conditions de raccordement au réseau. Modifiée par la loi 58-15.",
    exigences: [
      {
        id: "ex-ene-02-1",
        texteId: "txt-ene-02",
        numero: "Art. 2",
        intitule: "Régime d'autorisation des installations EnR",
        detail:
          "La réalisation d'une installation de production d'électricité renouvelable est soumise à autorisation ou déclaration selon la puissance installée.",
      },
    ],
    motsCles: ["énergies renouvelables", "électricité", "solaire", "éolien", "autorisation"],
  },
  {
    id: "txt-ene-03",
    reference: "Décret n° 2-13-874",
    titre: "Audit énergétique obligatoire — seuils et modalités",
    domaine: "Énergie",
    sousDomaine: "Maîtrise de l'énergie",
    theme: "Audit énergétique",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2019-03-14",
    sourceBO: "BO n° 6764",
    url: "https://www.mem.gov.ma/",
    resumeTechnique:
      "Fixe les seuils de consommation à partir desquels l'audit énergétique devient obligatoire (industrie et tertiaire), la périodicité (au moins tous les 5 ans) et les conditions d'agrément des auditeurs.",
    exigences: [
      {
        id: "ex-ene-03-1",
        texteId: "txt-ene-03",
        numero: "Art. 2",
        intitule: "Seuils de consommation déclenchant l'audit",
        detail:
          "Les établissements industriels consommant plus de 1 500 tonnes équivalent pétrole/an et les établissements tertiaires au-delà de 500 tep/an sont soumis à l'audit énergétique.",
      },
      {
        id: "ex-ene-03-2",
        texteId: "txt-ene-03",
        numero: "Art. 4",
        intitule: "Périodicité quinquennale",
        detail:
          "L'audit énergétique est renouvelé au moins une fois tous les cinq ans par un auditeur agréé.",
      },
    ],
    motsCles: ["audit énergétique", "tep", "seuils", "agrément", "périodicité"],
  },

  // ─── AGROALIMENTAIRE (FOOD) ────────────────────────────────────────────────
  {
    id: "txt-food-01",
    reference: "Loi n° 28-07",
    titre: "Sécurité sanitaire des produits alimentaires",
    domaine: "Agroalimentaire",
    sousDomaine: "Sécurité sanitaire",
    theme: "Sécurité des aliments",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2010-02-11",
    sourceBO: "BO n° 5822",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Loi de référence sur la sécurité sanitaire des aliments. Impose aux opérateurs la maîtrise des dangers (HACCP), la traçabilité, l'autocontrôle et l'agrément/autorisation sanitaire des établissements par l'ONSSA.",
    exigences: [
      {
        id: "ex-food-01-1",
        texteId: "txt-food-01",
        numero: "Art. 6",
        intitule: "Autocontrôle et système HACCP",
        detail:
          "Les établissements mettent en place un système d'autocontrôle basé sur les principes HACCP pour maîtriser les dangers sanitaires.",
      },
      {
        id: "ex-food-01-2",
        texteId: "txt-food-01",
        numero: "Art. 9",
        intitule: "Traçabilité des produits",
        detail:
          "Les opérateurs assurent la traçabilité des produits alimentaires, des aliments pour animaux et de toute substance destinée à être incorporée.",
      },
      {
        id: "ex-food-01-3",
        texteId: "txt-food-01",
        numero: "Art. 15",
        intitule: "Agrément / autorisation sanitaire",
        detail:
          "Les établissements du secteur alimentaire sont soumis à agrément ou autorisation sanitaire délivrés par l'ONSSA préalablement à l'exercice de l'activité.",
      },
    ],
    motsCles: ["ONSSA", "HACCP", "traçabilité", "agrément sanitaire", "autocontrôle"],
  },
  {
    id: "txt-food-02",
    reference: "Décret n° 2-10-473",
    titre: "Application de la loi 28-07 sur la sécurité sanitaire",
    domaine: "Agroalimentaire",
    sousDomaine: "Sécurité sanitaire",
    theme: "Hygiène des établissements",
    type: "Décret",
    statut: "En vigueur",
    datePublication: "2011-09-06",
    sourceBO: "BO n° 5980",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Précise les conditions générales d'hygiène applicables aux produits alimentaires et aux établissements : locaux, équipements, chaîne du froid, hygiène du personnel et procédures de nettoyage/désinfection.",
    exigences: [
      {
        id: "ex-food-02-1",
        texteId: "txt-food-02",
        numero: "Art. 3",
        intitule: "Conditions d'hygiène des locaux",
        detail:
          "Les locaux de manipulation des denrées sont conçus, construits et entretenus de manière à éviter toute contamination et à permettre un nettoyage efficace.",
      },
      {
        id: "ex-food-02-2",
        texteId: "txt-food-02",
        numero: "Art. 11",
        intitule: "Maîtrise de la chaîne du froid",
        detail:
          "Les denrées périssables sont maintenues aux températures réglementaires tout au long de la conservation, du transport et de la distribution.",
      },
    ],
    motsCles: ["hygiène", "chaîne du froid", "nettoyage", "contamination", "denrées"],
  },
  {
    id: "txt-food-03",
    reference: "Loi n° 25-08",
    titre: "Création de l'Office National de Sécurité Sanitaire (ONSSA)",
    domaine: "Agroalimentaire",
    sousDomaine: "Contrôle officiel",
    theme: "Autorité de contrôle",
    type: "Loi",
    statut: "En vigueur",
    datePublication: "2009-02-05",
    sourceBO: "BO n° 5714",
    url: "https://www.onssa.gov.ma/",
    resumeTechnique:
      "Crée l'ONSSA, établissement public chargé du contrôle sanitaire et phytosanitaire des animaux, végétaux et produits alimentaires, et de l'application de la réglementation sanitaire sur toute la chaîne alimentaire.",
    exigences: [
      {
        id: "ex-food-03-1",
        texteId: "txt-food-03",
        numero: "Art. 2",
        intitule: "Soumission au contrôle officiel de l'ONSSA",
        detail:
          "Les établissements du secteur alimentaire se soumettent aux inspections et contrôles officiels réalisés par les services de l'ONSSA.",
      },
    ],
    motsCles: ["ONSSA", "contrôle officiel", "inspection", "phytosanitaire"],
  },
];
