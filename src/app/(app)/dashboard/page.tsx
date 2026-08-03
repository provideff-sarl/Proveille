"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useScopedData } from "@/lib/store";
import { calculerScore, couleurScore } from "@/lib/scoring";
import { Card, Kpi, ScoreGauge, SectionTitle, ActionPill, DomaineBadge } from "@/components/ui";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import {
  BookText,
  AlertTriangle,
  ListTodo,
  Building2,
  TrendingUp,
  Radar,
} from "lucide-react";

export default function DashboardPage() {
  const { currentUser, textes, evaluations, actions, sites, veille, allOrgs } = useScopedData();
  const isAdmin = currentUser.role === "admin";

  const global = useMemo(() => calculerScore(evaluations), [evaluations]);

  const scoreParSite = useMemo(
    () =>
      sites.map((s) => {
        const r = calculerScore(evaluations.filter((e) => e.siteId === s.id));
        return { nom: s.nom, ville: s.ville, score: r.score, orgId: s.orgId };
      }),
    [sites, evaluations],
  );

  const distribution = useMemo(() => {
    const d = {
      Conforme: global.conformes,
      "Partiellement conforme": global.partiels,
      "Non conforme": global.nonConformes,
      "Non applicable": global.nonApplicables,
      "À évaluer": global.aEvaluer,
    };
    const colors: Record<string, string> = {
      Conforme: "#8EC73A",
      "Partiellement conforme": "#E8791E",
      "Non conforme": "#dc2626",
      "Non applicable": "#cbd0da",
      "À évaluer": "#94a3b8",
    };
    return Object.entries(d)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value, fill: colors[name] }));
  }, [global]);

  const actionsRetard = actions.filter((a) => a.statut === "En retard").length;
  const actionsOuvertes = actions.filter(
    (a) => a.statut !== "Terminée" && a.statut !== "Annulée",
  ).length;
  const nonConformites = evaluations.filter((e) => e.statut === "Non conforme").length;
  const nouveauxTextes = veille.filter((v) => v.statut === "Nouveau").length;

  return (
    <div>
      <SectionTitle
        title={`Bonjour, ${currentUser.nom.split(" ")[0]} 👋`}
        subtitle={
          isAdmin
            ? "Vue portefeuille — l'ensemble des clients Provideff."
            : "Voici l'état de votre conformité réglementaire en temps réel."
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Kpi label="Textes applicables" value={textes.length} accent="#1A1F2E" icon={<BookText size={20} />} hint={`${textes.reduce((n, t) => n + t.exigences.length, 0)} exigences`} />
        <Kpi label="Non-conformités" value={nonConformites} accent="#dc2626" icon={<AlertTriangle size={20} />} hint="à traiter" />
        <Kpi label="Actions ouvertes" value={actionsOuvertes} accent="#E8791E" icon={<ListTodo size={20} />} hint={`${actionsRetard} en retard`} />
        <Kpi label={isAdmin ? "Clients / sites" : "Sites suivis"} value={isAdmin ? `${allOrgs.length} / ${sites.length}` : sites.length} accent="#8EC73A" icon={<Building2 size={20} />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score global */}
        <Card className="flex flex-col items-center justify-center">
          <div className="text-sm font-semibold text-navy-900 mb-3 self-start">
            Score de conformité global
          </div>
          <ScoreGauge score={global.score} size={150} />
          <div className="mt-4 grid grid-cols-3 gap-2 w-full text-center">
            <div>
              <div className="text-lg font-bold" style={{ color: "#8EC73A" }}>{global.conformes}</div>
              <div className="text-[11px] text-navy-500">Conformes</div>
            </div>
            <div>
              <div className="text-lg font-bold" style={{ color: "#E8791E" }}>{global.partiels}</div>
              <div className="text-[11px] text-navy-500">Partiels</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-600">{global.nonConformes}</div>
              <div className="text-[11px] text-navy-500">Non conf.</div>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-navy-500">
            Couverture d&apos;évaluation : {global.couverture}%
          </div>
        </Card>

        {/* Score par site */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-navy-900">
              Conformité par site {isAdmin && "(tous clients)"}
            </div>
            <Link href="/sites" className="text-xs text-brand-greenDark hover:underline">
              Détail multi-sites →
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={scoreParSite} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
              <XAxis dataKey="nom" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={50} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${v}%`, "Score"]} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {scoreParSite.map((s, i) => (
                  <Cell key={i} fill={couleurScore(s.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Répartition */}
        <Card>
          <div className="text-sm font-semibold text-navy-900 mb-2">Répartition des exigences</div>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {distribution.map((d, i) => (
                  <Cell key={i} fill={d.fill} />
                ))}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Actions prioritaires */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-navy-900">Actions prioritaires</div>
            <Link href="/actions" className="text-xs text-brand-greenDark hover:underline">
              Tout le plan d&apos;action →
            </Link>
          </div>
          <div className="space-y-2">
            {actions
              .filter((a) => a.statut !== "Terminée" && a.statut !== "Annulée")
              .sort((a, b) => a.echeance.localeCompare(b.echeance))
              .slice(0, 5)
              .map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-lg border border-navy-100 p-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-navy-900 truncate">{a.titre}</div>
                    <div className="text-xs text-navy-500">
                      Échéance {a.echeance} · {a.responsable}
                    </div>
                  </div>
                  <div className="w-24 hidden sm:block">
                    <div className="h-1.5 bg-navy-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-green" style={{ width: `${a.avancement}%` }} />
                    </div>
                  </div>
                  <ActionPill statut={a.statut} />
                </div>
              ))}
            {actionsOuvertes === 0 && (
              <div className="text-sm text-navy-500 py-4 text-center">Aucune action ouverte 🎉</div>
            )}
          </div>
        </Card>
      </div>

      {/* Veille */}
      {(currentUser.role === "admin" || currentUser.role === "gestionnaire") && (
        <Card className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <Radar size={16} className="text-brand-orange" /> Nouveaux textes détectés ({nouveauxTextes})
            </div>
            <Link href="/veille" className="text-xs text-brand-greenDark hover:underline">
              Voir la veille →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {veille.slice(0, 4).map((v) => (
              <div key={v.id} className="rounded-lg border border-navy-100 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-navy-500">{v.reference}</span>
                  <span className="text-xs font-semibold" style={{ color: couleurScore(v.scoreIA) }}>
                    {v.scoreIA}% pertinent
                  </span>
                </div>
                <div className="text-sm font-medium text-navy-900 mt-1">{v.titre}</div>
                <div className="mt-2 flex items-center gap-2">
                  {v.domaine !== "À qualifier" ? (
                    <DomaineBadge domaine={v.domaine} />
                  ) : (
                    <span className="text-xs text-navy-500">À qualifier</span>
                  )}
                  <span className="text-[11px] text-navy-400">{v.sourceBO}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
