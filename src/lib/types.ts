// Statuts possibles d'une candidature
export type Status = "a_contacter" | "brouillon" | "envoye" | "reponse" | "refus";

export const STATUS_LABELS: Record<Status, string> = {
  a_contacter: "À contacter",
  brouillon: "Brouillon prêt",
  envoye: "Envoyé",
  reponse: "Réponse reçue",
  refus: "Refus",
};

export const STATUS_COLORS: Record<Status, string> = {
  a_contacter: "bg-zinc-700 text-zinc-200",
  brouillon: "bg-amber-900 text-amber-200",
  envoye: "bg-blue-900 text-blue-200",
  reponse: "bg-emerald-900 text-emerald-200",
  refus: "bg-red-950 text-red-300",
};

export type Company = {
  id: number;
  name: string;
  email: string;
  priority: "A" | "B" | "C";
  status: Status;
  notes: string;
  subject: string; // sujet de l'email (brouillon)
  body: string; // texte de l'email (brouillon)
  isFollowUp: boolean; // le brouillon est-il une relance ?
  sentAt: string | null; // date du premier envoi (ISO)
  followUpAt: string | null; // date de la relance (ISO)
};

export type Settings = {
  myName: string;
  school: string;
  subject: string;
  body: string;
  followUpBody: string;
  followUpDays: number;
};

export const DEFAULT_SETTINGS: Settings = {
  myName: "Wissal",
  school: "ESEN Manouba",
  subject: "Candidature stage PFE 2027 – Business Intelligence / Data",
  body: `Madame, Monsieur,

Actuellement étudiante en Business Intelligence à {ecole}, je suis à la recherche d'un stage de fin d'études (PFE) pour 2027.

Je souhaiterais rejoindre {entreprise} afin de mettre en pratique mes compétences en Power BI, SQL/Oracle, ETL (Talend, Python) et modélisation de données (schéma en étoile).

Vous trouverez mon CV en pièce jointe. Je reste disponible pour un entretien à votre convenance.

Cordialement,
{nom}`,
  followUpBody: `Madame, Monsieur,

Je me permets de revenir vers vous concernant ma candidature pour un stage PFE au sein de {entreprise}, envoyée il y a quelques jours.

Je reste très motivée par cette opportunité et disponible pour tout échange.

Cordialement,
{nom}`,
  followUpDays: 7,
};

// Remplace {entreprise}, {nom}, {ecole} dans un texte
export function fillTemplate(text: string, c: Company, s: Settings) {
  return text
    .replaceAll("{entreprise}", c.name)
    .replaceAll("{nom}", s.myName)
    .replaceAll("{ecole}", s.school);
}

// Nombre de jours écoulés depuis une date
export function daysSince(iso: string | null) {
  if (!iso) return 0;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}
