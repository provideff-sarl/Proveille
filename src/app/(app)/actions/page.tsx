"use client";

import { useMemo, useState } from "react";
import { useScopedData } from "@/lib/store";
import { Card, SectionTitle, ActionPill, PrioBadge } from "@/components/ui";
import { downloadCSV } from "@/lib/exports";
import type { Action, Priorite, StatutAction } from "@/lib/types";
import { Plus, X, LayoutGrid, Table2, Download } from "lucide-react";

const COLS: StatutAction[] = ["À faire", "En cours", "En retard", "Terminée"];
const PRIOS: Priorite[] = ["Faible", "Moyenne", "Haute", "Critique"];

export default function ActionsPage() {
  const { actions, sites, setActionStatut, updateAction, addAction, currentUser } = useScopedData();
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [showForm, setShowForm] = useState(false);
  const readonly = currentUser.role === "client";

  const [form, setForm] = useState({
    titre: "",
    siteId: sites[0]?.id ?? "",
    responsable: currentUser.nom,
    priorite: "Moyenne" as Priorite,
    echeance: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    description: "",
  });

  const grouped = useMemo(() => {
    const g: Record<StatutAction, Action[]> = {
      "À faire": [], "En cours": [], "En retard": [], "Terminée": [], "Annulée": [],
    };
    actions.forEach((a) => g[a.statut].push(a));
    return g;
  }, [actions]);

  function submit() {
    if (!form.titre.trim()) return;
    addAction({
      orgId: currentUser.orgId ?? "org-acme",
      siteId: form.siteId,
      exigenceId: null,
      texteId: null,
      titre: form.titre,
      description: form.description,
      responsable: form.responsable,
      priorite: form.priorite,
      statut: "À faire",
      echeance: form.echeance,
      avancement: 0,
    });
    setForm({ ...form, titre: "", description: "" });
    setShowForm(false);
  }

  const siteName = (id: string) => sites.find((s) => s.id === id)?.nom ?? "—";

  function exportCSV() {
    const rows: (string | number)[][] = [["Titre", "Site", "Responsable", "Priorité", "Statut", "Échéance", "Avancement %"]];
    actions.forEach((a) => rows.push([a.titre, siteName(a.siteId), a.responsable, a.priorite, a.statut, a.echeance, a.avancement]));
    downloadCSV("plan-actions.csv", rows);
  }

  return (
    <div>
      <SectionTitle
        title="Plan d'action"
        subtitle="Suivi des actions correctives et préventives liées aux non-conformités."
        right={
          <div className="flex gap-2">
            <div className="flex rounded-lg border border-navy-100 overflow-hidden">
              <button onClick={() => setView("kanban")} className={`px-3 py-2 text-sm flex items-center gap-1.5 ${view === "kanban" ? "bg-navy-900 text-white" : "text-navy-600"}`}>
                <LayoutGrid size={15} /> Kanban
              </button>
              <button onClick={() => setView("table")} className={`px-3 py-2 text-sm flex items-center gap-1.5 ${view === "table" ? "bg-navy-900 text-white" : "text-navy-600"}`}>
                <Table2 size={15} /> Tableau
              </button>
            </div>
            <button className="btn-ghost" onClick={exportCSV}><Download size={15} /> CSV</button>
            {!readonly && (
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> Nouvelle action
              </button>
            )}
          </div>
        }
      />

      {view === "kanban" ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLS.map((col) => (
            <div key={col} className="bg-white/60 rounded-xl border border-navy-100 p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-sm font-semibold text-navy-900">{col}</span>
                <span className="text-xs bg-navy-50 text-navy-600 rounded-full px-2 py-0.5">{grouped[col].length}</span>
              </div>
              <div className="space-y-3">
                {grouped[col].map((a) => (
                  <div key={a.id} className="card p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-navy-900">{a.titre}</span>
                      <PrioBadge priorite={a.priorite} />
                    </div>
                    <p className="text-xs text-navy-500 mt-1 line-clamp-2">{a.description}</p>
                    <div className="mt-2 h-1.5 bg-navy-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-green" style={{ width: `${a.avancement}%` }} />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-navy-500">
                      <span>{siteName(a.siteId)}</span>
                      <span>⏱ {a.echeance}</span>
                    </div>
                    {!readonly && (
                      <select
                        className="input !py-1.5 text-xs mt-2"
                        value={a.statut}
                        onChange={(e) => setActionStatut(a.id, e.target.value as StatutAction)}
                      >
                        {COLS.concat("Annulée").map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
                {grouped[col].length === 0 && (
                  <div className="text-xs text-navy-400 text-center py-6">—</div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy-50 text-navy-600 text-xs uppercase">
                  <th className="text-left px-4 py-3">Action</th>
                  <th className="text-left px-4 py-3">Site</th>
                  <th className="text-left px-4 py-3">Responsable</th>
                  <th className="text-left px-4 py-3">Priorité</th>
                  <th className="text-left px-4 py-3">Échéance</th>
                  <th className="text-left px-4 py-3">Avanc.</th>
                  <th className="text-left px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {actions.map((a) => (
                  <tr key={a.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-medium text-navy-900 max-w-xs">{a.titre}</td>
                    <td className="px-4 py-3 text-navy-600">{siteName(a.siteId)}</td>
                    <td className="px-4 py-3 text-navy-600">{a.responsable}</td>
                    <td className="px-4 py-3"><PrioBadge priorite={a.priorite} /></td>
                    <td className="px-4 py-3 text-navy-600">{a.echeance}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-navy-100 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-green" style={{ width: `${a.avancement}%` }} />
                        </div>
                        <span className="text-xs text-navy-500">{a.avancement}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><ActionPill statut={a.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="card p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-navy-900">Nouvelle action</h3>
              <button onClick={() => setShowForm(false)} className="text-navy-400 hover:text-navy-700"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="label">Intitulé</label>
                <input className="input" value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="Ex : Mettre à jour le plan HACCP…" />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Site</label>
                  <select className="input" value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })}>
                    {sites.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Priorité</label>
                  <select className="input" value={form.priorite} onChange={(e) => setForm({ ...form, priorite: e.target.value as Priorite })}>
                    {PRIOS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Responsable</label>
                  <input className="input" value={form.responsable} onChange={(e) => setForm({ ...form, responsable: e.target.value })} />
                </div>
                <div>
                  <label className="label">Échéance</label>
                  <input className="input" type="date" value={form.echeance} onChange={(e) => setForm({ ...form, echeance: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-ghost" onClick={() => setShowForm(false)}>Annuler</button>
              <button className="btn-primary" onClick={submit}>Créer l&apos;action</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
