"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Repository Supabase — pont entre la base PostgreSQL et le modèle métier.
// Toutes les fonctions supposent Supabase configuré (getSupabaseBrowser() != null).
// Le store n'appelle ces fonctions QUE lorsque isSupabaseConfigured === true.
// ─────────────────────────────────────────────────────────────────────────────

import { getSupabaseBrowser } from "./client";
import type {
  Organisation,
  Site,
  Utilisateur,
  TexteReglementaire,
  Evaluation,
  Action,
  VeilleItem,
  Notification,
  Exigence,
} from "@/lib/types";

function sb() {
  const client = getSupabaseBrowser();
  if (!client) throw new Error("Supabase non configuré");
  return client;
}

// ---- Mapping DB (snake_case) → types (camelCase) ----------------------------
const mapOrg = (r: any): Organisation => ({
  id: r.id, nom: r.nom, secteur: r.secteur, ville: r.ville, offre: r.offre, logoCouleur: r.logo_couleur,
});
const mapSite = (r: any): Site => ({
  id: r.id, orgId: r.org_id, nom: r.nom, ville: r.ville, effectif: r.effectif ?? 0, activite: r.activite,
});
const mapUser = (r: any): Utilisateur => ({
  id: r.id, nom: r.nom, email: r.email, role: r.role, orgId: r.org_id, fonction: r.fonction, avatarCouleur: "#1A1F2E",
});
const mapExig = (r: any): Exigence => ({
  id: r.id, texteId: r.texte_id, numero: r.numero, intitule: r.intitule, detail: r.detail,
});
const mapTexte = (r: any): TexteReglementaire => ({
  id: r.id, reference: r.reference, titre: r.titre, domaine: r.domaine, sousDomaine: r.sous_domaine,
  theme: r.theme, type: r.type, statut: r.statut, datePublication: r.date_publication, sourceBO: r.source_bo,
  url: r.url, resumeTechnique: r.resume_technique, resumeIA: r.resume_ia ?? undefined,
  motsCles: r.mots_cles ?? [], exigences: (r.exigences ?? []).map(mapExig),
});
const mapEval = (r: any): Evaluation => ({
  id: r.id, orgId: r.org_id, siteId: r.site_id, exigenceId: r.exigence_id, texteId: r.texte_id,
  statut: r.statut, preuve: r.preuve ?? "", commentaire: r.commentaire ?? "", evaluePar: r.evalue_par,
  dateEvaluation: r.date_evaluation,
});
const mapAction = (r: any): Action => ({
  id: r.id, orgId: r.org_id, siteId: r.site_id, exigenceId: r.exigence_id, texteId: r.texte_id,
  titre: r.titre, description: r.description ?? "", responsable: r.responsable ?? "", priorite: r.priorite,
  statut: r.statut, echeance: r.echeance, avancement: r.avancement ?? 0,
});
const mapVeille = (r: any): VeilleItem => ({
  id: r.id, reference: r.reference, titre: r.titre, domaine: r.domaine, sourceBO: r.source_bo,
  dateDetection: r.date_detection, url: r.url, statut: r.statut, scoreIA: r.score_ia ?? 0, resumeIA: r.resume_ia ?? "",
});
const mapNotif = (r: any): Notification => ({
  id: r.id, orgId: r.org_id, type: r.type, titre: r.titre, message: r.message, date: r.created_at?.slice(0, 10) ?? "", lu: r.lu,
});

// ---- Lecture globale --------------------------------------------------------
export async function loadAll() {
  const c = sb();
  const [orgs, sites, users, textes, evals, actions, veille, notifs] = await Promise.all([
    c.from("organisations").select("*"),
    c.from("sites").select("*"),
    c.from("profiles").select("*"),
    c.from("textes").select("*, exigences(*)"),
    c.from("evaluations").select("*"),
    c.from("actions").select("*"),
    c.from("veille_items").select("*").order("date_detection", { ascending: false }),
    c.from("notifications").select("*").order("created_at", { ascending: false }),
  ]);
  return {
    orgs: (orgs.data ?? []).map(mapOrg),
    sites: (sites.data ?? []).map(mapSite),
    utilisateurs: (users.data ?? []).map(mapUser),
    textes: (textes.data ?? []).map(mapTexte),
    evaluations: (evals.data ?? []).map(mapEval),
    actions: (actions.data ?? []).map(mapAction),
    veille: (veille.data ?? []).map(mapVeille),
    notifications: (notifs.data ?? []).map(mapNotif),
  };
}

export async function currentProfile(): Promise<Utilisateur | null> {
  const c = sb();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) return null;
  const { data } = await c.from("profiles").select("*").eq("id", auth.user.id).single();
  return data ? mapUser(data) : null;
}

// ---- Auth -------------------------------------------------------------------
export async function signIn(email: string, password: string) {
  const { error } = await sb().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return currentProfile();
}
export async function signOut() {
  await sb().auth.signOut();
}

// ---- Écritures --------------------------------------------------------------
export async function upsertEvaluation(e: Evaluation) {
  await sb().from("evaluations").upsert(
    {
      org_id: e.orgId, site_id: e.siteId, exigence_id: e.exigenceId, texte_id: e.texteId,
      statut: e.statut, preuve: e.preuve, commentaire: e.commentaire, evalue_par: e.evaluePar,
      date_evaluation: e.dateEvaluation,
    },
    { onConflict: "site_id,exigence_id" },
  );
}
export async function insertAction(a: Omit<Action, "id">) {
  const { data } = await sb().from("actions").insert({
    org_id: a.orgId, site_id: a.siteId, exigence_id: a.exigenceId, texte_id: a.texteId,
    titre: a.titre, description: a.description, responsable: a.responsable, priorite: a.priorite,
    statut: a.statut, echeance: a.echeance, avancement: a.avancement,
  }).select().single();
  return data ? mapAction(data) : null;
}
export async function updateActionRow(id: string, patch: Partial<Action>) {
  const row: any = {};
  if (patch.statut !== undefined) row.statut = patch.statut;
  if (patch.avancement !== undefined) row.avancement = patch.avancement;
  if (patch.priorite !== undefined) row.priorite = patch.priorite;
  if (patch.echeance !== undefined) row.echeance = patch.echeance;
  if (patch.responsable !== undefined) row.responsable = patch.responsable;
  await sb().from("actions").update(row).eq("id", id);
}
export async function upsertTexte(t: TexteReglementaire) {
  const c = sb();
  const payload: any = {
    reference: t.reference, titre: t.titre, domaine: t.domaine, sous_domaine: t.sousDomaine,
    theme: t.theme, type: t.type, statut: t.statut, date_publication: t.datePublication || null,
    source_bo: t.sourceBO, url: t.url, resume_technique: t.resumeTechnique, resume_ia: t.resumeIA ?? null,
    mots_cles: t.motsCles,
  };
  const isNew = t.id.startsWith("txt-new-");
  let texteId = t.id;
  if (isNew) {
    const { data } = await c.from("textes").insert(payload).select("id").single();
    texteId = data?.id ?? t.id;
  } else {
    await c.from("textes").update(payload).eq("id", t.id);
    await c.from("exigences").delete().eq("texte_id", t.id);
  }
  if (t.exigences.length) {
    await c.from("exigences").insert(
      t.exigences.map((e) => ({ texte_id: texteId, numero: e.numero, intitule: e.intitule, detail: e.detail })),
    );
  }
  return texteId;
}
export async function deleteTexteRow(id: string) {
  await sb().from("textes").delete().eq("id", id);
}
export async function insertOrg(o: Omit<Organisation, "id">) {
  const { data } = await sb().from("organisations").insert({
    nom: o.nom, secteur: o.secteur, ville: o.ville, offre: o.offre, logo_couleur: o.logoCouleur,
  }).select().single();
  return data ? mapOrg(data) : null;
}
export async function deleteOrgRow(id: string) {
  await sb().from("organisations").delete().eq("id", id);
}
export async function insertSite(s: Omit<Site, "id">) {
  const { data } = await sb().from("sites").insert({
    org_id: s.orgId, nom: s.nom, ville: s.ville, effectif: s.effectif, activite: s.activite,
  }).select().single();
  return data ? mapSite(data) : null;
}
export async function deleteSiteRow(id: string) {
  await sb().from("sites").delete().eq("id", id);
}
export async function updateVeilleRow(id: string, statut: string) {
  await sb().from("veille_items").update({ statut }).eq("id", id);
}
export async function markNotifRow(id: string) {
  await sb().from("notifications").update({ lu: true }).eq("id", id);
}

// ---- Upload de preuve (Supabase Storage) ------------------------------------
export async function uploadPreuve(file: File, orgId: string): Promise<string | null> {
  const c = sb();
  const path = `${orgId}/${Date.now()}-${file.name}`;
  const { error } = await c.storage.from("preuves").upload(path, file, { upsert: false });
  if (error) return null;
  const { data } = c.storage.from("preuves").getPublicUrl(path);
  return data.publicUrl;
}
