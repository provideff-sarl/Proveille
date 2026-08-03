"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useScopedData } from "@/lib/store";
import { Logo } from "@/components/ui";
import type { Role } from "@/lib/types";
import {
  LayoutDashboard,
  BookText,
  ClipboardCheck,
  ListTodo,
  Building2,
  Radar,
  Sparkles,
  Settings,
  ShieldCheck,
  Smartphone,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: Role[];
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: <LayoutDashboard size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/textes", label: "Base réglementaire", icon: <BookText size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/conformite", label: "Évaluation conformité", icon: <ClipboardCheck size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/actions", label: "Plan d'action", icon: <ListTodo size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/terrain", label: "Audit terrain", icon: <Smartphone size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/sites", label: "Sites & scoring", icon: <Building2 size={18} />, roles: ["admin", "gestionnaire"] },
  { href: "/assistant", label: "Assistant IA", icon: <Sparkles size={18} />, roles: ["admin", "gestionnaire", "client"] },
  { href: "/veille", label: "Veille automatisée", icon: <Radar size={18} />, roles: ["admin", "gestionnaire"] },
  { href: "/admin", label: "Administration", icon: <ShieldCheck size={18} />, roles: ["admin"] },
  { href: "/parametres", label: "Paramètres", icon: <Settings size={18} />, roles: ["admin", "gestionnaire", "client"] },
];

const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrateur",
  gestionnaire: "Gestionnaire",
  client: "Client",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, orgs, notifications, logout } = useScopedData();
  const [open, setOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  const items = NAV.filter((n) => n.roles.includes(currentUser.role));
  const org = orgs[0];
  const unread = notifications.filter((n) => !n.lu).length;

  function doLogout() {
    logout();
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex bg-navy-50">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static z-40 inset-y-0 left-0 w-64 bg-navy-900 text-white flex flex-col transition-transform ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <Logo light />
          <button className="lg:hidden text-white/70" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-brand-green text-navy-900 font-semibold"
                    : "text-navy-100/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                {n.icon}
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-2">
            <div
              className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: currentUser.avatarCouleur }}
            >
              {currentUser.nom.split(" ").map((s) => s[0]).join("").slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{currentUser.nom}</div>
              <div className="text-[11px] text-navy-100/60 truncate">{currentUser.fonction}</div>
            </div>
          </div>
          <button onClick={doLogout} className="mt-1 w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-navy-100/70 hover:bg-white/5 hover:text-white">
            <LogOut size={16} /> Déconnexion
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Contenu */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-navy-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-navy-700" onClick={() => setOpen(true)}>
              <Menu size={22} />
            </button>
            <div>
              <div className="text-sm font-semibold text-navy-900">
                {org ? org.nom : "Administration Provideff"}
              </div>
              <div className="text-[11px] text-navy-500">
                {ROLE_LABEL[currentUser.role]}
                {org ? ` · Offre ${org.offre}` : " · Accès transverse"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowNotif((s) => !s)}
                className="relative h-10 w-10 rounded-lg hover:bg-navy-50 flex items-center justify-center text-navy-700"
              >
                <Bell size={19} />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
              {showNotif && (
                <div className="absolute right-0 mt-2 w-80 card p-0 overflow-hidden z-30">
                  <div className="px-4 py-3 border-b border-navy-100 text-sm font-semibold text-navy-900">
                    Notifications
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-navy-100">
                    {notifications.length === 0 && (
                      <div className="p-4 text-sm text-navy-500">Aucune notification.</div>
                    )}
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-3.5 ${!n.lu ? "bg-brand-green/5" : ""}`}>
                        <div className="text-sm font-medium text-navy-900">{n.titre}</div>
                        <div className="text-xs text-navy-600 mt-0.5">{n.message}</div>
                        <div className="text-[10px] text-navy-400 mt-1">{n.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
