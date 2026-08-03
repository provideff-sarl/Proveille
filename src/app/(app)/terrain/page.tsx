"use client";

import { useMemo, useState } from "react";
import { useScopedData } from "@/lib/store";
import { uploadPreuve } from "@/lib/supabase/repository";
import { Card, SectionTitle, DomaineBadge } from "@/components/ui";
import type { StatutConformite } from "@/lib/types";
import { Check, X, MinusCircle, Camera, ChevronLeft, ChevronRight, Smartphone, CheckCircle2 } from "lucide-react";

const CHOICES: { statut: StatutConformite; label: string; color: string; icon: React.ReactNode }[] = [
  { statut: "Conforme", label: "Conforme", color: "#8EC73A", icon: <Check size={22} /> },
  { statut: "Non conforme", label: "Non conforme", color: "#dc2626", icon: <X size={22} /> },
  { statut: "Partiellement conforme", label: "Partiel", color: "#E8791E", icon: <MinusCircle size={22} /> },
  { statut: "Non applicable", label: "N/A", color: "#94a3b8", icon: <MinusCircle size={22} /> },
];

export default function TerrainPage() {
  const { textes, sites, evaluations, setEvaluation, addAction, currentUser, mode } = useScopedData();
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [i, setI] = useState(0);
  const [photo, setPhoto] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // Liste plate des exigences (texte + exigence)
  const flat = useMemo(
    () => textes.flatMap((t) => t.exigences.map((ex) => ({ texte: t, ex }))),
    [textes],
  );
  const total = flat.length;
  const current = flat[i];
  const done = evaluations.filter((e) => e.siteId === siteId && e.statut !== "À évaluer").length;

  function statutFor(exId: string): StatutConformite | null {
    return evaluations.find((e) => e.siteId === siteId && e.exigenceId === exId)?.statut ?? null;
  }

  function choose(statut: StatutConformite) {
    if (!current) return;
    setEvaluation(siteId, current.ex.id, current.texte.id, statut, photo);
    if (statut === "Non conforme") {
      addAction({
        orgId: currentUser.orgId ?? "org-acme",
        siteId,
        exigenceId: current.ex.id,
        texteId: current.texte.id,
        titre: `Terrain — ${current.ex.intitule}`,
        description: "Non-conformité relevée lors d'un audit terrain.",
        responsable: currentUser.nom,
        priorite: "Haute",
        statut: "À faire",
        echeance: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
        avancement: 0,
      });
    }
    setPhoto("");
    if (i < total - 1) setI(i + 1);
  }

  async function onPhoto(file: File) {
    setUploading(true);
    try {
      if (mode === "supabase") {
        const url = await uploadPreuve(file, currentUser.orgId ?? "");
        setPhoto(url ?? `📎 ${file.name}`);
      } else {
        setPhoto(`📷 ${file.name}`);
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <SectionTitle
        title="Audit terrain"
        subtitle="Mode mobile — évaluez une exigence à la fois, capturez la preuve."
      />

      <Card className="mb-4">
        <label className="label">Site audité</label>
        <select className="input" value={siteId} onChange={(e) => { setSiteId(e.target.value); setI(0); }}>
          {sites.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
        </select>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-2 bg-navy-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-green transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
          <span className="text-xs text-navy-500 whitespace-nowrap">{done}/{total} évaluées</span>
        </div>
      </Card>

      {current ? (
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-semibold text-brand-orange">{current.texte.reference}</span>
            <DomaineBadge domaine={current.texte.domaine} />
          </div>
          <div className="text-[11px] text-navy-500">{current.texte.titre}</div>

          <div className="mt-4 rounded-lg bg-navy-50 p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-navy-900 bg-white rounded px-1.5 py-0.5">{current.ex.numero}</span>
              <span className="text-sm font-semibold text-navy-900">{current.ex.intitule}</span>
            </div>
            <p className="text-sm text-navy-600 mt-2">{current.ex.detail}</p>
          </div>

          {statutFor(current.ex.id) && (
            <div className="mt-3 text-xs text-navy-500">
              Statut actuel : <b>{statutFor(current.ex.id)}</b>
            </div>
          )}

          {/* Capture preuve */}
          <label className="mt-4 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy-200 py-4 cursor-pointer hover:border-brand-green">
            <Camera size={20} className="text-navy-500" />
            <span className="text-sm text-navy-600">{uploading ? "Envoi…" : photo ? "Preuve jointe ✓" : "Prendre / joindre une photo"}</span>
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
          </label>

          {/* Choix statut — gros boutons tactiles */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {CHOICES.map((c) => (
              <button
                key={c.statut}
                onClick={() => choose(c.statut)}
                className="flex flex-col items-center gap-1 rounded-xl py-4 text-white font-semibold active:scale-95 transition-transform"
                style={{ background: c.color }}
              >
                {c.icon}
                <span className="text-sm">{c.label}</span>
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="mt-4 flex items-center justify-between">
            <button className="btn-ghost" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
              <ChevronLeft size={16} /> Précédent
            </button>
            <span className="text-xs text-navy-500">{i + 1} / {total}</span>
            <button className="btn-ghost" onClick={() => setI(Math.min(total - 1, i + 1))} disabled={i >= total - 1}>
              Suivant <ChevronRight size={16} />
            </button>
          </div>
        </Card>
      ) : (
        <Card className="text-center py-10">
          <CheckCircle2 size={40} className="mx-auto text-brand-green" />
          <p className="mt-2 font-semibold text-navy-900">Audit terminé</p>
          <p className="text-sm text-navy-500">Toutes les exigences ont été parcourues.</p>
        </Card>
      )}

      <div className="mt-4 flex items-center gap-2 text-[11px] text-navy-500 justify-center">
        <Smartphone size={13} /> Installable en application (Ajouter à l&apos;écran d&apos;accueil)
      </div>
    </div>
  );
}
