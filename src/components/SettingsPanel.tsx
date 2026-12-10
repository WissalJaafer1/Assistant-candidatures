"use client";
import { Settings, DEFAULT_SETTINGS } from "@/lib/types";

type Props = { settings: Settings; setSettings: (s: Settings) => void; configured: boolean; limit: number };

export default function SettingsPanel({ settings, setSettings, configured, limit }: Props) {
  const set = (k: keyof Settings, v: string | number) => setSettings({ ...settings, [k]: v });
  const input = "w-full rounded-xl border border-zinc-700 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500";
  const label = "mb-1 mt-4 block text-sm text-zinc-400";

  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
      <div className="mb-2 rounded-xl bg-zinc-900 p-3 text-sm">
        Gmail : <b className={configured ? "text-emerald-400" : "text-amber-400"}>{configured ? "configuré" : "non configuré (voir README)"}</b>
        {" · "}Limite : <b>{limit} emails / jour</b> · Envoi automatique : <b>désactivé</b>
      </div>

      <label className={label}>Mon nom (signature)</label>
      <input className={input} value={settings.myName} onChange={(e) => set("myName", e.target.value)} />
      <label className={label}>Mon école</label>
      <input className={input} value={settings.school} onChange={(e) => set("school", e.target.value)} />
      <label className={label}>Sujet de l'email</label>
      <input className={input} value={settings.subject} onChange={(e) => set("subject", e.target.value)} />
      <label className={label}>Modèle de candidature — variables : {"{entreprise}"} {"{nom}"} {"{ecole}"}</label>
      <textarea className={input + " h-56"} value={settings.body} onChange={(e) => set("body", e.target.value)} />
      <label className={label}>Modèle de relance</label>
      <textarea className={input + " h-40"} value={settings.followUpBody} onChange={(e) => set("followUpBody", e.target.value)} />
      <label className={label}>Relancer après (jours)</label>
      <input type="number" min={1} className={input} value={settings.followUpDays} onChange={(e) => set("followUpDays", Number(e.target.value))} />

      <button onClick={() => confirm("Remettre les modèles par défaut ?") && setSettings(DEFAULT_SETTINGS)}
        className="mt-5 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-400 hover:bg-zinc-800">
        Réinitialiser les modèles
      </button>
    </section>
  );
}
