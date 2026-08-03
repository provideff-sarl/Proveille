"use client";

import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from "react";
import {
  ORGANISATIONS,
  SITES,
  UTILISATEURS,
  TEXTES,
  EVALUATIONS,
  ACTIONS,
  VEILLE,
  NOTIFICATIONS,
} from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import * as repo from "@/lib/supabase/repository";
import type {
  Action,
  Evaluation,
  Notification,
  Organisation,
  Site,
  StatutAction,
  StatutConformite,
  TexteReglementaire,
  Utilisateur,
  VeilleItem,
} from "@/lib/types";

// ─────────────────────────────────────────────────────────────────────────────
// STORE — source de vérité côté client.
// Mode "demo" (aucune config Supabase) : état en mémoire, seedé.
// Mode "supabase" : hydratation depuis la base + écritures write-through.
// ─────────────────────────────────────────────────────────────────────────────

type Mode = "demo" | "supabase";

interface StoreState {
  mode: Mode;
  hydrated: boolean;

  currentUser: Utilisateur;
  login: (email: string) => boolean; // démo (sync)
  loginWithPassword: (email: string, password: string) => Promise<boolean>; // prod
  logout: () => void;

  organisations: Organisation[];
  allSites: Site[];
  utilisateurs: Utilisateur[];
  textes: TexteReglementaire[];
  evaluations: Evaluation[];
  actions: Action[];
  veille: VeilleItem[];
  notifications: Notification[];

  // mutations conformité / actions
  setEvaluation: (siteId: string, exigenceId: string, texteId: string, statut: StatutConformite, preuve?: string, commentaire?: string) => void;
  addAction: (a: Omit<Action, "id">) => void;
  updateAction: (id: string, patch: Partial<Action>) => void;
  setActionStatut: (id: string, statut: StatutAction) => void;
  setResumeIA: (texteId: string, resume: string) => void;
  qualifierVeille: (id: string, statut: VeilleItem["statut"]) => void;
  markNotificationLu: (id: string) => void;

  // CRUD admin
  saveTexte: (t: TexteReglementaire) => void;
  deleteTexte: (id: string) => void;
  addOrg: (o: Omit<Organisation, "id">) => void;
  deleteOrg: (id: string) => void;
  addSite: (s: Omit<Site, "id">) => void;
  deleteSite: (id: string) => void;
  addUser: (u: Omit<Utilisateur, "id">) => void;
  deleteUser: (id: string) => void;
}

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const mode: Mode = isSupabaseConfigured ? "supabase" : "demo";
  const [hydrated, setHydrated] = useState(mode === "demo");

  const [currentUserId, setCurrentUserId] = useState<string>(mode === "demo" ? "usr-gest-acme" : "");
  const [organisations, setOrganisations] = useState<Organisation[]>(ORGANISATIONS);
  const [allSites, setAllSites] = useState<Site[]>(SITES);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>(UTILISATEURS);
  const [textes, setTextes] = useState<TexteReglementaire[]>(TEXTES);
  const [evaluations, setEvaluations] = useState<Evaluation[]>(EVALUATIONS);
  const [actions, setActions] = useState<Action[]>(ACTIONS);
  const [veille, setVeille] = useState<VeilleItem[]>(VEILLE);
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
  const [remoteUser, setRemoteUser] = useState<Utilisateur | null>(null);

  // Hydratation depuis Supabase (production)
  useEffect(() => {
    if (mode !== "supabase") return;
    let active = true;
    (async () => {
      try {
        const profile = await repo.currentProfile();
        if (active && profile) setRemoteUser(profile);
        const data = await repo.loadAll();
        if (!active) return;
        setOrganisations(data.orgs);
        setAllSites(data.sites);
        setUtilisateurs(data.utilisateurs);
        setTextes(data.textes);
        setEvaluations(data.evaluations);
        setActions(data.actions);
        setVeille(data.veille);
        setNotifications(data.notifications);
      } catch (e) {
        console.error("Hydratation Supabase échouée :", e);
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [mode]);

  const currentUser = useMemo(() => {
    if (mode === "supabase") return remoteUser ?? utilisateurs[0] ?? DEMO_FALLBACK;
    return utilisateurs.find((u) => u.id === currentUserId) ?? utilisateurs[0];
  }, [mode, remoteUser, utilisateurs, currentUserId]);

  const login = useCallback(
    (email: string) => {
      const u = utilisateurs.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (u) {
        setCurrentUserId(u.id);
        return true;
      }
      return false;
    },
    [utilisateurs],
  );

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      if (mode !== "supabase") return login(email);
      try {
        const profile = await repo.signIn(email, password);
        if (profile) {
          setRemoteUser(profile);
          const data = await repo.loadAll();
          setOrganisations(data.orgs);
          setAllSites(data.sites);
          setUtilisateurs(data.utilisateurs);
          setTextes(data.textes);
          setEvaluations(data.evaluations);
          setActions(data.actions);
          setVeille(data.veille);
          setNotifications(data.notifications);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [mode, login],
  );

  const logout = useCallback(() => {
    if (mode === "supabase") {
      repo.signOut().catch(() => {});
      setRemoteUser(null);
    } else {
      setCurrentUserId("");
    }
  }, [mode]);

  const setEvaluation = useCallback(
    (siteId: string, exigenceId: string, texteId: string, statut: StatutConformite, preuve = "", commentaire = "") => {
      const orgId = currentUser.orgId ?? organisations[0]?.id ?? "org-acme";
      const next: Evaluation = {
        id: `eval-${siteId}-${exigenceId}`,
        orgId, siteId, exigenceId, texteId, statut, preuve, commentaire,
        evaluePar: currentUser.id, dateEvaluation: new Date().toISOString().slice(0, 10),
      };
      setEvaluations((prev) => {
        const idx = prev.findIndex((e) => e.siteId === siteId && e.exigenceId === exigenceId);
        if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...prev[idx], ...next }; return copy; }
        return [...prev, next];
      });
      if (mode === "supabase") repo.upsertEvaluation(next).catch(console.error);
    },
    [currentUser, organisations, mode],
  );

  const addAction = useCallback(
    (a: Omit<Action, "id">) => {
      const local: Action = { ...a, id: `act-${Date.now()}` };
      setActions((prev) => [local, ...prev]);
      if (mode === "supabase")
        repo.insertAction(a).then((row) => {
          if (row) setActions((prev) => prev.map((x) => (x.id === local.id ? row : x)));
        }).catch(console.error);
    },
    [mode],
  );

  const updateAction = useCallback(
    (id: string, patch: Partial<Action>) => {
      setActions((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      if (mode === "supabase") repo.updateActionRow(id, patch).catch(console.error);
    },
    [mode],
  );

  const setActionStatut = useCallback(
    (id: string, statut: StatutAction) => {
      const patch = { statut, ...(statut === "Terminée" ? { avancement: 100 } : {}) };
      setActions((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      if (mode === "supabase") repo.updateActionRow(id, patch).catch(console.error);
    },
    [mode],
  );

  const setResumeIA = useCallback((texteId: string, resume: string) => {
    setTextes((prev) => prev.map((t) => (t.id === texteId ? { ...t, resumeIA: resume } : t)));
  }, []);

  const qualifierVeille = useCallback(
    (id: string, statut: VeilleItem["statut"]) => {
      setVeille((prev) => prev.map((v) => (v.id === id ? { ...v, statut } : v)));
      if (mode === "supabase") repo.updateVeilleRow(id, statut).catch(console.error);
    },
    [mode],
  );

  const markNotificationLu = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lu: true } : n)));
      if (mode === "supabase") repo.markNotifRow(id).catch(console.error);
    },
    [mode],
  );

  // ---- CRUD admin ----
  const saveTexte = useCallback(
    (t: TexteReglementaire) => {
      setTextes((prev) => {
        const exists = prev.some((x) => x.id === t.id);
        return exists ? prev.map((x) => (x.id === t.id ? t : x)) : [t, ...prev];
      });
      if (mode === "supabase")
        repo.upsertTexte(t).then((newId) => {
          if (newId !== t.id) setTextes((prev) => prev.map((x) => (x.id === t.id ? { ...t, id: newId } : x)));
        }).catch(console.error);
    },
    [mode],
  );
  const deleteTexte = useCallback(
    (id: string) => {
      setTextes((prev) => prev.filter((t) => t.id !== id));
      if (mode === "supabase") repo.deleteTexteRow(id).catch(console.error);
    },
    [mode],
  );
  const addOrg = useCallback(
    (o: Omit<Organisation, "id">) => {
      const local: Organisation = { ...o, id: `org-${Date.now()}` };
      setOrganisations((prev) => [...prev, local]);
      if (mode === "supabase") repo.insertOrg(o).then((row) => row && setOrganisations((prev) => prev.map((x) => (x.id === local.id ? row : x)))).catch(console.error);
    },
    [mode],
  );
  const deleteOrg = useCallback(
    (id: string) => {
      setOrganisations((prev) => prev.filter((o) => o.id !== id));
      if (mode === "supabase") repo.deleteOrgRow(id).catch(console.error);
    },
    [mode],
  );
  const addSite = useCallback(
    (s: Omit<Site, "id">) => {
      const local: Site = { ...s, id: `site-${Date.now()}` };
      setAllSites((prev) => [...prev, local]);
      if (mode === "supabase") repo.insertSite(s).then((row) => row && setAllSites((prev) => prev.map((x) => (x.id === local.id ? row : x)))).catch(console.error);
    },
    [mode],
  );
  const deleteSite = useCallback(
    (id: string) => {
      setAllSites((prev) => prev.filter((s) => s.id !== id));
      if (mode === "supabase") repo.deleteSiteRow(id).catch(console.error);
    },
    [mode],
  );
  const addUser = useCallback((u: Omit<Utilisateur, "id">) => {
    setUtilisateurs((prev) => [...prev, { ...u, id: `usr-${Date.now()}` }]);
  }, []);
  const deleteUser = useCallback((id: string) => {
    setUtilisateurs((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const value: StoreState = {
    mode, hydrated,
    currentUser, login, loginWithPassword, logout,
    organisations, allSites, utilisateurs, textes, evaluations, actions, veille, notifications,
    setEvaluation, addAction, updateAction, setActionStatut, setResumeIA, qualifierVeille, markNotificationLu,
    saveTexte, deleteTexte, addOrg, deleteOrg, addSite, deleteSite, addUser, deleteUser,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

const DEMO_FALLBACK: Utilisateur = {
  id: "guest", nom: "Invité", email: "", role: "client", orgId: null, fonction: "—", avatarCouleur: "#1A1F2E",
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore doit être utilisé dans <StoreProvider>");
  return ctx;
}

// Vue filtrée selon l'organisation de l'utilisateur courant.
export function useScopedData() {
  const store = useStore();
  const orgId = store.currentUser.orgId;

  const sites = useMemo(
    () => (orgId ? store.allSites.filter((s) => s.orgId === orgId) : store.allSites),
    [orgId, store.allSites],
  );
  const orgs = orgId ? store.organisations.filter((o) => o.id === orgId) : store.organisations;
  const evaluations = orgId ? store.evaluations.filter((e) => e.orgId === orgId) : store.evaluations;
  const actions = orgId ? store.actions.filter((a) => a.orgId === orgId) : store.actions;
  const notifications = orgId
    ? store.notifications.filter((n) => n.orgId === orgId || n.orgId === null)
    : store.notifications;

  return {
    ...store,
    sites,
    orgs,
    evaluations,
    actions,
    notifications,
    allSites: store.allSites,
    allOrgs: store.organisations,
  };
}
