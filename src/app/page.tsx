"use client";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, LayoutDashboard, Mail, CalendarClock, Settings as SettingsIcon, ShieldCheck } from "lucide-react";
import { Company, Settings, DEFAULT_SETTINGS, fillTemplate, daysSince, STATUS_LABELS, Status } from "@/lib/types";
import { useLocalStorage } from "@/lib/useLocalStorage";
import Companies, { newCompany } from "@/components/Companies";
import Drafts from "@/components/Drafts";
import FollowUps from "@/components/FollowUps";
import SettingsPanel from "@/components/SettingsPanel";

// Quelques entreprises d'exemple (au premier lancement)
const EXAMPLES: Company[] = [
  newCompany("GSDI", "contact@gsdi.tn", "A"),
  newCompany("Iliade Consulting", "asma.cherif@iliadeconsulting.com", "A"),
  newCompany("Orange Tunisie", "rim.sboui@orange.com", "B"),
];

const SECTIONS = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "companies", label: "Entreprises", icon: BriefcaseBusiness },
  { id: "drafts", label: "Emails", icon: Mail },
  { id: "followups", label: "Relances", icon: CalendarClock },
  { id: "settings", label: "Paramètres", icon: SettingsIcon },
];

export default function Home() {
  const [companies, setCompanies] = useLocalStorage<Company[]>("companies", EXAMPLES);
  const [settings, setSettings] = useLocalStorage<Settings>("settings", DEFAULT_SETTINGS);
  const [section, setSection] = useState("dashboard");
  const [notice, setNotice] = useState("");
  const [mail, setMail] = useState({ sentToday: 0, limit: 10, configured: false });

  // Récupère le compteur d'envois du jour depuis le serveur
  useEffect(() => {
    fetch("/api/send").then((r) => r.json()).then(setMail).catch(() => {});
  }, []);

  function notify(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 5000);
  }

  const update = (id: number, data: Partial<Company>) =>
    setCompanies((v) => v.map((c) => (c.id === id ? { ...c, ...data } : c)));

  // Crée le brouillon de candidature à partir du modèle
  function prepareDraft(c: Company) {
    update(c.id, { status: "brouillon", isFollowUp: false, subject: settings.subject, body: fillTemplate(settings.body, c, settings) });
    notify(`Brouillon prêt pour ${c.name}. Relis-le dans « Emails ».`);
  }

  // Crée le brouillon de relance
  function prepareFollowUp(c: Company) {
    update(c.id, { status: "brouillon", isFollowUp: true, subject: "Relance – " + settings.subject, body: fillTemplate(settings.followUpBody, c, settings) });
    setSection("drafts");
  }

  // Statistiques
  const count = (s: Status) => companies.filter((c) => c.status === s).length;
  const toFollowUp = companies.filter((c) => c.status === "envoye" && !c.followUpAt && daysSince(c.sentAt) >= settings.followUpDays).length;
  const stats = [
    { label: "Entreprises", value: companies.length },
    { label: "Brouillons à relire", value: count("brouillon") },
    { label: "Envoyés aujourd'hui", value: `${mail.sentToday} / ${mail.limit}` },
    { label: "Relances à faire", value: toFollowUp },
  ];

  return (
    <main className="min-h-screen">
      {/* Menu ordinateur */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-zinc-800 bg-[#0d0d0f] p-5 lg:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3"><BriefcaseBusiness size={20} /></div>
          <div><b>Assistant PFE</b><p className="text-xs text-zinc-500">Candidatures 2027</p></div>
        </div>
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => setSection(s.id)}
            className={`mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm ${section === s.id ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900"}`}>
            <s.icon size={16} /> {s.label}
          </button>
        ))}
        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-zinc-400">
          <p className="flex items-center gap-2 text-sm text-zinc-200"><ShieldCheck className="text-emerald-400" size={16} /> Validation obligatoire</p>
          Max {mail.limit} emails / jour
        </div>
      </aside>

      <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-8 lg:ml-60">
        <h1 className="mb-6 text-2xl font-semibold">{SECTIONS.find((s) => s.id === section)?.label}</h1>

        {notice && <div className="mb-4 rounded-xl border border-emerald-900 bg-emerald-950/50 p-3 text-sm text-emerald-200">{notice}</div>}

        {section === "dashboard" && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-zinc-800 bg-[#151517] p-4">
                  <p className="text-xs text-zinc-400">{s.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{s.value}</p>
                </div>
              ))}
            </div>
            <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
              <h2 className="mb-3 font-semibold">Suivi par statut</h2>
              {(Object.keys(STATUS_LABELS) as Status[]).map((s) => {
                const n = count(s);
                const pct = companies.length ? (n / companies.length) * 100 : 0;
                return (
                  <div key={s} className="mb-3">
                    <div className="mb-1 flex justify-between text-sm"><span className="text-zinc-400">{STATUS_LABELS[s]}</span><b>{n}</b></div>
                    <div className="h-2 rounded-full bg-zinc-800"><div className="h-2 rounded-full bg-blue-600" style={{ width: pct + "%" }} /></div>
                  </div>
                );
              })}
            </section>
            {!mail.configured && (
              <p className="mt-4 rounded-xl border border-amber-900 bg-amber-950/40 p-3 text-sm text-amber-200">
                Gmail n'est pas configuré : tu peux quand même utiliser « Ouvrir dans Gmail ». Voir le README pour l'envoi avec CV.
              </p>
            )}
          </>
        )}

        {section === "companies" && <Companies companies={companies} setCompanies={setCompanies} prepareDraft={prepareDraft} notify={notify} />}
        {section === "drafts" && (
          <Drafts companies={companies} update={update} sentToday={mail.sentToday} limit={mail.limit} configured={mail.configured}
            onSent={(n) => setMail((m) => ({ ...m, sentToday: n }))} notify={notify} />
        )}
        {section === "followups" && <FollowUps companies={companies} followUpDays={settings.followUpDays} update={update} prepareFollowUp={prepareFollowUp} />}
        {section === "settings" && <SettingsPanel settings={settings} setSettings={setSettings} configured={mail.configured} limit={mail.limit} />}
      </div>

      {/* Menu mobile */}
      <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-zinc-800 bg-[#0c0c0e]/95 py-2 backdrop-blur lg:hidden">
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => setSection(s.id)}
            className={`flex flex-col items-center gap-1 px-2 py-1 text-[10px] ${section === s.id ? "text-blue-400" : "text-zinc-500"}`}>
            <s.icon size={17} />{s.label}
          </button>
        ))}
      </nav>
    </main>
  );
}
