"use client";

import { useMemo, useState } from "react";
import { useScopedData } from "@/lib/store";
import { calculerScore } from "@/lib/scoring";
import { Card, SectionTitle, ConfPill, ScoreGauge, DomaineBadge } from "@/components/ui";
import { downloadCSV, printRapport } from "@/lib/exports";
import { uploadPreuve } from "@/lib/supabase/repository";
import type { Domaine, StatutConformite } from "@/lib/types";
import { Save, Plus, Download, FileText, Paperclip } from "lucide-react";

const STATUTS: StatutConformite[] = [
  "Conforme",
  "Partiellement conforme",
  "Non conforme",
  "Non applicable",
  "À évaluer",
];

export default function ConformitePage() {
  const { textes, evaluations, sites, setEvaluation, addAction, currentUser, mode } = useScopedData();
  const readonly = currentUser.role === "client";
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [domaine, setDomaine] = useState<Domaine | "Tous">("Tous");
  const [editing, setEditing] = useState<string | null>(null);
  const [draftPreuve, setDraftPreuve] = useState("");
  const [uploading, setUploading] = useState(false);

  const siteNom = sites.find((s) => s.id === siteId)?.nom ?? "";

  function rowsForExport() {
    const rows: (string | number)[][] = [["Référence", "Exigence", "Intitulé", "Statut", "Preuve"]];
    for (const t of textes) {
      for (const ex of t.exigences) {
        const e = evaluations.find((x) => x.siteId === siteId && x.exigenceId === ex.id);
        rows.push([t.reference, ex.numero, ex.intitule, e?.statut ?? "À évaluer", e?.preuve ?? ""]);
      }
    }
    return rows;
  }
  function exportCSV() {
    downloadCSV(`conformite-${siteNom}.csv`, rowsForExport());
  }
  function exportPDF() {
    const rows = rowsForExport().slice(1);
    const cls = (s: string) => (s === "Conforme" ? "conf" : s === "Non conforme" ? "nc" : s === "Partiellement conforme" ? "part" : "");
    const body = `<table><thead><tr><th>Référence</th><th>Exigence</th><th>Intitulé</th><th>Statut</th><th>Preuve</th></tr></thead><tbody>${rows
      .map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="${cls(String(r[3]))}">${r[3]}</td><td>${r[4]}</td></tr>`)
      .join("")}</tbody></table>`;
    printRapport(`Rapport de conformité — ${siteNom}`, body);
  }

  async function onUploadPreuve(exId: string, texteId: string, file: File) {
    setUploading(true);
    try {
      if (mode === "supabase") {
        const url = await uploadPreuve(file, currentUser.orgId ?? "");
        setDraftPreuve(url ?? file.name);
      } else {
        setDraftPreuve(`📎 ${file.name}`);
      }
    } finally {
      setUploading(false);
    }
  }

  const siteEvals = useMemo(
    () => evaluations.filter((e) => e.siteId === siteId),
    [evaluations, siteId],
  );
  const score = useMemo(() => calculerScore(siteEvals), [siteEvals]);

  const textesFiltres = domaine === "Tous" ? textes : textes.filter((t) => t.domaine === domaine);

  function statutFor(exId: string): StatutConformite {
    return siteEvals.find((e) => e.exigenceId === exId)?.statut ?? "À évaluer";
  }
  function preuveFor(exId: string): string {
    return siteEvals.find((e) => e.exigenceId === exId)?.preuve ?? "";
  }

  function creerAction(exId: string, texteId: string, intitule: string) {
    addAction({
      orgId: currentUser.orgId ?? "org-acme",
      siteId,
      exigenceId: exId,
      texteId,
      titre: `Traiter la non-conformité : ${intitule}`,
      description: "Action corrective générée depuis l'évaluation de conformité.",
      responsable: currentUser.nom,
      priorite: "Haute",
      statut: "À faire",
      echeance: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      avancement: 0,
    });
  }

  return (
    <div>
      <SectionTitle
        title="Évaluation de conformité"
        subtitle="Grille d'autoévaluation interactive, exigence par exigence, par site."
        right={
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={exportCSV}><Download size={15} /> CSV</button>
            <button className="btn-dark" onClick={exportPDF}><FileText size={15} /> Rapport PDF</button>
          </div>
        }
      />

      {/* Barre de contrôle */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="label">Site évalué</label>
              <select className="input" value={siteId} onChange={(e) => setSiteId(e.target.value)}>
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>{s.nom} — {s.ville}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="label">Domaine</label>
              <select className="input" value={domaine} onChange={(e) => setDomaine(e.target.value as Domaine | "Tous")}>
                <option value="Tous">Tous les domaines</option>
                <option>Santé &amp; Sécurité</option>
                <option>Environnement</option>
                <option>Énergie</option>
                <option>Agroalimentaire</option>
              </select>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
            {STATUTS.map((s) => {
              const n = siteEvals.filter((e) => e.statut === s).length;
              return (
                <div key={s} className="rounded-lg bg-navy-50 py-2">
                  <div className="text-lg font-bold text-navy-900">{n}</div>
                  <div className="text-[10px] text-navy-500 leading-tight">{s}</div>
                </div>
              );
            })}
          </div>
        </Card>
        <Card className="flex flex-col items-center justify-center">
          <ScoreGauge score={score.score} size={120} label="Score site" />
          <div className="text-[11px] text-navy-500 mt-2">Couverture {score.couverture}%</div>
        </Card>
      </div>

      {readonly && (
        <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm px-4 py-2.5">
          Vous êtes en consultation. L&apos;édition des évaluations est réservée au gestionnaire.
        </div>
      )}

      {/* Grille par texte */}
      <div className="space-y-5">
        {textesFiltres.map((t) => (
          <Card key={t.id} className="p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 bg-navy-50 border-b border-navy-100">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono font-bold text-brand-orange shrink-0">{t.reference}</span>
                <span className="text-sm font-medium text-navy-900 truncate">{t.titre}</span>
              </div>
              <DomaineBadge domaine={t.domaine} />
            </div>
            <div className="divide-y divide-navy-100">
              {t.exigences.map((ex) => {
                const st = statutFor(ex.id);
                const isEditing = editing === ex.id;
                return (
                  <div key={ex.id} className="px-5 py-3.5">
                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-semibold text-navy-900 bg-navy-50 rounded px-1.5 py-0.5">{ex.numero}</span>
                          <span className="text-sm font-medium text-navy-900">{ex.intitule}</span>
                        </div>
                        <p className="text-xs text-navy-500 mt-1 md:pr-8">{ex.detail}</p>
                        {preuveFor(ex.id) && !isEditing && (
                          <p className="text-[11px] text-navy-600 mt-1">
                            <b>Preuve :</b> {preuveFor(ex.id)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {readonly ? (
                          <ConfPill statut={st} />
                        ) : (
                          <select
                            className="input !w-auto text-xs !py-1.5"
                            value={st}
                            onChange={(e) => setEvaluation(siteId, ex.id, t.id, e.target.value as StatutConformite, preuveFor(ex.id))}
                          >
                            {STATUTS.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        )}
                        {!readonly && (
                          <button
                            className="btn-ghost !px-2 text-xs"
                            onClick={() => {
                              setEditing(isEditing ? null : ex.id);
                              setDraftPreuve(preuveFor(ex.id));
                            }}
                          >
                            {isEditing ? "Fermer" : "Preuve"}
                          </button>
                        )}
                        {!readonly && st === "Non conforme" && (
                          <button
                            className="btn-ghost !px-2 text-xs text-brand-orange"
                            onClick={() => creerAction(ex.id, t.id, ex.intitule)}
                            title="Créer une action corrective"
                          >
                            <Plus size={14} /> Action
                          </button>
                        )}
                      </div>
                    </div>
                    {isEditing && !readonly && (
                      <div className="mt-3 flex gap-2">
                        <input
                          className="input text-sm"
                          placeholder="Référence de preuve / commentaire…"
                          value={draftPreuve}
                          onChange={(e) => setDraftPreuve(e.target.value)}
                        />
                        <label className="btn-ghost cursor-pointer whitespace-nowrap" title="Joindre une preuve">
                          <Paperclip size={15} /> {uploading ? "…" : "Joindre"}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => e.target.files?.[0] && onUploadPreuve(ex.id, t.id, e.target.files[0])}
                          />
                        </label>
                        <button
                          className="btn-primary"
                          onClick={() => {
                            setEvaluation(siteId, ex.id, t.id, st, draftPreuve);
                            setEditing(null);
                          }}
                        >
                          <Save size={15} /> Enregistrer
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
