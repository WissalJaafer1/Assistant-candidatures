"use client";
import { useState } from "react";
import * as XLSX from "xlsx";
import { Plus, Search, Trash2, Upload, Mail } from "lucide-react";
import { Company, Status, STATUS_LABELS, STATUS_COLORS } from "@/lib/types";

type Props = {
  companies: Company[];
  setCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
  prepareDraft: (c: Company) => void;
  notify: (msg: string) => void;
};

export function newCompany(name: string, email: string, priority: Company["priority"] = "B"): Company {
  return {
    id: Date.now() + Math.random(),
    name, email, priority,
    status: "a_contacter", notes: "",
    subject: "", body: "", isFollowUp: false,
    sentAt: null, followUpAt: null,
  };
}

export default function Companies({ companies, setCompanies, prepareDraft, notify }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [priority, setPriority] = useState<Company["priority"]>("B");

  // Vérifie si l'entreprise existe déjà (même email ou même nom)
  function exists(n: string, e: string, list = companies) {
    return list.some(
      (c) => (e && c.email.toLowerCase() === e.toLowerCase()) || c.name.toLowerCase() === n.toLowerCase()
    );
  }

  function add() {
    if (!name.trim()) return;
    if (exists(name.trim(), email.trim())) return notify("Cette entreprise existe déjà.");
    setCompanies((v) => [...v, newCompany(name.trim(), email.trim(), priority)]);
    setName(""); setEmail("");
    notify("Entreprise ajoutée.");
  }

  // Import d'un fichier Excel / CSV (1ère feuille)
  async function importFile(file: File) {
    const wb = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]]);

    // Trouve la bonne colonne même si le nom change un peu
    const col = (row: Record<string, unknown>, regex: RegExp) => {
      const key = Object.keys(row).find((k) => regex.test(k));
      return key ? String(row[key] ?? "").trim() : "";
    };

    const added: Company[] = [];
    let skipped = 0;
    for (const row of rows) {
      const n = col(row, /entreprise|soci[eé]t[eé]|company|^nom/i);
      const e = col(row, /mail/i);
      const p = col(row, /prior/i).toUpperCase();
      if (!n || exists(n, e, [...companies, ...added])) { skipped++; continue; }
      added.push(newCompany(n, e, p.includes("A") ? "A" : p.includes("C") ? "C" : "B"));
    }
    setCompanies((v) => [...v, ...added]);
    notify(`${added.length} entreprises importées, ${skipped} ignorées (doublons ou lignes vides).`);
  }

  const update = (id: number, data: Partial<Company>) =>
    setCompanies((v) => v.map((c) => (c.id === id ? { ...c, ...data } : c)));

  const shown = companies
    .filter((c) => filter === "all" || c.status === filter)
    .filter((c) => (c.name + " " + c.email).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.priority.localeCompare(b.priority));

  const input = "rounded-xl border border-zinc-700 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <div className="space-y-5">
      {/* Ajouter */}
      <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
        <h2 className="mb-3 font-semibold">Ajouter une entreprise</h2>
        <div className="flex flex-wrap gap-2">
          <input className={input + " flex-1"} placeholder="Nom de l'entreprise" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={input + " flex-1"} placeholder="Email RH" value={email} onChange={(e) => setEmail(e.target.value)} />
          <select className={input} value={priority} onChange={(e) => setPriority(e.target.value as Company["priority"])}>
            <option value="A">Priorité A</option><option value="B">Priorité B</option><option value="C">Priorité C</option>
          </select>
          <button onClick={add} className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500"><Plus size={16} /> Ajouter</button>
          <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800">
            <Upload size={16} /> Importer Excel
            <input type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
          </label>
        </div>
        <p className="mt-2 text-xs text-zinc-500">Excel : colonnes « Entreprise », « Email », « Priorité » (les doublons sont ignorés).</p>
      </section>

      {/* Liste */}
      <section className="rounded-2xl border border-zinc-800 bg-[#111113] p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-zinc-500" size={16} />
            <input className={input + " w-full pl-9"} placeholder="Rechercher..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className={input} value={filter} onChange={(e) => setFilter(e.target.value as Status | "all")}>
            <option value="all">Tous les statuts</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>

        {shown.length === 0 && <p className="py-8 text-center text-sm text-zinc-500">Aucune entreprise.</p>}

        {shown.map((c) => (
          <div key={c.id} className="mb-2 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
            <span className="rounded-lg bg-zinc-800 px-2 py-1 text-xs font-bold">{c.priority}</span>
            <div className="min-w-0 flex-1">
              <b>{c.name}</b>
              <p className="truncate text-xs text-zinc-500">{c.email || "pas d'email"}</p>
            </div>
            <select value={c.status} onChange={(e) => update(c.id, { status: e.target.value as Status })}
              className={`rounded-full px-2 py-1 text-xs outline-none ${STATUS_COLORS[c.status]}`}>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            {c.status === "a_contacter" && c.email && (
              <button onClick={() => prepareDraft(c)} title="Préparer l'email" className="rounded-lg p-2 text-amber-400 hover:bg-zinc-800"><Mail size={17} /></button>
            )}
            <button onClick={() => confirm(`Supprimer ${c.name} ?`) && setCompanies((v) => v.filter((x) => x.id !== c.id))}
              title="Supprimer" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"><Trash2 size={17} /></button>
          </div>
        ))}
      </section>
    </div>
  );
}
