"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { APPOINTMENTS_CHANGE_EVENT, listAppointmentRecords } from "@/lib/appointment-data";
import { recordAdminAuditEntries } from "@/lib/admin-audit";

type Channel = "Email" | "SMS";
type TemplateId = "confirmation" | "reminder";
type MessageTemplate = { id: TemplateId; name: string; subject: string; body: string };
type Recipient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  treatment: string;
};
type MessageHistory = {
  id: string;
  sentAt: string;
  recipient: string;
  recordId: string;
  channel: Channel;
  destination: string;
  subject: string;
  body: string;
  status: string;
  sample?: boolean;
};

const TEMPLATES_STORAGE_KEY = "aesthera-admin-message-templates-v1";
const HISTORY_STORAGE_KEY = "aesthera-admin-message-history-v1";

const starterTemplates: MessageTemplate[] = [
  {
    id: "confirmation",
    name: "Booking confirmation",
    subject: "Your appointment is confirmed",
    body: "Hi {{patient}}, your {{treatment}} appointment at {{clinic}} is confirmed for {{date}} at {{time}}. We look forward to seeing you!",
  },
  {
    id: "reminder",
    name: "Appointment reminder",
    subject: "A reminder about your appointment",
    body: "Hi {{patient}}, this is a reminder of your {{treatment}} appointment at {{clinic}} on {{date}} at {{time}}. Please contact us if you need to make any changes.",
  },
];

const sampleRecipients: Recipient[] = [
  { id: "PAT-1001", name: "Sofia Reyes", email: "sofia.reyes@example.com", phone: "+63 917 000 1024", date: "2026-12-01", time: "09:00", treatment: "Oxy Radiance Facial" },
  { id: "PAT-1002", name: "Bianca Lim", email: "bianca.lim@example.com", phone: "+63 917 000 1025", date: "2026-12-01", time: "10:30", treatment: "Skin consultation" },
  { id: "PAT-1003", name: "Mika Santos", email: "mika.santos@example.com", phone: "+63 917 000 1026", date: "2026-12-01", time: "13:00", treatment: "Thera JuveLook" },
];

const sampleHistory: MessageHistory[] = [
  { id: "sample-msg-1", sentAt: "2026-12-01T01:40:00.000Z", recipient: "Sofia Reyes", recordId: "PAT-1001", channel: "Email", destination: "sofia.reyes@example.com", subject: "Your appointment is confirmed", body: "Your Oxy Radiance Facial appointment is confirmed for December 1 at 9:00 AM.", status: "Sample sent", sample: true },
  { id: "sample-msg-2", sentAt: "2026-11-30T06:15:00.000Z", recipient: "Bianca Lim", recordId: "PAT-1002", channel: "SMS", destination: "+63 917 000 1025", subject: "", body: "Reminder: your skin consultation is tomorrow at 10:30 AM.", status: "Sample sent", sample: true },
  { id: "sample-msg-3", sentAt: "2026-11-29T08:30:00.000Z", recipient: "Mika Santos", recordId: "PAT-1003", channel: "Email", destination: "mika.santos@example.com", subject: "A reminder about your appointment", body: "A reminder about your upcoming Thera JuveLook appointment.", status: "Sample sent", sample: true },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMessageTemplate(value: unknown): value is MessageTemplate {
  return isRecord(value) &&
    (value.id === "confirmation" || value.id === "reminder") &&
    typeof value.name === "string" &&
    typeof value.subject === "string" &&
    typeof value.body === "string";
}

function isMessageHistory(value: unknown): value is MessageHistory {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.sentAt === "string" &&
    typeof value.recipient === "string" &&
    typeof value.recordId === "string" &&
    (value.channel === "Email" || value.channel === "SMS") &&
    typeof value.destination === "string" &&
    typeof value.subject === "string" &&
    typeof value.body === "string" &&
    typeof value.status === "string";
}

function parseSavedArray(raw: string, label: string): unknown[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Saved ${label} are unreadable.`);
  }
  if (!Array.isArray(parsed)) throw new Error(`Saved ${label} have an unexpected format.`);
  return parsed;
}

async function readRecipients(): Promise<Recipient[]> {
  const bookings = await listAppointmentRecords();
  if (!bookings) return sampleRecipients;
  const recipients = bookings.flatMap((item) => {
    if (!isRecord(item) || typeof item.id !== "string" || typeof item.client !== "string") return [];
    return [{
      id: typeof item.patientId === "string" ? item.patientId : item.id,
      name: item.client,
      email: typeof item.email === "string" ? item.email : "",
      phone: typeof item.phone === "string" ? item.phone : "",
      date: typeof item.date === "string" ? item.date : "",
      time: typeof item.time === "string" ? item.time : "",
      treatment: typeof item.treatment === "string" ? item.treatment : "appointment",
    }];
  });
  const uniqueRecipients = [...new Map(recipients.map((recipient) => [recipient.id, recipient])).values()];
  return uniqueRecipients.length ? uniqueRecipients : sampleRecipients;
}

function displayDate(value: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "your scheduled date";
  return new Date(`${value}T12:00:00+08:00`).toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function fillTemplate(value: string, recipient: Recipient) {
  const variables: Record<string, string> = {
    patient: recipient.name,
    treatment: recipient.treatment || "appointment",
    clinic: "Aesthera Mère",
    date: displayDate(recipient.date),
    time: recipient.time || "your scheduled time",
  };
  return value.replace(/\{\{(patient|treatment|clinic|date|time)\}\}/g, (_match, key: string) => variables[key]);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The browser could not save this information.";
}

export default function MessagesWorkspace() {
  const [draftTemplates, setDraftTemplates] = useState(starterTemplates);
  const [history, setHistory] = useState(sampleHistory);
  const [recipients, setRecipients] = useState(sampleRecipients);
  const [recipientId, setRecipientId] = useState(sampleRecipients[0].id);
  const [channel, setChannel] = useState<Channel>("Email");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    function loadSavedData() { void (async () => {
      try {
        const savedTemplates = window.localStorage.getItem(TEMPLATES_STORAGE_KEY);
        const loadedTemplates = savedTemplates
          ? parseSavedArray(savedTemplates, "message templates")
          : starterTemplates;
        const validTemplates = loadedTemplates.filter(isMessageTemplate);
        if (validTemplates.length !== loadedTemplates.length || validTemplates.length !== starterTemplates.length) {
          throw new Error("Saved message templates have an unexpected format.");
        }

        const savedHistory = window.localStorage.getItem(HISTORY_STORAGE_KEY);
        const loadedHistory = savedHistory ? parseSavedArray(savedHistory, "message history") : sampleHistory;
        const validHistory = loadedHistory.filter(isMessageHistory);
        if (validHistory.length !== loadedHistory.length) throw new Error("Saved message history has an unexpected format.");

        setDraftTemplates(validTemplates);
        setHistory(validHistory);
        const loadedRecipients = await readRecipients();
        setRecipients(loadedRecipients);
        setRecipientId((current) => loadedRecipients.some((recipient) => recipient.id === current) ? current : loadedRecipients[0].id);
        setStorageError("");
      } catch (error) {
        setStorageError(getErrorMessage(error));
      }
    })(); }

    loadSavedData();
    window.addEventListener("storage", loadSavedData);
    window.addEventListener(APPOINTMENTS_CHANGE_EVENT, loadSavedData);
    return () => { window.removeEventListener("storage", loadSavedData); window.removeEventListener(APPOINTMENTS_CHANGE_EVENT, loadSavedData); };
  }, []);

  const recipient = recipients.find((item) => item.id === recipientId) ?? recipients[0];
  const destination = channel === "Email" ? recipient?.email ?? "" : recipient?.phone ?? "";
  const visibleHistory = useMemo(() => {
    const search = query.trim().toLowerCase();
    return history.filter((entry) => !search || [
      entry.recipient,
      entry.recordId,
      entry.channel,
      entry.destination,
      entry.subject,
      entry.body,
      entry.status,
    ].some((value) => value.toLowerCase().includes(search)));
  }, [history, query]);

  function updateDraft(id: TemplateId, field: "subject" | "body", value: string) {
    setDraftTemplates((current) => current.map((template) => template.id === id ? { ...template, [field]: value } : template));
  }

  function saveTemplate(template: MessageTemplate) {
    const updated = draftTemplates.map((item) => item.id === template.id ? template : item);
    try {
      window.localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(updated));
      setStorageError("");
    } catch (error) {
      setStorageError(getErrorMessage(error));
      return;
    }

    let auditWarning = "";
    try {
      recordAdminAuditEntries([{
        action: "Updated message template",
        category: "Messages",
        recordId: template.id,
        summary: `Saved the ${template.name.toLowerCase()} template.`,
      }]);
    } catch (error) {
      auditWarning = ` Template saved, but its audit event could not be recorded: ${getErrorMessage(error)}`;
    }
    setNotice(`${template.name} saved on this browser.${auditWarning}`);
  }

  function applyMessageTemplate(template: MessageTemplate) {
    if (!recipient) return;
    setSubject(fillTemplate(template.subject, recipient));
    setBody(fillTemplate(template.body, recipient));
  }

  function sendManualMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recipient || !destination.trim() || !body.trim()) return;

    const url = channel === "Email"
      ? `mailto:${encodeURIComponent(destination)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      : `sms:${destination.replace(/[^\d+]/g, "")}?body=${encodeURIComponent(body)}`;
    const composer = window.open(url, "_blank");
    if (!composer) {
      setNotice("Your browser blocked the external message composer. Allow pop-ups and try again.");
      return;
    }
    composer.opener = null;

    const entry: MessageHistory = {
      id: `message-${Date.now()}`,
      sentAt: new Date().toISOString(),
      recipient: recipient.name,
      recordId: recipient.id,
      channel,
      destination,
      subject: channel === "Email" ? subject : "",
      body,
      status: "Composer opened · delivery unconfirmed",
    };
    const nextHistory = [entry, ...history].slice(0, 100);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
      setHistory(nextHistory);
      setStorageError("");
    } catch (error) {
      setStorageError(`The composer opened, but message history could not be saved: ${getErrorMessage(error)}`);
    }

    let auditWarning = "";
    try {
      recordAdminAuditEntries([{
        action: `Opened ${channel.toLowerCase()} composer`,
        category: "Messages",
        recordId: recipient.id,
        summary: `Prepared a manual ${channel.toLowerCase()} for ${recipient.name}; delivery is not confirmed.`,
      }]);
    } catch (error) {
      auditWarning = ` The audit event could not be recorded: ${getErrorMessage(error)}`;
    }
    setNotice(`Opened the ${channel.toLowerCase()} app. Complete sending there; delivery is not confirmed here.${auditWarning}`);
  }

  return (
    <main className="px-5 pb-16 pt-7 sm:px-8 lg:px-10 lg:pt-10">
      <div className="mx-auto max-w-[1460px]">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a8079]">Administration</p>
            <h1 className="font-seasons mt-3 text-[clamp(2.4rem,4vw,3.7rem)] leading-none text-[#2e4433]">Messages</h1>
          </div>
        </header>

        <p className="mt-6 rounded-2xl border border-[#b89a6d]/20 bg-[#eee4d3] px-5 py-4 font-montserrat text-[10px] leading-5 text-[#67583f]">
          Demo mode: templates and history are saved in this browser. Sending opens your device’s email or SMS app; delivery is not verified.
        </p>
        {storageError && <p role="alert" className="mt-3 rounded-xl border border-[#9a4d42]/20 bg-[#f7e9e5] px-4 py-3 font-montserrat text-[10px] text-[#8d4a40]">{storageError}</p>}

        <section aria-label="Message templates" className="mt-5 grid gap-4 xl:grid-cols-2">
          {draftTemplates.map((template) => (
            <article key={template.id} className="rounded-[24px] border border-[#334b39]/10 bg-white/75 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7a8079]">Template</p>
                  <h2 className="font-seasons mt-2 text-2xl text-[#334b38]">{template.name}</h2>
                </div>
                <button type="button" onClick={() => applyMessageTemplate(template)} disabled={!recipient} className="min-h-10 rounded-full border border-[#344c38]/20 px-4 font-montserrat text-[8px] font-bold uppercase tracking-[0.08em] text-[#405745] disabled:opacity-40">Use in manual message</button>
              </div>
              <label className="mt-5 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]" htmlFor={`${template.id}-subject`}>Email subject</label>
              <input id={`${template.id}-subject`} value={template.subject} onChange={(event) => updateDraft(template.id, "subject", event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none focus:border-[#344b38]/35" />
              <label className="mt-4 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]" htmlFor={`${template.id}-body`}>Message</label>
              <textarea id={`${template.id}-body`} value={template.body} onChange={(event) => updateDraft(template.id, "body", event.target.value)} rows={4} className="mt-2 w-full resize-y rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] p-3 font-montserrat text-[10px] leading-5 text-[#354239] outline-none focus:border-[#344b38]/35" />
              <p className="mt-2 font-montserrat text-[8px] leading-4 text-[#92978f]">Available placeholders: {"{{patient}}"}, {"{{treatment}}"}, {"{{date}}"}, {"{{time}}"}, {"{{clinic}}"}</p>
              <button type="button" onClick={() => saveTemplate(template)} className="mt-4 min-h-10 rounded-full bg-[#344c38] px-5 font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-white">Save template</button>
            </article>
          ))}
        </section>

        <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section aria-label="Send a manual message" className="rounded-[24px] border border-[#334b39]/10 bg-white/75 p-5 sm:p-6">
            <p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7a8079]">Manual message</p>
            <h2 className="font-seasons mt-2 text-2xl text-[#334b38]">Prepare a message</h2>
            <form onSubmit={sendManualMessage} className="mt-5 space-y-4">
              <div>
                <label htmlFor="message-recipient" className="mb-2 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]">Patient</label>
                <select id="message-recipient" value={recipientId} onChange={(event) => setRecipientId(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none">
                  {recipients.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id}</option>)}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)]">
                <div>
                  <label htmlFor="message-channel" className="mb-2 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]">Channel</label>
                  <select id="message-channel" value={channel} onChange={(event) => setChannel(event.target.value as Channel)} className="min-h-11 w-full rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none">
                    <option>Email</option>
                    <option>SMS</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message-destination" className="mb-2 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]">{channel === "Email" ? "Email address" : "Phone number"}</label>
                  <input id="message-destination" value={destination} readOnly placeholder="No contact information" className="min-h-11 w-full rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none" />
                </div>
              </div>
              {channel === "Email" && (
                <div>
                  <label htmlFor="message-subject" className="mb-2 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]">Subject</label>
                  <input id="message-subject" value={subject} onChange={(event) => setSubject(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[10px] text-[#354239] outline-none" />
                </div>
              )}
              <div>
                <label htmlFor="manual-message-body" className="mb-2 block font-montserrat text-[8px] font-bold uppercase tracking-[0.1em] text-[#818a81]">Message</label>
                <textarea id="manual-message-body" required value={body} onChange={(event) => setBody(event.target.value)} rows={5} className="w-full resize-y rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] p-3 font-montserrat text-[10px] leading-5 text-[#354239] outline-none" />
              </div>
              <button type="submit" disabled={!destination.trim() || !body.trim()} className="min-h-11 rounded-full bg-[#344c38] px-6 font-montserrat text-[9px] font-bold uppercase tracking-[0.1em] text-white disabled:cursor-not-allowed disabled:opacity-40">Open {channel} app</button>
            </form>
          </section>

          <section aria-label="Message history" className="overflow-hidden rounded-[24px] border border-[#334b39]/10 bg-white/75">
            <div className="flex flex-col gap-3 border-b border-[#334b39]/10 p-5 sm:flex-row sm:items-end sm:justify-between">
              <div><p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7a8079]">History</p><h2 className="font-seasons mt-2 text-2xl text-[#334b38]">Messages</h2></div>
              <label className="sr-only" htmlFor="message-history-search">Search message history</label>
              <input id="message-history-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search history…" className="min-h-10 rounded-xl border border-[#334b39]/10 bg-[#f7f6f1] px-3 font-montserrat text-[9px] outline-none" />
            </div>
            <div className="divide-y divide-[#334b39]/7">
              {visibleHistory.map((entry) => (
                <article key={entry.id} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-montserrat text-[10px] font-semibold text-[#39473d]">{entry.recipient} <span className="font-normal text-[#92978f]">· {entry.recordId}</span></p>
                      <p className="mt-1 font-montserrat text-[8px] text-[#92978f]">{new Date(entry.sentAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" })} · {entry.channel} · {entry.destination}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1.5 font-montserrat text-[8px] font-bold ${entry.status.startsWith("Composer") ? "bg-[#f3eadb] text-[#85683d]" : "bg-[#e7efe5] text-[#4d6e54]"}`}>{entry.status}</span>
                  </div>
                  {entry.subject && <p className="mt-3 font-montserrat text-[9px] font-semibold text-[#4b574e]">{entry.subject}</p>}
                  <p className="mt-2 whitespace-pre-wrap font-montserrat text-[9px] leading-5 text-[#707970]">{entry.body}</p>
                  {entry.sample && <p className="mt-2 font-montserrat text-[7px] font-semibold uppercase tracking-[0.1em] text-[#a0875d]">Sample record</p>}
                </article>
              ))}
              {!visibleHistory.length && <p className="px-5 py-12 text-center font-montserrat text-[10px] text-[#8a9089]">No messages match your search.</p>}
            </div>
          </section>
        </div>
      </div>
      {notice && <div role="status" className="fixed bottom-5 right-5 z-[80] max-w-lg rounded-2xl bg-[#29382b] px-5 py-4 font-montserrat text-[10px] leading-5 text-white shadow-2xl">{notice}</div>}
    </main>
  );
}
