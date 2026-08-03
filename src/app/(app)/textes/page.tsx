"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useScopedData } from "@/lib/store";
import { Card, SectionTitle, DomaineBadge } from "@/components/ui";
import type { Domaine, StatutTexte, TypeTexte } from "@/lib/types";
import { Search, FileText, ChevronRight } from "lucide-react";

const DOMAINES: (Domaine | "Tous")[] = [
  "Tous",
  "Santé & Sécurité",
  "Environnement",
  "Énergie",
  "Agroalimentaire",
];

export default function TextesPage() {
  const { textes } = useScopedData();
  const [q, setQ] = useState("");
  const [domaine, setDomaine] = useState<Domaine | "Tous">("Tous");
  const [type, setType] = useState<TypeTexte | "Tous">("Tous");
  const [statut, setStatut] = useState<StatutTexte | "Tous">("Tous");

  const types = useMemo(() => Array.from(new Set(textes.map((t) => t.type))), [textes]);
  const statuts = useMemo(() => Array.from(new Set(textes.map((t) => t.statut))), [textes]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return textes.filter((t) => {
      if (domaine !== "Tous" && t.domaine !== domaine) return false;
      if (type !== "Tous" && t.type !== type) return false;
      if (statut !== "Tous" && t.statut !== statut) return false;
      if (!needle) return true;
      return (
        t.titre.toLowerCase().includes(needle) ||
        t.reference.toLowerCase().includes(needle) ||
        t.theme.toLowerCase().includes(needle) ||
        t.motsCles.some((m) => m.toLowerCase().includes(needle))
      );
    });
  }, [textes, q, domaine, type, statut]);

  return (
    <div>
      <SectionTitle
        title="Base réglementaire"
        subtitle="Recherche multicritère dans la réglementation marocaine HSE & agroalimentaire."
        right={<span className="text-sm text-navy-500">{filtered.length} texte(s)</span>}
      />

      {/* Recherche + filtres */}
      <Card className="mb-5">
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
          <input
            className="input pl-10"
            placeholder="Rechercher par titre, référence, thème, mot-clé…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {DOMAINES.map((d) => (
            <button
              key={d}
              onClick={() => setDomaine(d)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                domaine === d
                  ? "bg-navy-900 text-white border-navy-900"
                  : "bg-white text-navy-700 border-navy-100 hover:border-navy-600"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:flex gap-3">
          <select className="input sm:w-48" value={type} onChange={(e) => setType(e.target.value as TypeTexte | "Tous")}>
            <option value="Tous">Tous les types</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select className="input sm:w-48" value={statut} onChange={(e) => setStatut(e.target.value as StatutTexte | "Tous")}>
            <option value="Tous">Tous les statuts</option>
            {statuts.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Liste */}
      <div className="space-y-3">
        {filtered.map((t) => (
          <Link key={t.id} href={`/textes/${t.id}`}>
            <Card className="hover:border-brand-green transition-colors cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-lg bg-navy-50 flex items-center justify-center text-navy-700 shrink-0">
                  <FileText size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-brand-orange">{t.reference}</span>
                    <span className="text-[11px] text-navy-400">·</span>
                    <span className="text-xs text-navy-500">{t.type}</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded ${t.statut === "En vigueur" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                      {t.statut}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-navy-900 mt-1">{t.titre}</h3>
                  <p className="text-xs text-navy-600 mt-1 line-clamp-2">{t.resumeTechnique}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <DomaineBadge domaine={t.domaine} />
                    <span className="text-[11px] text-navy-500">{t.theme}</span>
                    <span className="text-[11px] text-navy-400">· {t.exigences.length} exigence(s)</span>
                    <span className="text-[11px] text-navy-400">· {t.sourceBO}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="text-navy-300 shrink-0 self-center" />
              </div>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && (
          <Card className="text-center text-sm text-navy-500 py-10">
            Aucun texte ne correspond à ces critères.
          </Card>
        )}
      </div>
    </div>
  );
}
