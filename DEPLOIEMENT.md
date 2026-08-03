# Guide de déploiement — PRO'VEILLE

Ce guide détaille la mise en production complète : **Supabase** (base + auth),
**IA** (Anthropic), **e‑mail** (Resend), et **hébergement** (Vercel).

---

## 1. Backend — Supabase (base de données + authentification)

1. Créer un compte sur https://supabase.com et un **nouveau projet** (région : Europe – proche du Maroc).
2. Dans **SQL Editor → New query**, coller et exécuter le contenu de **`supabase/schema.sql`**
   (crée les tables, les index, la sécurité RLS et le trigger de création de profil).
3. Exécuter ensuite **`supabase/seed.sql`** pour charger la base réglementaire initiale.
   > Pour régénérer le seed après modification des données : `npx tsx scripts/export-seed-sql.mjs`
4. **Authentication → Providers** : activer *Email* (mot de passe). Créer les premiers
   utilisateurs, puis dans la table `profiles`, définir leur `role` (`admin`/`gestionnaire`/`client`)
   et leur `org_id`.
5. **Settings → API** : récupérer `Project URL`, clé `anon` et clé `service_role`.
6. **Storage → New bucket** : créer un bucket **`preuves`** (public ou avec politique d'accès par organisation)
   pour l'import des preuves d'évaluation et des photos d'audit terrain.

---

## 2. Variables d'environnement

Copier `.env.example` en `.env.local` (dev) et renseigner sur Vercel (prod) :

| Variable | Rôle | Obligatoire |
|----------|------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase | Oui (prod) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique client | Oui (prod) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé serveur (ingestion veille) | Oui (prod) |
| `ANTHROPIC_API_KEY` | Résumés & assistant IA | Recommandé |
| `ANTHROPIC_MODEL` | Modèle (def. `claude-sonnet-4-5`) | Non |
| `RESEND_API_KEY` | Alertes e‑mail | Recommandé |
| `ALERTS_FROM_EMAIL` | Expéditeur des alertes | Non |
| `VEILLE_CRON_SECRET` | Protège l'endpoint de veille | Recommandé |

> Sans `ANTHROPIC_API_KEY` / `RESEND_API_KEY`, les modules concernés basculent en
> **mode simulé** (utile pour une démo hors ligne).

---

## 3. IA — Anthropic

1. Créer une clé sur https://console.anthropic.com → `ANTHROPIC_API_KEY`.
2. Les routes `/api/ai/summarize` et `/api/ai/assistant` l'utilisent automatiquement.
3. Coût : à l'usage (facturation par token). Le modèle par défaut `claude-sonnet-4-5`
   offre un bon rapport qualité/prix pour la synthèse réglementaire.

---

## 4. E‑mail — Resend (alertes)

1. Créer un compte https://resend.com, vérifier votre domaine `provideff.com`.
2. Générer une clé → `RESEND_API_KEY`, définir `ALERTS_FROM_EMAIL=veille@provideff.com`.
3. La route `/api/notifications/send` envoie les alertes (nouveaux textes, échéances).

---

## 5. Hébergement — Vercel

1. Pousser le code sur un dépôt Git (GitHub/GitLab).
2. Sur https://vercel.com → **New Project** → importer le dépôt.
3. **Environment Variables** : ajouter toutes les variables du §2.
4. Déployer. Le **cron de veille** (`vercel.json`) appelle
   `/api/veille/bulletin-officiel` chaque jour à 06:00 UTC.
   > Sur Vercel, protéger l'appel via le header `Authorization: Bearer <VEILLE_CRON_SECRET>`
   > (à configurer dans les Cron settings, ou via un Vercel Cron + variable).

### Alternative d'hébergement
Le projet est un Next.js standard : il tourne aussi sur **Netlify**, **Railway**, **Render**,
ou un **VPS** (Node 18+, `npm run build && npm run start`). Supabase reste le backend.

---

## 6. Estimation des coûts (ordre de grandeur, mensuel)

> Indicatif — vérifier les grilles à jour de chaque fournisseur.

| Poste | Offre de départ | Passage à l'échelle |
|-------|-----------------|---------------------|
| **Supabase** | Gratuit (jusqu'à 500 Mo, 2 projets) | ~25 $/mois (Pro : 8 Go, sauvegardes, plus d'auth) |
| **Vercel** | Gratuit (Hobby, usage perso/démo) | ~20 $/mois par membre (Pro : domaines, cron, quotas) |
| **Anthropic (IA)** | À l'usage | Quelques $ à quelques dizaines de $ selon le volume de résumés/questions |
| **Resend (e‑mail)** | Gratuit (3 000 e‑mails/mois) | ~20 $/mois (50 000 e‑mails) |
| **Nom de domaine** | — | ~10‑15 $/an |

**Budget de lancement typique (1er client, faible volume) : 0 à ~50 $/mois.**
**Configuration “production sereine” multi‑clients : ~65‑90 $/mois** + IA à l'usage.

> Modèle économique conseillé : refacturation par abonnement client (offres *Basic* / *Advance*
> comme dans la brochure), la marge couvrant largement l'infrastructure mutualisée.

---

## 7. Checklist de mise en ligne

- [ ] `schema.sql` puis `seed.sql` exécutés sur Supabase
- [ ] Auth email activée, 1 admin + 1 gestionnaire + 1 client créés et rattachés à une org
- [ ] Variables d'environnement renseignées sur Vercel
- [ ] `ANTHROPIC_API_KEY` et `RESEND_API_KEY` testées (résumé IA + e‑mail)
- [ ] Domaine `veille.provideff.com` (ou similaire) branché
- [ ] Cron de veille vérifié (1er run manuel via `POST /api/veille/bulletin-officiel`)
- [ ] Sauvegardes Supabase activées (plan Pro)
