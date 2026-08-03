# PRO'VEILLE — Plateforme de veille réglementaire HSE & agroalimentaire

> **by Provideff — We provide efficiency!**
> Base réglementaire marocaine (Santé‑Sécurité · Environnement · Énergie · Agroalimentaire),
> évaluation de conformité **exigence par exigence**, plans d'action, **scoring multi‑sites**,
> et modules **IA** (résumés automatiques, assistant conformité) + **veille automatisée du Bulletin Officiel**.

Application **Next.js 14 + Supabase**, prête à héberger, avec 3 profils d'accès :
**Admin (Provideff)**, **Gestionnaire (client)** et **Client / utilisateur**.

---

## 1. Démarrage immédiat (mode démonstration)

L'application **fonctionne sans aucune configuration** grâce à un jeu de données de
démonstration (réglementation marocaine réelle + clients fictifs). Idéal pour présenter
l'outil en prestation.

```bash
npm install
npm run dev
# ouvrir http://localhost:3000
```

Comptes de démonstration (bouton en un clic sur l'écran de connexion) :

| Rôle | Email | Ce qu'il voit |
|------|-------|---------------|
| **Admin Provideff** | `admin@provideff.com` | Toute la plateforme, tous les clients, la base réglementaire, la veille |
| **Gestionnaire** | `gestionnaire@atlasfood.ma` | Conformité, sites, plan d'action de **son** organisation |
| **Client** | `client@atlasfood.ma` | Consultation des textes, preuves et tableau de bord |

> En mode démo, les écritures (évaluations, actions) vivent en mémoire.
> En production (Supabase configuré), elles sont persistées et isolées par client.

---

## 2. Fonctionnalités

**Standard du marché**
- Base réglementaire multicritère (domaine, sous‑domaine, thème, type, statut, mots‑clés)
- Fiche texte : résumé technique, exigences détaillées, source officielle
- Évaluation de conformité **exigence par exigence**, par site (grille d'autoévaluation)
- Plan d'action (kanban + tableau), génération d'action depuis une non‑conformité
- Tableau de bord de conformité en temps réel, alertes & notifications
- Multi‑tenant (uni‑client, multi‑utilisateurs) et **multi‑sites**

**Plus produit (différenciation)**
- 🤖 **Résumés IA** d'un texte (synthèse en langage clair + obligations + impact)
- 🤖 **Assistant conformité** conversationnel (applicabilité, obligations, plan d'action)
- 📡 **Veille automatisée du Bulletin Officiel** : détection → classification IA → score de pertinence → alerte
- 📊 **Scoring multi‑sites consolidé** : heatmap site × domaine, profil radar, benchmark
- 🔔 Notifications e‑mail + push (PWA/mobile), suivi des échéances
- 📱 **Application mobile terrain (PWA)** installable : audit exigence par exigence, capture photo de preuve, hors‑ligne (`/terrain`)
- 🛠️ **CRUD admin complet** : édition en ligne des textes/exigences, gestion clients / sites / utilisateurs
- 📄 **Exports** CSV (Excel) et **rapport PDF** de conformité et du plan d'action
- 📎 **Import de preuves** (Supabase Storage) sur chaque évaluation
- 🔌 **Panneau d'état des intégrations** (Supabase / IA / e‑mail / veille) dans les Paramètres, avec test IA en un clic

### Modes de fonctionnement
- **Démo** (par défaut, sans config) : données seedées en mémoire, comptes de démonstration, IA/e‑mail simulés.
- **Production** (Supabase configuré) : authentification réelle, données persistées et **isolées par client (RLS)**, écritures write‑through, IA et e‑mail réels dès que les clés sont renseignées. Le basculement est automatique selon la présence des variables d'environnement.

---

## 3. Passage en production

Voir **[DEPLOIEMENT.md](./DEPLOIEMENT.md)** pour le pas‑à‑pas complet (Supabase + Vercel + coûts).
En résumé :

1. Créer un projet **Supabase**, exécuter `supabase/schema.sql` puis `supabase/seed.sql`.
2. Renseigner `.env.local` (voir `.env.example`) : clés Supabase, `ANTHROPIC_API_KEY`, `RESEND_API_KEY`.
3. Déployer sur **Vercel** (le cron de veille est déjà configuré dans `vercel.json`).

---

## 4. Architecture du code

```
src/
  app/
    login/                     Écran de connexion (3 rôles)
    (app)/                     Espace applicatif (sidebar + topbar par rôle)
      dashboard/               Tableau de bord adaptatif + graphiques
      textes/                  Base réglementaire + recherche + fiche détaillée
      conformite/              Grille d'autoévaluation exigence par exigence
      actions/                 Plan d'action (kanban / tableau)
      sites/                   Scoring & benchmark multi‑sites
      assistant/               Assistant conformité IA (chat)
      veille/                  Pipeline Bulletin Officiel
      admin/                   Console d'administration (clients, users, base)
      parametres/              Profil & préférences de notification
    api/
      ai/summarize             Résumé IA d'un texte
      ai/assistant             Assistant conformité
      veille/bulletin-officiel Ingestion/qualification (cron)
      notifications/send       Envoi d'alertes e‑mail (Resend)
  components/                  UI (Logo, cartes, pastilles, jauges, AppShell)
  lib/
    types.ts                   Modèle métier
    seed/                      Données de démonstration (dont réglementation MA)
    store.tsx                  État applicatif (démo) — interface identique à la prod
    scoring.ts                 Calcul du score de conformité
    supabase/                  Clients Supabase (browser / server / admin)
    ai.ts                      Couche IA (Anthropic) avec repli démo
supabase/
  schema.sql                   Schéma + RLS (multi‑tenant, 3 rôles)
  seed.sql                     Contenu initial (généré depuis src/lib/seed)
```

---

## 5. Sécurité & isolation des données

- **Multi‑tenant** : chaque client est une organisation isolée. Le **Row Level Security**
  de Supabase (`supabase/schema.sql`) garantit qu'un utilisateur ne voit que les données
  de son organisation ; l'admin Provideff a un accès transverse.
- Les clés sensibles (`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`) restent **côté serveur**.

---

## 6. Avertissement contenu

Le jeu de données livré est **à vocation de démonstration**. Les références réglementaires
citées (Loi 65‑99, 28‑07, 12‑03, 47‑09, etc.) sont réelles mais les résumés, exigences et
numéros de Bulletin Officiel doivent être **vérifiés et complétés par un expert** avant tout
usage opérationnel auprès d'un client.

© 2026 Provideff — Casablanca, Maroc.
