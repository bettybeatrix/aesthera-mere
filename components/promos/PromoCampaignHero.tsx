"use client";

import Image from "next/image";
import { useState } from "react";
import type { PromoCampaignSettings } from "@/types/promo";

type Props = {
  campaign: PromoCampaignSettings;
  editable?: boolean;
  onSave?: (next: PromoCampaignSettings) => Promise<boolean>;
  saving?: boolean;
};

export default function PromoCampaignHero({ campaign, editable = false, onSave, saving = false }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(campaign);
  const shown = editing ? draft : campaign;

  function update<K extends keyof PromoCampaignSettings>(key: K, value: PromoCampaignSettings[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function uploadPoster(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") update("heroImage", reader.result);
    };
    reader.readAsDataURL(file);
  }

  const fieldClass = "w-full border-b border-dashed border-[#E1C48B]/60 bg-transparent outline-none focus:border-white";

  return (
    <section className="relative isolate overflow-hidden border-b border-[#D8BC84]/35 bg-[#4C5534] px-6 py-14 text-[#FFFCF3] md:px-10 md:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_79%_49%,rgba(218,185,124,0.26),transparent_44%),linear-gradient(115deg,#424B2E,#506044)]" />
      {editable && !editing && (
        <button type="button" onClick={() => { setDraft(campaign); setEditing(true); }} className="absolute right-6 top-5 inline-flex min-h-9 items-center gap-2 rounded-full border border-[#4C5534]/20 bg-white/90 px-4 font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em] text-[#4C5534] shadow-sm transition-colors hover:bg-[#F5F1E7] md:right-10" aria-label="Edit campaign hero">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
          Edit
        </button>
      )}

      <div className="mx-auto grid max-w-[1280px] items-center gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(280px,390px)]">
        <div className="max-w-[680px]">
          {editing ? (
            <input aria-label="Campaign eyebrow" value={shown.eyebrow} onChange={(event) => update("eyebrow", event.target.value)} className={fieldClass + " pb-1 font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E1C48B]"} />
          ) : (
            <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E1C48B]">{shown.eyebrow}</p>
          )}

          {editing ? (
            <div className="mt-4 space-y-1">
              <input aria-label="Hero headline first line" value={shown.headlineLine1} onChange={(event) => update("headlineLine1", event.target.value)} className={fieldClass + " font-bodoni text-[clamp(2.5rem,4.35vw,4.65rem)] leading-[1.04] text-[#FFFCF3]"} />
              <input aria-label="Hero headline second line" value={shown.headlineLine2} onChange={(event) => update("headlineLine2", event.target.value)} className={fieldClass + " font-bodoni text-[clamp(2.5rem,4.35vw,4.65rem)] italic leading-[1.04] text-[#E1C48B]"} />
            </div>
          ) : (
            <h2 className="font-bodoni mt-4 text-[clamp(2.5rem,4.35vw,4.65rem)] font-normal leading-[1.04] tracking-[-0.025em]">{shown.headlineLine1}<em className="block text-[#E1C48B]">{shown.headlineLine2}</em></h2>
          )}

          {editing ? (
            <textarea aria-label="Campaign description" rows={3} value={shown.description} onChange={(event) => update("description", event.target.value)} className={fieldClass + " mt-6 resize-y font-montserrat text-sm leading-7 text-[#FFFCF3] md:text-base"} />
          ) : (
            <p className="mt-6 max-w-[390px] font-montserrat text-sm leading-7 md:text-base">{shown.description}</p>
          )}
        </div>

        <div className="relative mx-auto aspect-[1638/2048] w-full max-w-[320px] overflow-hidden rounded-lg border border-[#E1C48B]/65 lg:mr-0">
          {shown.heroImage && <Image src={shown.heroImage} alt={shown.heroImageAlt} fill priority sizes="(max-width: 1023px) 80vw, 300px" className="object-contain" unoptimized={!shown.heroImage.startsWith("/")} />}
          {editing && (
            <label className="absolute bottom-3 right-3 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/80 bg-white/95 text-[#4C5534] shadow-md transition-transform hover:scale-105" title="Change campaign image">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z" /><circle cx="12" cy="13" r="3" /></svg>
              <input type="file" accept="image/*" onChange={uploadPoster} className="sr-only" />
            </label>
          )}
        </div>
      </div>

      {editing && (
        <div className="mx-auto mt-6 flex max-w-[1280px] justify-end gap-2">
          <button type="button" disabled={saving} onClick={() => setEditing(false)} className="min-h-10 rounded-full border border-[#E1C48B]/60 px-5 font-montserrat text-[9px] font-semibold uppercase text-[#FFFCF3]">Cancel</button>
          <button type="button" disabled={saving} onClick={async () => { if (await onSave?.(draft)) setEditing(false); }} className="min-h-10 rounded-full bg-[#E1C48B] px-6 font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em] text-[#4C5534] transition-colors hover:bg-[#F6DEAC] disabled:opacity-50">{saving ? "Saving…" : "Save Changes"}</button>
        </div>
      )}
    </section>
  );
}
