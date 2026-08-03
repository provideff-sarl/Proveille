# Architecture & positionnement — PRO'VEILLE

## 1. Modèle de données (multi‑tenant)

```
organisations (client)───< sites
      │                      │
      │                      └───< evaluations >───┐
      └───< profiles (users, 3 rôles)              │
      └───< applicabilite >── textes ───< exigences┘
                                 │
actions >── (site, exigence, texte)
veille_items      notifications
```

- **organisations** = tenant (un client). **sites** = établissements d'un client (multi‑sites).
- **textes** + **exigences** = base réglementaire **globale**, maintenue par l'admin Provideff,
  rendue applicable à un client via **applicabilite**.
- **evaluations** = statut de conformité d'**une exigence** sur **un site** (le cœur du produit).
- **actions** = plan d'action, rattachable à une exigence/un texte.
- Isolation garantie par **Row Level Security** (cf. `supabase/schema.sql`).

## 2. Matrice des rôles

| Capacité | Admin (Provideff) | Gestionnaire (client) | Client |
|---|:---:|:---:|:---:|
| Base réglementaire (lecture) | ✅ | ✅ | ✅ |
| Gérer les textes / exigences | ✅ | — | — |
| Gérer clients & utilisateurs | ✅ | — | — |
| Veille Bulletin Officiel | ✅ (valide) | ✅ (consulte) | — |
| Évaluer la conformité | ✅ | ✅ | consulte |
| Plan d'action (créer/éditer) | ✅ | ✅ | consulte / ses actions |
| Sites & scoring multi‑sites | ✅ (tous) | ✅ (son org) | — |
| Assistant IA | ✅ | ✅ | ✅ |
| Tableau de bord | portefeuille | organisation | organisation |

## 3. Positionnement concurrentiel (synthèse)

Le marché francophone/marocain (Red‑on‑line, Tennaxia/Quentic, Preventeo, Enablon, et acteurs
locaux type Disklosure, Legaliform, IsoVeille) a **banalisé** les fonctions de base :
base à jour, fiches de synthèse, évaluation de conformité, plan d'action, alertes, multi‑sites.

**Angles morts du marché = axes de différenciation de PRO'VEILLE :**

1. **IA générative native** — quasi absente chez les concurrents francophones : résumés
   automatiques + assistant conformité conversationnel.
2. **Veille automatisée du Bulletin Officiel marocain** — aucun concurrent ne revendique un
   pipeline BO → classification IA → alerte ciblée.
3. **Scoring multi‑sites consolidé** — heatmap et benchmark inter‑sites, au‑delà du simple tableau.
4. **Mobile terrain / bilingue FR‑AR** — collecte de preuves, ancrage juridique marocain
   (droit du travail, environnement, énergie, ONSSA).

> Recommandation : couvrir le standard, concentrer l'effort d'innovation sur (1) et (2),
> les leviers les plus vendeurs et les moins couverts localement.

## 4. Feuille de route suggérée

**MVP (livré)** — base réglementaire, conformité exigence par exigence, plan d'action,
dashboard, scoring multi‑sites, résumés/assistant IA, pipeline de veille, 3 rôles, RLS.

**V1.1** — CRUD complet admin sur la base (édition en ligne), import de preuves (fichiers Supabase Storage),
export PDF/Excel des rapports de conformité (audit ISO).

**V1.2** — Pipeline BO réel (récupération + OCR/AR), notifications e‑mail automatiques par client,
journal d'audit (qui a évalué quoi, quand).

**V2** — Application mobile (PWA) pour l'audit terrain hors‑ligne, signatures d'actions,
tableaux de bord dirigeants, connecteurs (Power BI, API publique client).

## 5. Choix techniques

| Sujet | Choix | Raison |
|---|---|---|
| Framework | Next.js 14 (App Router) | Front + API dans un seul déploiement, SSR, écosystème mûr |
| Backend | Supabase (PostgreSQL + Auth + RLS + Storage) | Multi‑tenant sécurisé, faible coût, rapide à mettre en œuvre |
| IA | API Anthropic (Claude) | Qualité de synthèse en français, bon rapport coût/qualité |
| E‑mail | Resend | Simple, quota gratuit généreux |
| Hébergement | Vercel (+ cron) | Déploiement Git, cron intégré pour la veille |
| UI | Tailwind CSS + Recharts + lucide | Charte Provideff, graphiques, cohérence visuelle |
