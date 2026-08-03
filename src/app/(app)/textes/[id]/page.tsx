"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useScopedData } from "@/lib/store";
import { Card, DomaineBadge } from "@/components/ui";
import {
  ArrowLeft,
  ExternalLink,
  Sparkles,
  Loader2,
  CheckCircle2,
  ListChecks,
} from "lucide-react";

export default function TexteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { textes, setResumeIA, evaluations, currentUser, sites, actions } = useScopedData();
  const texte = textes.find((t) => t.id === id);
  const [loading, setLoading] = useState(false);

  if (!texte) {
    return (
      <Card className="text-center py-10">
        <p className="text-navy-600">Texte introuvable.</p>
        <Link href="/textes" className="btn-ghost mt-3 inline-flex">Retour à la base</Link>
      </Card>
    );
  }

  const relatedEvals = evaluations.filter((e) => e.texteId === texte.id);
  const relatedActions = actions.filter((a) => a.texteId === texte.id);

  async function genResume() {
    if (!texte) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reference: texte.reference,
          titre: texte.titre,
          resume: texte.resumeTechnique,
          exigences: texte.exigences.map((e) => `${e.numero} — ${e.intitule}`),
        }),
      });
      const data = await res.json();
      setResumeIA(texte.id, data.resume ?? "Aucune réponse.");
    } catch {
      setResumeIA(texte.id, "Erreur lors de la génération du résumé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={() => router.back()} className="btn-ghost mb-4">
        <ArrowLeft size={16} /> Retour
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-sm font-mono font-bold text-brand-orange">{texte.reference}</span>
              <span className={`text-xs px-2 py-0.5 rounded ${texte.statut === "En vigueur" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                {texte.statut}
              </span>
              <DomaineBadge domaine={texte.domaine} />
            </div>
            <h1 className="text-xl font-bold text-navy-900">{texte.titre}</h1>
            <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-xs text-navy-600">
              <span><b>Type :</b> {texte.type}</span>
              <span><b>Publication :</b> {texte.datePublication}</span>
              <span><b>Source :</b> {texte.sourceBO}</span>
              <span><b>Thème :</b> {texte.theme}</span>
            </div>
            <a href={texte.url} target="_blank" rel="noreferrer" className="btn-ghost mt-3 inline-flex text-brand-greenDark">
              Consulter la source officielle <ExternalLink size={14} />
            </a>
          </Card>

          {/* Résumé technique */}
          <Card>
            <h2 className="text-sm font-semibold text-navy-900 mb-2">Résumé technique</h2>
            <p className="text-sm text-navy-700 leading-relaxed">{texte.resumeTechnique}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {texte.motsCles.map((m) => (
                <span key={m} className="text-[11px] rounded-full bg-navy-50 text-navy-600 px-2 py-0.5">#{m}</span>
              ))}
            </div>
          </Card>

          {/* Résumé IA (plus produit) */}
          <Card className="border-brand-green/40 bg-gradient-to-br from-brand-green/5 to-transparent">
            <div className="flex items-center justify-between mb-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Sparkles size={16} className="text-brand-green" /> Analyse IA — synthèse & impact
              </h2>
              <button className="btn-primary" onClick={genResume} disabled={loading}>
                {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                {texte.resumeIA ? "Régénérer" : "Générer"}
              </button>
            </div>
            {texte.resumeIA ? (
              <div className="text-sm text-navy-700 whitespace-pre-wrap leading-relaxed">{texte.resumeIA}</div>
            ) : (
              <p className="text-sm text-navy-500">
                Générez une synthèse en langage clair, l&apos;identification automatique des obligations
                et l&apos;impact opérationnel pour votre activité.
              </p>
            )}
          </Card>

          {/* Exigences */}
          <Card>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900 mb-3">
              <ListChecks size={16} /> Exigences réglementaires ({texte.exigences.length})
            </h2>
            <div className="space-y-3">
              {texte.exigences.map((ex) => (
                <div key={ex.id} className="rounded-lg border border-navy-100 p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-navy-900 bg-navy-50 rounded px-1.5 py-0.5">{ex.numero}</span>
                    <span className="text-sm font-medium text-navy-900">{ex.intitule}</span>
                  </div>
                  <p className="text-xs text-navy-600 mt-1.5">{ex.detail}</p>
                </div>
              ))}
            </div>
            {currentUser.role !== "client" && (
              <Link href="/conformite" className="btn-dark mt-4 inline-flex">
                Évaluer la conformité <CheckCircle2 size={15} />
              </Link>
            )}
          </Card>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-5">
          <Card>
            <h3 className="text-sm font-semibold text-navy-900 mb-3">État de conformité</h3>
            {relatedEvals.length === 0 ? (
              <p className="text-sm text-navy-500">Pas encore évalué sur vos sites.</p>
            ) : (
              <div className="space-y-2">
                {sites.map((s) => {
                  const se = relatedEvals.filter((e) => e.siteId === s.id);
                  if (se.length === 0) return null;
                  const conf = se.filter((e) => e.statut === "Conforme").length;
                  return (
                    <div key={s.id} className="rounded-lg bg-navy-50 p-2.5">
                      <div className="text-xs font-medium text-navy-900">{s.nom}</div>
                      <div className="text-[11px] text-navy-500 mt-0.5">
                        {conf}/{se.length} exigence(s) conforme(s)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {relatedActions.length > 0 && (
            <Card>
              <h3 className="text-sm font-semibold text-navy-900 mb-3">Actions liées</h3>
              <div className="space-y-2">
                {relatedActions.map((a) => (
                  <div key={a.id} className="rounded-lg border border-navy-100 p-2.5">
                    <div className="text-xs font-medium text-navy-900">{a.titre}</div>
                    <div className="text-[11px] text-navy-500 mt-0.5">Échéance {a.echeance}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
