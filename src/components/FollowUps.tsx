"use client";
import { CalendarClock, Check, X } from "lucide-react";
import { Company, daysSince } from "@/lib/types";

type Props = {
  companies: Company[];
  followUpDays: number;
  update: (id: number, data: Partial<Company>) => void;
  prepareFollowUp: (c: Company) => void;
};

export default function FollowUps({ companies, followUpDays, update, prepareFollowUp }: Props) {
  const sent = companies.filter((c) => c.status === "envoye");

  if (sent.length === 0)
    return <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-8 text-center text-sm text-zinc-500">Aucune candidature envoyée pour l'instant.</section>;

  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
      <p className="mb-4 text-sm text-zinc-500">Une relance est proposée après {followUpDays} jours sans réponse (une seule relance par entreprise).</p>
      {sent.map((c) => {
        const days = daysSince(c.sentAt);
        const needFollowUp = !c.followUpAt && days >= followUpDays;
        return (
          <div key={c.id} className={`mb-2 flex flex-wrap items-center gap-3 rounded-xl border p-3 ${needFollowUp ? "border-amber-700 bg-amber-950/30" : "border-zinc-800 bg-zinc-900"}`}>
            <div className="min-w-0 flex-1">
              <b>{c.name}</b>
              <p className="text-xs text-zinc-500">
                Envoyé il y a {days} jour(s){c.followUpAt && ` · relancé il y a ${daysSince(c.followUpAt)} jour(s)`}
              </p>
            </div>
            {needFollowUp && (
              <button onClick={() => prepareFollowUp(c)} className="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold hover:bg-amber-500">
                <CalendarClock size={14} /> Préparer relance
              </button>
            )}
            <button onClick={() => update(c.id, { status: "reponse" })} className="flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-emerald-300 hover:bg-zinc-800"><Check size={14} /> Réponse</button>
            <button onClick={() => update(c.id, { status: "refus" })} className="flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-red-300 hover:bg-zinc-800"><X size={14} /> Refus</button>
          </div>
        );
      })}
    </section>
  );
}
