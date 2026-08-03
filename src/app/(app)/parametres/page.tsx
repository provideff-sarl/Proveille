"use client";

import { useState, useEffect } from "react";
import { useScopedData } from "@/lib/store";
import { Card, SectionTitle } from "@/components/ui";
import { Bell, Mail, Smartphone, Shield, Check, Plug, Sparkles, Database, Radar, Loader2 } from "lucide-react";

interface Health {
  supabase: boolean;
  supabaseService: boolean;
  ia: boolean;
  iaModel: string;
  email: boolean;
  veilleCron: boolean;
}

function IntegrationsPanel() {
  const [health, setHealth] = useState<Health | null>(null);
  const [test, setTest] = useState<string>("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => {});
  }, []);

  async function testIA() {
    setTesting(true);
    setTest("");
    try {
      const r = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: "Réponds simplement 'OK' pour confirmer que l'IA est active.", contexte: {} }),
      });
      const d = await r.json();
      setTest(d.reponse ?? "—");
    } catch {
      setTest("Erreur de connexion.");
    } finally {
      setTesting(false);
    }
  }

  const items = [
    { key: "supabase", icon: <Database size={16} />, label: "Backend Supabase (base + auth)", on: health?.supabase },
    { key: "ia", icon: <Sparkles size={16} />, label: `IA Anthropic (${health?.iaModel ?? "—"})`, on: health?.ia },
    { key: "email", icon: <Mail size={16} />, label: "Alertes email (Resend)", on: health?.email },
    { key: "cron", icon: <Radar size={16} />, label: "Veille Bulletin Officiel (cron)", on: health?.veilleCron },
  ];

  return (
    <Card className="lg:col-span-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-900"><Plug size={16} /> État des intégrations</h3>
        <button className="btn-ghost text-xs" onClick={testIA} disabled={testing}>
          {testing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} Tester l&apos;IA
        </button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((it) => (
          <div key={it.key} className="rounded-lg border border-navy-100 p-3">
            <div className="flex items-center gap-2 text-navy-700">{it.icon}<span className="text-xs font-medium">{it.label}</span></div>
            <div className="mt-2">
              {health == null ? (
                <span className="text-[11px] text-navy-400">Vérification…</span>
              ) : it.on ? (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-100 text-green-700">● Configuré</span>
              ) : (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">○ Mode démo</span>
              )}
            </div>
          </div>
        ))}
      </div>
      {test && (
        <div className="mt-3 rounded-lg bg-navy-50 p-3 text-xs text-navy-700 whitespace-pre-wrap">
          <b>Réponse IA :</b> {test}
        </div>
      )}
      <p className="text-[11px] text-navy-500 mt-3">
        Renseignez les clés dans les variables d&apos;environnement (voir <code className="bg-navy-50 px-1 rounded">.env.example</code>) pour activer chaque module.
      </p>
    </Card>
  );
}

export default function ParametresPage() {
  const { currentUser, orgs } = useScopedData();
  const org = orgs[0];
  const [prefs, setPrefs] = useState({
    emailNouveauTexte: true,
    emailEcheance: true,
    emailHebdo: false,
    push: true,
    domaines: {
      "Santé & Sécurité": true,
      Environnement: true,
      Énergie: true,
      Agroalimentaire: true,
    } as Record<string, boolean>,
  });

  function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
    return (
      <button
        onClick={onClick}
        className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-brand-green" : "bg-navy-100"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    );
  }

  return (
    <div>
      <SectionTitle title="Paramètres" subtitle="Profil, notifications et préférences de veille." />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-sm font-semibold text-navy-900 mb-3">Profil</h3>
          <div className="flex items-center gap-3 mb-4">
            <div className="h-14 w-14 rounded-full flex items-center justify-center text-white font-bold" style={{ background: currentUser.avatarCouleur }}>
              {currentUser.nom.split(" ").map((s) => s[0]).join("").slice(0, 2)}
            </div>
            <div>
              <div className="font-semibold text-navy-900">{currentUser.nom}</div>
              <div className="text-xs text-navy-500">{currentUser.fonction}</div>
            </div>
          </div>
          <dl className="text-sm space-y-2">
            <div className="flex justify-between"><dt className="text-navy-500">Email</dt><dd className="text-navy-900">{currentUser.email}</dd></div>
            <div className="flex justify-between"><dt className="text-navy-500">Rôle</dt><dd className="text-navy-900 capitalize">{currentUser.role}</dd></div>
            <div className="flex justify-between"><dt className="text-navy-500">Organisation</dt><dd className="text-navy-900">{org?.nom ?? "Provideff"}</dd></div>
            {org && <div className="flex justify-between"><dt className="text-navy-500">Offre</dt><dd className="text-navy-900">{org.offre}</dd></div>}
          </dl>
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-900 mb-4">
            <Bell size={16} /> Notifications
          </h3>
          <div className="space-y-3">
            {[
              { key: "emailNouveauTexte", icon: <Mail size={15} />, label: "Alerte email — nouveau texte applicable" },
              { key: "emailEcheance", icon: <Mail size={15} />, label: "Alerte email — échéance de plan d'action" },
              { key: "emailHebdo", icon: <Mail size={15} />, label: "Synthèse hebdomadaire de veille" },
              { key: "push", icon: <Smartphone size={15} />, label: "Notifications push (application mobile)" },
            ].map((r) => (
              <div key={r.key} className="flex items-center justify-between rounded-lg border border-navy-100 px-4 py-3">
                <div className="flex items-center gap-2.5 text-sm text-navy-800">
                  <span className="text-navy-500">{r.icon}</span> {r.label}
                </div>
                <Toggle on={(prefs as any)[r.key]} onClick={() => setPrefs((p) => ({ ...p, [r.key]: !(p as any)[r.key] }))} />
              </div>
            ))}
          </div>

          <h4 className="text-sm font-semibold text-navy-900 mt-6 mb-3">Domaines suivis</h4>
          <div className="grid sm:grid-cols-2 gap-2">
            {Object.keys(prefs.domaines).map((d) => (
              <button
                key={d}
                onClick={() => setPrefs((p) => ({ ...p, domaines: { ...p.domaines, [d]: !p.domaines[d] } }))}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm ${
                  prefs.domaines[d] ? "border-brand-green bg-brand-green/5 text-navy-900" : "border-navy-100 text-navy-500"
                }`}
              >
                {d}
                {prefs.domaines[d] && <Check size={16} className="text-brand-greenDark" />}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-navy-500 bg-navy-50 rounded-lg px-4 py-3">
            <Shield size={15} /> Vos données sont hébergées dans un domaine privé et sécurisé, isolé par client (multi-tenant).
          </div>
        </Card>

        {currentUser.role !== "client" && <IntegrationsPanel />}
      </div>
    </div>
  );
}
