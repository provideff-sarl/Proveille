"use client";

import { useState } from "react";
import type { Domaine, Exigence, StatutTexte, TexteReglementaire, TypeTexte } from "@/lib/types";
import { X, Plus, Trash2 } from "lucide-react";

const DOMAINES: Domaine[] = ["Santé & Sécurité", "Environnement", "Énergie", "Agroalimentaire"];
const TYPES: TypeTexte[] = ["Loi", "Décret", "Arrêté", "Circulaire", "Norme", "Convention"];
const STATUTS: StatutTexte[] = ["En vigueur", "Abrogé", "Modifié", "Projet"];

function blank(): TexteReglementaire {
  return {
    id: `txt-new-${Date.now()}`,
    reference: "", titre: "", domaine: "Santé & Sécurité", sousDomaine: "", theme: "",
    type: "Loi", statut: "En vigueur", datePublication: "", sourceBO: "", url: "",
    resumeTechnique: "", exigences: [], motsCles: [],
  };
}

export default function TexteEditor({
  initial,
  onSave,
  onClose,
}: {
  initial?: TexteReglementaire | null;
  onSave: (t: TexteReglementaire) => void;
  onClose: () => void;
}) {
  const [t, setT] = useState<TexteReglementaire>(initial ? structuredClone(initial) : blank());
  const [motsClesStr, setMotsClesStr] = useState((initial?.motsCles ?? []).join(", "));

  const set = (patch: Partial<TexteReglementaire>) => setT((prev) => ({ ...prev, ...patch }));

  function addExigence() {
    const ex: Exigence = { id: `ex-new-${Date.now()}`, texteId: t.id, numero: "", intitule: "", detail: "" };
    set({ exigences: [...t.exigences, ex] });
  }
  function updateExigence(id: string, patch: Partial<Exigence>) {
    set({ exigences: t.exigences.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  }
  function removeExigence(id: string) {
    set({ exigences: t.exigences.filter((e) => e.id !== id) });
  }

  function save() {
    if (!t.reference.trim() || !t.titre.trim()) return;
    onSave({ ...t, motsCles: motsClesStr.split(",").map((m) => m.trim()).filter(Boolean) });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card p-0 w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-navy-100">
          <h3 className="text-lg font-bold text-navy-900">{initial ? "Modifier le texte" : "Nouveau texte réglementaire"}</h3>
          <button onClick={onClose} className="text-navy-400 hover:text-navy-700"><X size={20} /></button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Référence *</label><input className="input" value={t.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="Loi n° 65-99" /></div>
            <div><label className="label">Type</label><select className="input" value={t.type} onChange={(e) => set({ type: e.target.value as TypeTexte })}>{TYPES.map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div><label className="label">Titre *</label><input className="input" value={t.titre} onChange={(e) => set({ titre: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Domaine</label><select className="input" value={t.domaine} onChange={(e) => set({ domaine: e.target.value as Domaine })}>{DOMAINES.map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className="label">Statut</label><select className="input" value={t.statut} onChange={(e) => set({ statut: e.target.value as StatutTexte })}>{STATUTS.map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className="label">Sous-domaine</label><input className="input" value={t.sousDomaine} onChange={(e) => set({ sousDomaine: e.target.value })} /></div>
            <div><label className="label">Thème</label><input className="input" value={t.theme} onChange={(e) => set({ theme: e.target.value })} /></div>
            <div><label className="label">Date de publication</label><input className="input" type="date" value={t.datePublication} onChange={(e) => set({ datePublication: e.target.value })} /></div>
            <div><label className="label">Source (BO)</label><input className="input" value={t.sourceBO} onChange={(e) => set({ sourceBO: e.target.value })} placeholder="BO n° 5210" /></div>
          </div>
          <div><label className="label">URL source officielle</label><input className="input" value={t.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" /></div>
          <div><label className="label">Résumé technique</label><textarea className="input" rows={3} value={t.resumeTechnique} onChange={(e) => set({ resumeTechnique: e.target.value })} /></div>
          <div><label className="label">Mots-clés (séparés par des virgules)</label><input className="input" value={motsClesStr} onChange={(e) => setMotsClesStr(e.target.value)} placeholder="hygiène, sécurité, EPI" /></div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label !mb-0">Exigences ({t.exigences.length})</label>
              <button className="btn-ghost !px-2 text-xs text-brand-greenDark" onClick={addExigence}><Plus size={14} /> Ajouter</button>
            </div>
            <div className="space-y-2">
              {t.exigences.map((ex) => (
                <div key={ex.id} className="rounded-lg border border-navy-100 p-3 space-y-2">
                  <div className="flex gap-2">
                    <input className="input !w-28" value={ex.numero} onChange={(e) => updateExigence(ex.id, { numero: e.target.value })} placeholder="Art. 12" />
                    <input className="input" value={ex.intitule} onChange={(e) => updateExigence(ex.id, { intitule: e.target.value })} placeholder="Intitulé de l'exigence" />
                    <button className="btn-ghost !px-2 text-red-600" onClick={() => removeExigence(ex.id)}><Trash2 size={15} /></button>
                  </div>
                  <textarea className="input" rows={2} value={ex.detail} onChange={(e) => updateExigence(ex.id, { detail: e.target.value })} placeholder="Détail / obligation…" />
                </div>
              ))}
              {t.exigences.length === 0 && <p className="text-xs text-navy-400">Aucune exigence — cliquez sur « Ajouter ».</p>}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-navy-100">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-primary" onClick={save}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}
