-- ============================================================================
-- PRO'VEILLE — Schéma PostgreSQL / Supabase (multi-tenant)
-- À exécuter dans l'éditeur SQL de Supabase (SQL Editor > New query).
-- Inclut : tables, index, Row Level Security (RLS) et politiques par rôle.
-- ============================================================================

-- ---------- Types énumérés -------------------------------------------------
create type role_type as enum ('admin', 'gestionnaire', 'client');
create type offre_type as enum ('Basic', 'Advance');
create type statut_conformite as enum
  ('Conforme','Non conforme','Partiellement conforme','Non applicable','À évaluer');
create type statut_action as enum
  ('À faire','En cours','En retard','Terminée','Annulée');
create type priorite_type as enum ('Faible','Moyenne','Haute','Critique');

-- ---------- Organisations (tenants) ----------------------------------------
create table organisations (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null,
  secteur     text,
  ville       text,
  offre       offre_type not null default 'Basic',
  logo_couleur text default '#8EC73A',
  created_at  timestamptz default now()
);

-- ---------- Sites (par organisation) ---------------------------------------
create table sites (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references organisations(id) on delete cascade,
  nom       text not null,
  ville     text,
  effectif  int default 0,
  activite  text,
  created_at timestamptz default now()
);

-- ---------- Profils utilisateurs (liés à auth.users) -----------------------
create table profiles (
  id        uuid primary key references auth.users(id) on delete cascade,
  nom       text not null,
  email     text unique not null,
  role      role_type not null default 'client',
  org_id    uuid references organisations(id) on delete set null, -- null = admin Provideff
  fonction  text,
  created_at timestamptz default now()
);

-- ---------- Base réglementaire (globale, gérée par l'admin) ----------------
create table textes (
  id             uuid primary key default gen_random_uuid(),
  reference      text not null,
  titre          text not null,
  domaine        text not null,
  sous_domaine   text,
  theme          text,
  type           text,
  statut         text default 'En vigueur',
  date_publication date,
  source_bo      text,
  url            text,
  resume_technique text,
  resume_ia      text,
  mots_cles      text[] default '{}',
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

create table exigences (
  id        uuid primary key default gen_random_uuid(),
  texte_id  uuid not null references textes(id) on delete cascade,
  numero    text,
  intitule  text not null,
  detail    text
);

-- ---------- Applicabilité (quels textes concernent quelle org/site) --------
create table applicabilite (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references organisations(id) on delete cascade,
  texte_id  uuid not null references textes(id) on delete cascade,
  unique (org_id, texte_id)
);

-- ---------- Évaluations de conformité (exigence par exigence, par site) ----
create table evaluations (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organisations(id) on delete cascade,
  site_id     uuid not null references sites(id) on delete cascade,
  exigence_id uuid not null references exigences(id) on delete cascade,
  texte_id    uuid not null references textes(id) on delete cascade,
  statut      statut_conformite not null default 'À évaluer',
  preuve      text,
  commentaire text,
  evalue_par  uuid references profiles(id),
  date_evaluation date default now(),
  unique (site_id, exigence_id)
);

-- ---------- Plan d'actions -------------------------------------------------
create table actions (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organisations(id) on delete cascade,
  site_id     uuid references sites(id) on delete set null,
  exigence_id uuid references exigences(id) on delete set null,
  texte_id    uuid references textes(id) on delete set null,
  titre       text not null,
  description text,
  responsable text,
  priorite    priorite_type default 'Moyenne',
  statut      statut_action default 'À faire',
  echeance    date,
  avancement  int default 0 check (avancement between 0 and 100),
  created_at  timestamptz default now()
);

-- ---------- Veille (flux Bulletin Officiel) --------------------------------
create table veille_items (
  id             uuid primary key default gen_random_uuid(),
  reference      text,
  titre          text not null,
  domaine        text,
  source_bo      text,
  date_detection date default now(),
  url            text,
  statut         text default 'Nouveau',
  score_ia       int default 0,
  resume_ia      text,
  created_at     timestamptz default now()
);

-- ---------- Notifications --------------------------------------------------
create table notifications (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid references organisations(id) on delete cascade, -- null = broadcast
  user_id   uuid references profiles(id) on delete cascade,
  type      text,
  titre     text,
  message   text,
  lu        boolean default false,
  created_at timestamptz default now()
);

-- ---------- Index ----------------------------------------------------------
create index on sites (org_id);
create index on profiles (org_id);
create index on exigences (texte_id);
create index on evaluations (org_id, site_id);
create index on actions (org_id, statut);
create index on applicabilite (org_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- Principe : un utilisateur ne voit QUE les données de son organisation.
-- L'admin (role = 'admin', org_id null) voit tout.
-- ============================================================================

-- Fonction utilitaire : org de l'utilisateur courant
create or replace function auth_org_id() returns uuid
language sql stable security definer as $$
  select org_id from profiles where id = auth.uid();
$$;

create or replace function auth_is_admin() returns boolean
language sql stable security definer as $$
  select exists(select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function auth_is_gestionnaire() returns boolean
language sql stable security definer as $$
  select exists(select 1 from profiles where id = auth.uid()
                and role in ('admin','gestionnaire'));
$$;

alter table organisations enable row level security;
alter table sites          enable row level security;
alter table profiles       enable row level security;
alter table textes         enable row level security;
alter table exigences      enable row level security;
alter table applicabilite  enable row level security;
alter table evaluations    enable row level security;
alter table actions        enable row level security;
alter table veille_items   enable row level security;
alter table notifications  enable row level security;

-- Base réglementaire : lecture pour tous les authentifiés, écriture admin seul
create policy "textes lisibles" on textes for select using (auth.uid() is not null);
create policy "textes admin"    on textes for all using (auth_is_admin()) with check (auth_is_admin());
create policy "exigences lisibles" on exigences for select using (auth.uid() is not null);
create policy "exigences admin"    on exigences for all using (auth_is_admin()) with check (auth_is_admin());
create policy "veille lisible" on veille_items for select using (auth_is_gestionnaire());
create policy "veille admin"   on veille_items for all using (auth_is_admin()) with check (auth_is_admin());

-- Organisations : la sienne (ou tout si admin)
create policy "org visible" on organisations for select
  using (auth_is_admin() or id = auth_org_id());
create policy "org admin" on organisations for all
  using (auth_is_admin()) with check (auth_is_admin());

-- Profils : soi-même + membres de son org ; admin gère tout
create policy "profiles visibles" on profiles for select
  using (id = auth.uid() or auth_is_admin() or org_id = auth_org_id());
create policy "profiles admin" on profiles for all
  using (auth_is_admin()) with check (auth_is_admin());

-- Sites : ceux de son org
create policy "sites visibles" on sites for select
  using (auth_is_admin() or org_id = auth_org_id());
create policy "sites gestion" on sites for all
  using (auth_is_admin() or (auth_is_gestionnaire() and org_id = auth_org_id()))
  with check (auth_is_admin() or org_id = auth_org_id());

-- Applicabilité
create policy "applic visible" on applicabilite for select
  using (auth_is_admin() or org_id = auth_org_id());
create policy "applic admin" on applicabilite for all
  using (auth_is_admin()) with check (auth_is_admin());

-- Évaluations : lecture par l'org ; écriture gestionnaire/admin de l'org
create policy "eval visible" on evaluations for select
  using (auth_is_admin() or org_id = auth_org_id());
create policy "eval ecriture" on evaluations for all
  using (auth_is_admin() or (auth_is_gestionnaire() and org_id = auth_org_id()))
  with check (auth_is_admin() or org_id = auth_org_id());

-- Actions : lecture par l'org ; écriture gestionnaire/admin de l'org
create policy "actions visible" on actions for select
  using (auth_is_admin() or org_id = auth_org_id());
create policy "actions ecriture" on actions for all
  using (auth_is_admin() or (auth_is_gestionnaire() and org_id = auth_org_id()))
  with check (auth_is_admin() or org_id = auth_org_id());

-- Notifications : les siennes / celles de son org
create policy "notif visible" on notifications for select
  using (auth_is_admin() or org_id = auth_org_id() or user_id = auth.uid());
create policy "notif ecriture" on notifications for all
  using (auth_is_admin() or org_id = auth_org_id())
  with check (auth_is_admin() or org_id = auth_org_id());

-- ---------- Trigger : créer un profil à l'inscription ----------------------
create or replace function handle_new_user() returns trigger
language plpgsql security definer as $$
begin
  insert into profiles (id, nom, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'nom', new.email), new.email, 'client')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
