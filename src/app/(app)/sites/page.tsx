"use client";

import { useMemo, useState } from "react";
import { useScopedData } from "@/lib/store";
import { calculerScore, couleurScore } from "@/lib/scoring";
import { Card, SectionTitle } from "@/components/ui";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar as RRadar,
  Tooltip,
} from "recharts";
import { Building2, Users, MapPin, Plus, Trash2, X } from "lucide-react";
import type { Domaine } from "@/lib/types";

const DOMAINES: Domaine[] = ["Santé & Sécurité", "Environnement", "Énergie", "Agroalimentaire"];

export default function SitesPage() {
  const { sites, evaluations, textes, allOrgs, currentUser, addSite, deleteSite } = useScopedData();
  const [modal, setModal] = useState(false);
  const [f, setF] = useState({ nom: "", ville: "", effectif: 50, activite: "" });
  const canEdit = currentUser.role === "admin" || currentUser.role === "gestionnaire";

  function submit() {
    if (!f.nom.trim()) return;
    addSite({ orgId: currentUser.orgId ?? allOrgs[0]?.id ?? "org-acme", nom: f.nom, ville: f.ville, effectif: Number(f.effectif) || 0, activite: f.activite });
    setF({ nom: "", ville: "", effectif: 50, activite: "" });
    setModal(false);
  }

  const perSite = useMemo(
    () =>
      sites.map((s) => {
        const se = evaluations.filter((e) => e.siteId === s.id);
        const global = calculerScore(se);
        const parDomaine = DOMAINES.map((d) => {
          const texteIds = new Set(textes.filter((t) => t.domaine === d).map((t) => t.id));
          const de = se.filter((e) => texteIds.has(e.texteId));
          return { domaine: d, score: calculerScore(de).score, count: de.length };
        });
        return { site: s, global, parDomaine };
      }),
    [sites, evaluations, textes],
  );

  // Données radar : un axe par domaine, une série par site
  const radarData = useMemo(() => {
    return DOMAINES.map((d) => {
      const row: Record<string, string | number> = { domaine: d.replace(" & ", "/") };
      perSite.forEach((ps) => {
        row[ps.site.nom] = ps.parDomaine.find((x) => x.domaine === d)?.score ?? 0;
      });
      return row;
    });
  }, [perSite]);

  const palette = ["#8EC73A", "#E8791E", "#1A1F2E", "#3b82f6", "#a855f7"];

  return (
    <div>
      <SectionTitle
        title="Sites & scoring"
        subtitle="Benchmark de conformité consolidé entre vos sites — heatmap et profil par domaine."
        right={canEdit ? <button className="btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Ajouter un site</button> : undefined}
      />

      {/* Cartes site */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {perSite.map(({ site, global }) => (
          <Card key={site.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-navy-900 font-semibold">
                  <Building2 size={16} /> {site.nom}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-navy-500">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {site.ville}</span>
                  <span className="flex items-center gap-1"><Users size={12} /> {site.effectif}</span>
                </div>
                {currentUser.role === "admin" && (
                  <div className="text-[11px] text-navy-400 mt-1">
                    {allOrgs.find((o) => o.id === site.orgId)?.nom}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold" style={{ color: couleurScore(global.score) }}>
                  {global.score}%
                </div>
                <div className="text-[11px] text-navy-500">{site.activite}</div>
                {canEdit && (
                  <button className="btn-ghost !px-1.5 !py-1 text-xs text-red-600 mt-1" onClick={() => deleteSite(site.id)} title="Supprimer le site">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 flex gap-1 text-[11px]">
              <span className="text-green-700">{global.conformes} conf.</span>
              <span className="text-amber-700">· {global.partiels} part.</span>
              <span className="text-red-600">· {global.nonConformes} n.c.</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Heatmap */}
        <Card className="p-0 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-navy-100 text-sm font-semibold text-navy-900">
            Heatmap conformité (site × domaine)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-navy-500">
                  <th className="text-left px-4 py-2">Site</th>
                  {DOMAINES.map((d) => (
                    <th key={d} className="px-2 py-2 text-center font-medium">{d.replace(" & ", "/")}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {perSite.map(({ site, parDomaine }) => (
                  <tr key={site.id} className="border-t border-navy-100">
                    <td className="px-4 py-2 font-medium text-navy-900 whitespace-nowrap">{site.nom}</td>
                    {parDomaine.map((pd) => (
                      <td key={pd.domaine} className="px-2 py-2 text-center">
                        {pd.count > 0 ? (
                          <span
                            className="inline-block w-full rounded py-1.5 text-xs font-semibold text-white"
                            style={{ background: couleurScore(pd.score) }}
                          >
                            {pd.score}%
                          </span>
                        ) : (
                          <span className="text-navy-300 text-xs">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Radar */}
        <Card>
          <div className="text-sm font-semibold text-navy-900 mb-2">Profil de conformité par domaine</div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData} outerRadius={100}>
              <PolarGrid />
              <PolarAngleAxis dataKey="domaine" tick={{ fontSize: 11 }} />
              {perSite.map((ps, i) => (
                <RRadar
                  key={ps.site.id}
                  name={ps.site.nom}
                  dataKey={ps.site.nom}
                  stroke={palette[i % palette.length]}
                  fill={palette[i % palette.length]}
                  fillOpacity={0.15}
                />
              ))}
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
          <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-navy-900">Ajouter un site</h3>
              <button onClick={() => setModal(false)} className="text-navy-400 hover:text-navy-700"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div><label className="label">Nom *</label><input className="input" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Ville</label><input className="input" value={f.ville} onChange={(e) => setF({ ...f, ville: e.target.value })} /></div>
                <div><label className="label">Effectif</label><input className="input" type="number" value={f.effectif} onChange={(e) => setF({ ...f, effectif: Number(e.target.value) })} /></div>
              </div>
              <div><label className="label">Activité</label><input className="input" value={f.activite} onChange={(e) => setF({ ...f, activite: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-ghost" onClick={() => setModal(false)}>Annuler</button>
              <button className="btn-primary" onClick={submit}>Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
