"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/ui";
import { ShieldCheck, Sparkles, Radar, BarChart3 } from "lucide-react";

const DEMO = [
  { role: "Admin Provideff", email: "admin@provideff.com", desc: "Gère la base réglementaire, les clients, la veille", color: "#1A1F2E" },
  { role: "Gestionnaire (client)", email: "gestionnaire@atlasfood.ma", desc: "Pilote la conformité, les sites et le plan d'action", color: "#E8791E" },
  { role: "Client / utilisateur", email: "client@atlasfood.ma", desc: "Consulte les textes, preuves et tableau de bord", color: "#6ba428" },
];

export default function LoginPage() {
  const { login, loginWithPassword, mode } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState(mode === "demo" ? "gestionnaire@atlasfood.ma" : "");
  const [password, setPassword] = useState(mode === "demo" ? "demo" : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const ok = await loginWithPassword(email, password);
    setBusy(false);
    if (ok) router.push("/dashboard");
    else setError(mode === "demo" ? "Email inconnu. Utilisez un compte de démonstration." : "Identifiants incorrects.");
  }

  function quick(mail: string) {
    login(mail);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Panneau gauche — marketing */}
      <div className="hidden lg:flex flex-col justify-between bg-navy-900 text-white p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-green/10" />
        <div className="absolute right-10 bottom-10 h-56 w-56 rounded-full bg-brand-orange/10" />
        <Logo size={40} light />
        <div className="relative">
          <h1 className="text-3xl font-bold leading-tight">
            L&apos;outil de la veille<br />
            <span className="text-brand-green">réglementaire</span>
          </h1>
          <p className="mt-3 text-navy-100/80 max-w-md">
            Base réglementaire marocaine HSE &amp; agroalimentaire, évaluation de conformité
            exigence par exigence, plans d&apos;action et pilotage multi-sites — augmentés par l&apos;IA.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 max-w-md">
            {[
              { icon: <Sparkles size={18} />, t: "Résumés & assistant IA" },
              { icon: <Radar size={18} />, t: "Veille auto. Bulletin Officiel" },
              { icon: <BarChart3 size={18} />, t: "Scoring multi-sites" },
              { icon: <ShieldCheck size={18} />, t: "Plan d'action & preuves" },
            ].map((f) => (
              <div key={f.t} className="flex items-center gap-2.5 text-sm text-navy-100/90">
                <span className="text-brand-green">{f.icon}</span>
                {f.t}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-navy-100/50">
          Provideff — Bd Lalla Yacout, Casablanca · www.provideff.com
        </p>
      </div>

      {/* Panneau droit — connexion */}
      <div className="flex items-center justify-center p-6 bg-navy-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size={40} />
          </div>
          <div className="card p-8">
            <h2 className="text-xl font-bold text-navy-900">Connexion</h2>
            <p className="text-sm text-navy-600 mt-1">Accédez à votre espace sécurisé.</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@entreprise.ma"
                />
              </div>
              <div>
                <label className="label">Mot de passe</label>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button className="btn-primary w-full justify-center" type="submit" disabled={busy}>
                {busy ? "Connexion…" : "Se connecter"}
              </button>
            </form>

            <div className="mt-6" style={{ display: mode === "demo" ? "block" : "none" }}>
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-500 mb-2">
                Comptes de démonstration
              </p>
              <div className="space-y-2">
                {DEMO.map((d) => (
                  <button
                    key={d.email}
                    onClick={() => quick(d.email)}
                    className="w-full text-left rounded-lg border border-navy-100 p-3 hover:border-brand-green hover:bg-navy-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-sm font-semibold text-navy-900">{d.role}</span>
                    </div>
                    <div className="text-xs text-navy-600 mt-0.5">{d.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-navy-500 mt-4">
            © 2026 Provideff — We provide efficiency!
          </p>
        </div>
      </div>
    </div>
  );
}
