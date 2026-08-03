"use client";

import React from "react";
import type {
  StatutConformite,
  StatutAction,
  Priorite,
  Domaine,
} from "@/lib/types";

// ─── Logo PRO'VEILLE ─────────────────────────────────────────────────────────
export function Logo({ size = 34, light = false }: { size?: number; light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="22" fill="#1A1F2E" />
        <path d="M13 20c4-6 12-8 18-4" stroke="#8EC73A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M35 28c-4 6-12 8-18 4" stroke="#9aa1af" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="24" r="4.5" fill="#8EC73A" />
      </svg>
      <div className="leading-none">
        <div className={`font-bold text-[17px] tracking-tight ${light ? "text-white" : "text-navy-900"}`}>
          PRO<span className="text-brand-green">&apos;</span>VEILLE
        </div>
        <div className={`text-[10px] ${light ? "text-navy-100/70" : "text-navy-600"}`}>
          by Provideff
        </div>
      </div>
    </div>
  );
}

// ─── Cartes ──────────────────────────────────────────────────────────────────
export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

export function SectionTitle({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <div>
        <h1 className="text-xl font-bold text-navy-900">{title}</h1>
        {subtitle && <p className="text-sm text-navy-600 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

// ─── Pastilles de statut ─────────────────────────────────────────────────────
const CONF_COLORS: Record<StatutConformite, string> = {
  Conforme: "bg-green-100 text-green-800 border-green-200",
  "Partiellement conforme": "bg-amber-100 text-amber-800 border-amber-200",
  "Non conforme": "bg-red-100 text-red-800 border-red-200",
  "Non applicable": "bg-navy-50 text-navy-600 border-navy-100",
  "À évaluer": "bg-slate-100 text-slate-600 border-slate-200",
};

export function ConfPill({ statut }: { statut: StatutConformite }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${CONF_COLORS[statut]}`}>
      {statut}
    </span>
  );
}

const ACTION_COLORS: Record<StatutAction, string> = {
  "À faire": "bg-slate-100 text-slate-700 border-slate-200",
  "En cours": "bg-blue-100 text-blue-800 border-blue-200",
  "En retard": "bg-red-100 text-red-800 border-red-200",
  Terminée: "bg-green-100 text-green-800 border-green-200",
  Annulée: "bg-navy-50 text-navy-500 border-navy-100",
};

export function ActionPill({ statut }: { statut: StatutAction }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${ACTION_COLORS[statut]}`}>
      {statut}
    </span>
  );
}

const PRIO_COLORS: Record<Priorite, string> = {
  Faible: "bg-slate-100 text-slate-600",
  Moyenne: "bg-blue-100 text-blue-700",
  Haute: "bg-amber-100 text-amber-800",
  Critique: "bg-red-100 text-red-800",
};

export function PrioBadge({ priorite }: { priorite: Priorite }) {
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${PRIO_COLORS[priorite]}`}>
      {priorite}
    </span>
  );
}

const DOM_COLORS: Record<Domaine, string> = {
  "Santé & Sécurité": "bg-red-50 text-red-700 border-red-200",
  Environnement: "bg-green-50 text-green-700 border-green-200",
  Énergie: "bg-amber-50 text-amber-700 border-amber-200",
  Agroalimentaire: "bg-orange-50 text-orange-700 border-orange-200",
};

export function DomaineBadge({ domaine }: { domaine: Domaine }) {
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${DOM_COLORS[domaine] ?? "bg-navy-50 text-navy-600 border-navy-100"}`}>
      {domaine}
    </span>
  );
}

// ─── Jauge circulaire de score ───────────────────────────────────────────────
export function ScoreGauge({
  score,
  size = 120,
  label = "Conformité",
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const color = score >= 85 ? "#8EC73A" : score >= 60 ? "#E8791E" : "#dc2626";
  const dash = (score / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e3e5ea" strokeWidth="10" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-navy-900">{score}%</span>
        <span className="text-[10px] uppercase tracking-wide text-navy-600">{label}</span>
      </div>
    </div>
  );
}

// ─── KPI ─────────────────────────────────────────────────────────────────────
export function Kpi({
  label,
  value,
  hint,
  accent = "#1A1F2E",
  icon,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  accent?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="card p-4 flex items-center gap-4">
      {icon && (
        <div className="h-11 w-11 rounded-lg flex items-center justify-center" style={{ background: `${accent}15`, color: accent }}>
          {icon}
        </div>
      )}
      <div>
        <div className="text-2xl font-bold text-navy-900 leading-none">{value}</div>
        <div className="text-xs text-navy-600 mt-1">{label}</div>
        {hint && <div className="text-[11px] text-navy-500 mt-0.5">{hint}</div>}
      </div>
    </div>
  );
}
