"use client";

import { useState } from "react";
import { useScopedData } from "@/lib/store";
import { Card, SectionTitle, Kpi, DomaineBadge } from "@/components/ui";
import TexteEditor from "@/components/TexteEditor";
import { downloadCSV } from "@/lib/exports";
import type { Organisation, Role, TexteReglementaire, Utilisateur } from "@/lib/types";
import { Building2, Users, BookText, ListChecks, Radar, ShieldCheck, Pencil, Trash2, Plus, Download, X } from "lucide-react";

type Tab = "clients" | "utilisateurs" | "base" | "veille";

export default function AdminPage() {
  const store = useScopedData();
  const { allOrgs, allSites, utilisateurs, textes, saveTexte, deleteTexte, addOrg, deleteOrg, addUser, deleteUser } = store;
  const [tab, setTab] = useState<Tab>("clients");
  const [editor, setEditor] = useState<{ open: boolean; texte: TexteReglementaire | null }>({ open: false, texte: null });
  const [orgModal, setOrgModal] = useState(false);
  const [userModal, setUserModal] = useState(false);

  function exportBaseCSV() {
    const rows: (string | number)[][] = [["Référence", "Titre", "Domaine", "Type", "Statut", "Source BO", "Exigences"]];
    textes.forEach((t) => rows.push([t.reference, t.titre, t.domaine, t.type, t.statut, t.sourceBO, t.exigences.length]));
    downloadCSV("base-reglementaire.csv", rows);
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "clients", label: "Clients & sites", icon: <Building2 size={15} /> },
    { id: "utilisateurs", label: "Utilisateurs", icon: <Users size={15} /> },
    { id: "base", label: "Base réglementaire", icon: <BookText size={15} /> },
    { id: "veille", label: "Sources de veille", icon: <Radar size={15} /> },
  ];

  return (
    <div>
      <SectionTitle
        title="Administration Provideff"
        subtitle="Gestion transverse de la plateforme, des clients et du contenu réglementaire."
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <Kpi label="Clients" value={allOrgs.length} accent="#E8791E" icon={<Building2 size={18} />} />
        <Kpi label="Sites" value={allSites.length} accent="#8EC73A" icon={<Building2 size={18} />} />
        <Kpi label="Utilisateurs" value={utilisateurs.length} accent="#1A1F2E" icon={<Users size={18} />} />
        <Kpi label="Textes" value={textes.length} accent="#3b82f6" icon={<BookText size={18} />} />
        <Kpi label="Exigences" value={textes.reduce((n, t) => n + t.exigences.length, 0)} accent="#a855f7" icon={<ListChecks size={18} />} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium border transition-colors ${
                tab === t.id ? "bg-navy-900 text-white border-navy-900" : "bg-white text-navy-700 border-navy-100 hover:border-navy-600"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {tab === "base" && (
            <>
              <button className="btn-ghost" onClick={exportBaseCSV}><Download size={15} /> Export CSV</button>
              <button className="btn-primary" onClick={() => setEditor({ open: true, texte: null })}><Plus size={15} /> Nouveau texte</button>
            </>
          )}
          {tab === "clients" && <button className="btn-primary" onClick={() => setOrgModal(true)}><Plus size={15} /> Nouveau client</button>}
          {tab === "utilisateurs" && <button className="btn-primary" onClick={() => setUserModal(true)}><Plus size={15} /> Nouvel utilisateur</button>}
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === "clients" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy-50 text-navy-600 text-xs uppercase">
                  <th className="text-left px-4 py-3">Client</th>
                  <th className="text-left px-4 py-3">Secteur</th>
                  <th className="text-left px-4 py-3">Ville</th>
                  <th className="text-left px-4 py-3">Offre</th>
                  <th className="text-left px-4 py-3">Sites</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {allOrgs.map((o) => (
                  <tr key={o.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-medium text-navy-900 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: o.logoCouleur }} />
                      {o.nom}
                    </td>
                    <td className="px-4 py-3 text-navy-600">{o.secteur}</td>
                    <td className="px-4 py-3 text-navy-600">{o.ville}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${o.offre === "Advance" ? "bg-brand-green/15 text-brand-greenDark" : "bg-navy-50 text-navy-600"}`}>{o.offre}</span>
                    </td>
                    <td className="px-4 py-3 text-navy-600">{allSites.filter((s) => s.orgId === o.id).length}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="btn-ghost !px-2 text-xs text-red-600" onClick={() => deleteOrg(o.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "utilisateurs" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy-50 text-navy-600 text-xs uppercase">
                  <th className="text-left px-4 py-3">Nom</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Rôle</th>
                  <th className="text-left px-4 py-3">Fonction</th>
                  <th className="text-left px-4 py-3">Organisation</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {utilisateurs.map((u) => (
                  <tr key={u.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-medium text-navy-900">{u.nom}</td>
                    <td className="px-4 py-3 text-navy-600">{u.email}</td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-navy-50 text-navy-700 capitalize">{u.role}</span></td>
                    <td className="px-4 py-3 text-navy-600">{u.fonction}</td>
                    <td className="px-4 py-3 text-navy-600">{allOrgs.find((o) => o.id === u.orgId)?.nom ?? "— (Provideff)"}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="btn-ghost !px-2 text-xs text-red-600" onClick={() => deleteUser(u.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "base" && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy-50 text-navy-600 text-xs uppercase">
                  <th className="text-left px-4 py-3">Référence</th>
                  <th className="text-left px-4 py-3">Titre</th>
                  <th className="text-left px-4 py-3">Domaine</th>
                  <th className="text-left px-4 py-3">Statut</th>
                  <th className="text-left px-4 py-3">Exig.</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {textes.map((t) => (
                  <tr key={t.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-orange">{t.reference}</td>
                    <td className="px-4 py-3 text-navy-900 max-w-sm truncate">{t.titre}</td>
                    <td className="px-4 py-3"><DomaineBadge domaine={t.domaine} /></td>
                    <td className="px-4 py-3 text-navy-600">{t.statut}</td>
                    <td className="px-4 py-3 text-navy-600">{t.exigences.length}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button className="btn-ghost !px-2 text-xs" onClick={() => setEditor({ open: true, texte: t })}><Pencil size={14} /></button>
                      <button className="btn-ghost !px-2 text-xs text-red-600" onClick={() => deleteTexte(t.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "veille" && (
            <div className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-900 mb-3">
                <ShieldCheck size={16} /> Sources surveillées
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { nom: "Bulletin Officiel du Maroc (SGG)", url: "sgg.gov.ma", freq: "Quotidienne" },
                  { nom: "ONSSA — textes & circulaires", url: "onssa.gov.ma", freq: "Hebdomadaire" },
                  { nom: "Ministère de la Transition énergétique", url: "mem.gov.ma", freq: "Hebdomadaire" },
                  { nom: "Département de l'Environnement", url: "environnement.gov.ma", freq: "Hebdomadaire" },
                ].map((s) => (
                  <div key={s.url} className="rounded-lg border border-navy-100 p-3.5">
                    <div className="text-sm font-medium text-navy-900">{s.nom}</div>
                    <div className="text-xs text-navy-500 mt-0.5">{s.url} · {s.freq}</div>
                    <span className="inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full bg-green-100 text-green-700">Active</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-navy-500 mt-4">
                L&apos;ingestion est déclenchée par un cron quotidien (endpoint <code className="bg-navy-50 px-1 rounded">/api/veille/bulletin-officiel</code>).
              </p>
            </div>
          )}
        </div>
      </Card>

      {editor.open && (
        <TexteEditor initial={editor.texte} onSave={saveTexte} onClose={() => setEditor({ open: false, texte: null })} />
      )}
      {orgModal && <OrgModal onClose={() => setOrgModal(false)} onSave={(o) => { addOrg(o); setOrgModal(false); }} />}
      {userModal && <UserModal orgs={allOrgs} onClose={() => setUserModal(false)} onSave={(u) => { addUser(u); setUserModal(false); }} />}
    </div>
  );
}

function OrgModal({ onClose, onSave }: { onClose: () => void; onSave: (o: Omit<Organisation, "id">) => void }) {
  const [f, setF] = useState({ nom: "", secteur: "Agroalimentaire", ville: "", offre: "Advance" as "Basic" | "Advance", logoCouleur: "#8EC73A" });
  return (
    <Modal title="Nouveau client" onClose={onClose} onSave={() => f.nom.trim() && onSave(f)}>
      <div><label className="label">Nom *</label><input className="input" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Secteur</label><input className="input" value={f.secteur} onChange={(e) => setF({ ...f, secteur: e.target.value })} /></div>
        <div><label className="label">Ville</label><input className="input" value={f.ville} onChange={(e) => setF({ ...f, ville: e.target.value })} /></div>
        <div><label className="label">Offre</label><select className="input" value={f.offre} onChange={(e) => setF({ ...f, offre: e.target.value as "Basic" | "Advance" })}><option>Basic</option><option>Advance</option></select></div>
        <div><label className="label">Couleur</label><input className="input" type="color" value={f.logoCouleur} onChange={(e) => setF({ ...f, logoCouleur: e.target.value })} /></div>
      </div>
    </Modal>
  );
}

function UserModal({ orgs, onClose, onSave }: { orgs: Organisation[]; onClose: () => void; onSave: (u: Omit<Utilisateur, "id">) => void }) {
  const [f, setF] = useState({ nom: "", email: "", role: "client" as Role, orgId: (orgs[0]?.id ?? null) as string | null, fonction: "", avatarCouleur: "#6ba428" });
  return (
    <Modal title="Nouvel utilisateur" onClose={onClose} onSave={() => f.nom.trim() && f.email.trim() && onSave(f)}>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Nom *</label><input className="input" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} /></div>
        <div><label className="label">Email *</label><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label">Rôle</label><select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}><option value="admin">Admin</option><option value="gestionnaire">Gestionnaire</option><option value="client">Client</option></select></div>
        <div><label className="label">Organisation</label><select className="input" value={f.orgId ?? ""} onChange={(e) => setF({ ...f, orgId: e.target.value || null })}><option value="">— (Provideff)</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}</select></div>
        <div className="col-span-2"><label className="label">Fonction</label><input className="input" value={f.fonction} onChange={(e) => setF({ ...f, fonction: e.target.value })} /></div>
      </div>
    </Modal>
  );
}

function Modal({ title, children, onClose, onSave }: { title: string; children: React.ReactNode; onClose: () => void; onSave: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-navy-900">{title}</h3>
          <button onClick={onClose} className="text-navy-400 hover:text-navy-700"><X size={20} /></button>
        </div>
        <div className="space-y-3">{children}</div>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-primary" onClick={onSave}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}
