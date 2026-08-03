"use client";

import { useState } from "react";
import { useScopedData } from "@/lib/store";
import { calculerScore } from "@/lib/scoring";
import { Card, SectionTitle, DomaineBadge } from "@/components/ui";
import { Radar, RefreshCw, Loader2, ExternalLink, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import type { VeilleItem } from "@/lib/types";

const STATUT_COLOR: Record<VeilleItem["statut"], string> = {
  Nouveau: "bg-brand-orange/15 text-brand-orangeDark",
  Qualifié: "bg-blue-100 text-blue-700",
  Intégré: "bg-green-100 text-green-700",
  Écarté: "bg-navy-50 text-navy-500",
};

export default function VeillePage() {
  const { veille, qualifierVeille } = useScopedData();
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);

  async function lancerScan() {
    setScanning(true);
    try {
      const res = await fetch("/api/veille/bulletin-officiel", { method: "POST" });
      const data = await res.json();
      setLastScan(`${data.analyses ?? 0} texte(s) analysé(s) · ${data.pertinents ?? 0} pertinent(s)`);
    } catch {
      setLastScan("Erreur lors du scan.");
    } finally {
      setScanning(false);
    }
  }

  const scoreIAColor = (n: number) => (n >= 85 ? "#8EC73A" : n >= 60 ? "#E8791E" : "#94a3b8");

  return (
    <div>
      <SectionTitle
        title="Veille automatisée"
        subtitle="Détection et qualification des nouveaux textes du Bulletin Officiel par IA."
        right={
          <button className="btn-primary" onClick={lancerScan} disabled={scanning}>
            {scanning ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Lancer un scan
          </button>
        }
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2 bg-gradient-to-br from-navy-900 to-navy-700 text-white">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-white/10 flex items-center justify-center">
              <Radar size={22} className="text-brand-green" />
            </div>
            <div>
              <div className="font-semibold">Pipeline Bulletin Officiel</div>
              <div className="text-sm text-navy-100/70">
                Ingestion quotidienne (FR/AR) → classification IA → alerte ciblée.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-white/5 p-3">
              <div className="text-2xl font-bold">{veille.length}</div>
              <div className="text-[11px] text-navy-100/60">Détectés (30j)</div>
            </div>
            <div className="rounded-lg bg-white/5 p-3">
              <div className="text-2xl font-bold">{veille.filter((v) => v.statut === "Nouveau").length}</div>
              <div className="text-[11px] text-navy-100/60">À qualifier</div>
            </div>
            <div className="rounded-lg bg-white/5 p-3">
              <div className="text-2xl font-bold">{veille.filter((v) => v.scoreIA >= 80).length}</div>
              <div className="text-[11px] text-navy-100/60">Haute pertinence</div>
            </div>
          </div>
          {lastScan && <div className="mt-3 text-xs text-brand-green">✓ Dernier scan : {lastScan}</div>}
        </Card>
        <Card>
          <div className="flex items-center gap-2 text-sm font-semibold text-navy-900 mb-2">
            <Sparkles size={16} className="text-brand-green" /> Comment ça marche
          </div>
          <ol className="text-xs text-navy-600 space-y-1.5 list-decimal list-inside">
            <li>Récupération des nouveaux textes du BO</li>
            <li>Classification par domaine (SST, env., énergie, food)</li>
            <li>Score de pertinence par client / secteur</li>
            <li>Résumé IA + proposition de rattachement</li>
            <li>Validation admin → alerte aux clients concernés</li>
          </ol>
        </Card>
      </div>

      <div className="space-y-3">
        {veille.map((v) => (
          <Card key={v.id}>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-semibold text-navy-900">{v.reference}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${STATUT_COLOR[v.statut]}`}>{v.statut}</span>
                  {v.domaine !== "À qualifier" && <DomaineBadge domaine={v.domaine} />}
                  <span className="text-[11px] text-navy-400">{v.sourceBO} · détecté {v.dateDetection}</span>
                </div>
                <h3 className="text-sm font-semibold text-navy-900 mt-1.5">{v.titre}</h3>
                <p className="text-xs text-navy-600 mt-1">{v.resumeIA}</p>
              </div>
              <div className="flex md:flex-col items-center gap-3 md:w-40 shrink-0">
                <div className="text-center">
                  <div className="text-2xl font-bold" style={{ color: scoreIAColor(v.scoreIA) }}>{v.scoreIA}%</div>
                  <div className="text-[10px] text-navy-500">pertinence IA</div>
                </div>
                {v.statut === "Nouveau" || v.statut === "Qualifié" ? (
                  <div className="flex gap-2">
                    <button className="btn-primary !px-2.5 !py-1.5 text-xs" onClick={() => qualifierVeille(v.id, "Intégré")} title="Intégrer à la base">
                      <CheckCircle2 size={14} /> Intégrer
                    </button>
                    <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => qualifierVeille(v.id, "Écarté")} title="Écarter">
                      <XCircle size={14} />
                    </button>
                  </div>
                ) : (
                  <a href={v.url} target="_blank" rel="noreferrer" className="btn-ghost !px-2.5 !py-1.5 text-xs">
                    Source <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
