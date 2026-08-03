"use client";

import { useState, useRef, useEffect } from "react";
import { useScopedData } from "@/lib/store";
import { Card, SectionTitle } from "@/components/ui";
import { Sparkles, Send, Loader2, User } from "lucide-react";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Ce décret sur les déchets dangereux s'applique-t-il à mon usine agroalimentaire ?",
  "Quelles sont mes obligations en matière d'audit énergétique ?",
  "Résume les exigences de la loi 28-07 sur la sécurité sanitaire.",
  "Quel plan d'action pour une non-conformité sur la chaîne du froid ?",
];

export default function AssistantPage() {
  const { textes, currentUser } = useScopedData();
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Bonjour ! Je suis votre assistant conformité PRO'VEILLE. Posez-moi une question sur la réglementation HSE ou agroalimentaire marocaine, l'applicabilité d'un texte, ou la conduite d'un plan d'action.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: content,
          contexte: {
            secteur: currentUser.orgId ? "Agroalimentaire / multi-sites" : "Portefeuille clients",
            textes: textes.map((t) => `${t.reference} — ${t.titre} (${t.domaine})`),
          },
        }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reponse ?? "…" }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Erreur de connexion à l'assistant." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SectionTitle
        title="Assistant conformité IA"
        subtitle="Interrogez votre base réglementaire en langage naturel."
      />
      <Card className="p-0 overflow-hidden flex flex-col" >
        <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[46vh] max-h-[58vh]">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.role === "user" ? "bg-navy-900 text-white" : "bg-brand-green/20 text-brand-greenDark"
                }`}
              >
                {m.role === "user" ? <User size={16} /> : <Sparkles size={16} />}
              </div>
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm max-w-[80%] whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-navy-900 text-white rounded-tr-sm"
                    : "bg-navy-50 text-navy-800 rounded-tl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-brand-green/20 text-brand-greenDark flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div className="bg-navy-50 rounded-2xl px-4 py-3">
                <Loader2 size={16} className="animate-spin text-navy-500" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length <= 1 && (
          <div className="px-5 pb-2 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="text-xs rounded-full border border-navy-100 px-3 py-1.5 text-navy-700 hover:border-brand-green hover:bg-navy-50">
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-navy-100 p-3 flex gap-2">
          <input
            className="input"
            placeholder="Écrivez votre question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button className="btn-primary" onClick={() => send()} disabled={loading}>
            <Send size={16} />
          </button>
        </div>
      </Card>
      <p className="text-[11px] text-navy-500 mt-2">
        L&apos;assistant s&apos;appuie sur votre base réglementaire. Vérifiez toujours les textes officiels avant décision.
      </p>
    </div>
  );
}
