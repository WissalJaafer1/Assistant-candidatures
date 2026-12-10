"use client";
import { useState } from "react";
import { Send, ExternalLink, X } from "lucide-react";
import { Company } from "@/lib/types";

type Props = {
  companies: Company[];
  update: (id: number, data: Partial<Company>) => void;
  sentToday: number;
  limit: number;
  configured: boolean;
  onSent: (count: number) => void;
  notify: (msg: string) => void;
};

export default function Drafts({ companies, update, sentToday, limit, configured, onSent, notify }: Props) {
  const drafts = companies.filter((c) => c.status === "brouillon");

  if (drafts.length === 0)
    return (
      <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-8 text-center text-sm text-zinc-500">
        Aucun brouillon. Va dans « Entreprises » et clique sur l'icône ✉️ pour préparer un email.
      </section>
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">Envoyés aujourd'hui : <b className="text-white">{sentToday} / {limit}</b></p>
      {drafts.map((c) => (
        <DraftCard key={c.id} c={c} update={update} disabled={sentToday >= limit} configured={configured} onSent={onSent} notify={notify} />
      ))}
    </div>
  );
}

function DraftCard({ c, update, disabled, configured, onSent, notify }: {
  c: Company; update: Props["update"]; disabled: boolean; configured: boolean;
  onSent: (n: number) => void; notify: (m: string) => void;
}) {
  const [checked, setChecked] = useState(false); // validation manuelle obligatoire
  const [sending, setSending] = useState(false);

  async function send() {
    if (!checked) return;
    setSending(true);
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: c.email, subject: c.subject, body: c.body, approved: true }),
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) return notify(data.error);

    const now = new Date().toISOString();
    update(c.id, c.isFollowUp ? { status: "envoye", followUpAt: now } : { status: "envoye", sentAt: now });
    onSent(data.sentToday);
    notify(`Email envoyé à ${c.name}` + (data.cvAttached ? " (CV joint)." : " ⚠️ sans CV (fichier introuvable)."));
  }

  // Ouvre Gmail avec l'email pré-rempli (solution de secours, CV à joindre à la main)
  const gmailLink = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(c.email)}&su=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`;

  function markSentManually() {
    const now = new Date().toISOString();
    update(c.id, c.isFollowUp ? { status: "envoye", followUpAt: now } : { status: "envoye", sentAt: now });
    notify(`${c.name} marquée comme envoyée.`);
  }

  const input = "w-full rounded-xl border border-zinc-700 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <article className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <b>{c.name}</b> {c.isFollowUp && <span className="ml-2 rounded-full bg-purple-900 px-2 py-0.5 text-xs text-purple-200">Relance</span>}
          <p className="text-xs text-zinc-500">À : {c.email}</p>
        </div>
        <button onClick={() => update(c.id, { status: c.isFollowUp ? "envoye" : "a_contacter" })} title="Annuler le brouillon" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800"><X size={17} /></button>
      </div>
      <input className={input + " mb-2"} value={c.subject} onChange={(e) => { update(c.id, { subject: e.target.value }); setChecked(false); }} />
      <textarea className={input + " h-56"} value={c.body} onChange={(e) => { update(c.id, { body: e.target.value }); setChecked(false); }} />

      <label className="my-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        J'ai relu cet email et j'approuve son envoi
      </label>

      <div className="flex flex-wrap gap-2">
        {configured && (
          <button onClick={send} disabled={!checked || sending || disabled}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-40">
            <Send size={16} /> {sending ? "Envoi..." : disabled ? "Limite du jour atteinte" : "Envoyer (avec CV)"}
          </button>
        )}
        <a href={gmailLink} target="_blank" className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800">
          <ExternalLink size={16} /> Ouvrir dans Gmail
        </a>
        <button onClick={markSentManually} className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-400 hover:bg-zinc-800">
          Marquer comme envoyé
        </button>
      </div>
    </article>
  );
}
