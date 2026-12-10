import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";

// Petit fichier JSON qui garde l'historique des envois (pour la limite par jour)
const LOG_FILE = path.join(process.cwd(), "data", "sent-log.json");
const LIMIT = Number(process.env.DAILY_LIMIT || 10);

type LogEntry = { to: string; date: string };

function readLog(): LogEntry[] {
  try {
    return JSON.parse(fs.readFileSync(LOG_FILE, "utf8"));
  } catch {
    return [];
  }
}

function writeLog(log: LogEntry[]) {
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2));
}

// Date du jour en Tunisie, ex : "2026-12-10"
function todayTunis() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
}

function sentToday() {
  return readLog().filter((e) => e.date === todayTunis()).length;
}

// GET /api/send -> combien d'emails envoyés aujourd'hui
export async function GET() {
  return NextResponse.json({
    sentToday: sentToday(),
    limit: LIMIT,
    configured: Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
  });
}

// POST /api/send -> envoie UN email (après validation dans l'interface)
export async function POST(req: Request) {
  const { to, subject, body, approved } = await req.json();

  // Sécurités
  if (!approved) return NextResponse.json({ error: "Email non approuvé." }, { status: 400 });
  if (!to || !subject || !body) return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD)
    return NextResponse.json({ error: "Gmail non configuré (fichier .env.local)." }, { status: 500 });
  if (sentToday() >= LIMIT)
    return NextResponse.json({ error: `Limite de ${LIMIT} emails atteinte aujourd'hui.` }, { status: 429 });

  // Pièce jointe : le CV
  const cvPath = path.join(process.cwd(), process.env.CV_PATH || "cv/CV.pdf");
  const attachments = fs.existsSync(cvPath) ? [{ filename: path.basename(cvPath), path: cvPath }] : [];

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    });
    await transporter.sendMail({ from: process.env.GMAIL_USER, to, subject, text: body, attachments });

    const log = readLog();
    log.push({ to, date: todayTunis() });
    writeLog(log);

    return NextResponse.json({ ok: true, sentToday: sentToday(), cvAttached: attachments.length > 0 });
  } catch (e) {
    return NextResponse.json({ error: "Erreur d'envoi : " + (e as Error).message }, { status: 500 });
  }
}
