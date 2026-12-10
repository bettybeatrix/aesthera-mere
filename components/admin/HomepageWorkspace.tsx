"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { HomepageHeroSettings } from "@/types/homepage-hero";

type Kind = keyof HomepageHeroSettings;
type Draft = { kind: Kind; index: number; src: string };

export default function HomepageWorkspace({ initialSettings }: { initialSettings: HomepageHeroSettings }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  function chooseImage(kind: Kind, index: number, file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setNotice("Choose a JPG, PNG, or WebP image under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraft({ kind, index, src: reader.result });
        setNotice("");
      }
    };
    reader.onerror = () => setNotice("The image could not be read. Please try another file.");
    reader.readAsDataURL(file);
  }

  async function change(input: { action: "replace" | "move" | "add" | "remove"; kind: Kind; index: number; image?: string; direction?: number }) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/homepage-hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save homepage images.");
      setSettings(result.settings as HomepageHeroSettings);
      setDraft(null);
      setNotice(input.action === "move" ? "Slide order saved." : "Pictures saved. The public homepage now uses them.");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save homepage images.");
    } finally {
      setBusy(false);
    }
  }

  function group(kind: Kind, title: string, description: string) {
    return <section className="rounded-[24px] border border-[#334b39]/10 bg-white/80 p-5 sm:p-7">
      <h2 className="font-seasons text-2xl text-[#2e4433]">{title}</h2>
      <p className="mt-1 max-w-2xl font-montserrat text-[10px] leading-5 text-[#667068]">{description}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {settings[kind].map((slide, index) => {
          const pending = draft?.kind === kind && draft.index === index;
          return <article key={`${kind}-${index}`} className="overflow-hidden rounded-[20px] border border-[#334b39]/12 bg-[#f7f6f1]">
            <div className={`relative overflow-hidden bg-[#dce5d8] ${kind === "mobile" ? "aspect-[4/5]" : "aspect-video"}`}>
              <Image src={pending ? draft.src : slide.src} alt={`Preview of ${kind} hero slide ${index + 1}`} fill sizes="(max-width: 768px) 90vw, 32vw" className="object-cover" style={{ objectPosition: slide.position }} unoptimized />
              <span className="absolute left-3 top-3 rounded-full bg-[#29382b]/85 px-3 py-1.5 font-montserrat text-[9px] font-semibold text-white">Slide {index + 1}</span>
            </div>
            <div className="space-y-3 p-4">
              <label className="block font-montserrat text-[10px] font-semibold text-[#405745]">
                Replace image
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} aria-label={`Replace ${kind} slide ${index + 1}`} onChange={(event) => { chooseImage(kind, index, event.target.files?.[0]); event.currentTarget.value = ""; }} className="mt-2 block w-full text-[10px] text-[#667068] file:mr-3 file:rounded-full file:border-0 file:bg-[#405745] file:px-3 file:py-2 file:text-[9px] file:font-semibold file:text-white" />
              </label>
              {pending && <div className="flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => void change({ action: "replace", kind, index, image: draft.src })} className="min-h-10 rounded-full bg-[#405745] px-4 font-montserrat text-[9px] font-semibold text-white disabled:opacity-40">{busy ? "Saving…" : "Save image"}</button>
                <button type="button" disabled={busy} onClick={() => setDraft(null)} className="min-h-10 rounded-full border border-[#405745]/20 px-4 font-montserrat text-[9px] font-semibold text-[#405745] disabled:opacity-40">Cancel</button>
              </div>}
              <div className="flex gap-2 border-t border-[#334b39]/10 pt-3">
                <button type="button" disabled={busy || !!draft || index === 0} onClick={() => void change({ action: "move", kind, index, direction: -1 })} className="min-h-9 rounded-full border border-[#405745]/20 px-3 font-montserrat text-[9px] font-semibold text-[#405745] disabled:opacity-35">Move earlier</button>
                <button type="button" disabled={busy || !!draft || index === settings[kind].length - 1} onClick={() => void change({ action: "move", kind, index, direction: 1 })} className="min-h-9 rounded-full border border-[#405745]/20 px-3 font-montserrat text-[9px] font-semibold text-[#405745] disabled:opacity-35">Move later</button>
                <button type="button" disabled={busy || !!draft || settings[kind].length === 1} onClick={() => { if (window.confirm(`Remove ${kind} slide ${index + 1}?`)) void change({ action: "remove", kind, index }); }} className="ml-auto min-h-9 rounded-full border border-[#a3564b]/25 px-3 font-montserrat text-[9px] font-semibold text-[#a3564b] disabled:opacity-35">Remove</button>
              </div>
            </div>
          </article>;
        })}
        {settings[kind].length < 30 && <article className="flex flex-col overflow-hidden rounded-[20px] border border-dashed border-[#405745]/30 bg-[#f7f6f1]">
          <div className={`relative flex items-center justify-center bg-[#e8eee6] ${kind === "mobile" ? "aspect-[4/5]" : "aspect-video"}`}>
            {draft?.kind === kind && draft.index === settings[kind].length ?
              <Image src={draft.src} alt={`Preview of new ${kind} slide`} fill sizes="(max-width: 768px) 90vw, 32vw" className="object-cover" unoptimized /> :
              <span className="font-seasons text-4xl text-[#405745]" aria-hidden="true">+</span>}
          </div>
          <div className="space-y-3 p-4">
            <label className="block font-montserrat text-[10px] font-semibold text-[#405745]">
              Add picture
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || !!draft} aria-label={`Add ${kind} picture`} onChange={(event) => { chooseImage(kind, settings[kind].length, event.target.files?.[0]); event.currentTarget.value = ""; }} className="mt-2 block w-full text-[10px] text-[#667068] file:mr-3 file:rounded-full file:border-0 file:bg-[#405745] file:px-3 file:py-2 file:text-[9px] file:font-semibold file:text-white" />
            </label>
            {draft?.kind === kind && draft.index === settings[kind].length && <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => void change({ action: "add", kind, index: settings[kind].length, image: draft.src })} className="min-h-10 rounded-full bg-[#405745] px-4 font-montserrat text-[9px] font-semibold text-white disabled:opacity-40">{busy ? "Saving…" : "Save new picture"}</button>
              <button type="button" disabled={busy} onClick={() => setDraft(null)} className="min-h-10 rounded-full border border-[#405745]/20 px-4 font-montserrat text-[9px] font-semibold text-[#405745] disabled:opacity-40">Cancel</button>
            </div>}
          </div>
        </article>}
      </div>
    </section>;
  }

  return <main className="min-h-screen bg-[#FFFCF3] px-5 pb-16 pt-7 sm:px-8 lg:px-10 lg:pt-10">
    <div className="mx-auto max-w-[1280px]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a8079]">Website management</p>
          <h1 className="font-seasons mt-3 text-[clamp(2.4rem,4vw,3.7rem)] leading-none text-[#2e4433]">Homepage</h1>
          <p className="mt-3 max-w-2xl font-montserrat text-xs leading-6 text-[#667068]">Add, replace, reorder, or remove the hero pictures shown at the top of the public website. Desktop and mobile use separate slides.</p>
        </div>
        <Link href="/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-[#334b39]/20 px-5 font-montserrat text-[9px] font-bold uppercase text-[#405745]">View homepage</Link>
      </header>
      {notice && <p role="status" className="mt-6 rounded-xl bg-[#e8eee6] px-4 py-3 font-montserrat text-[10px] text-[#405745]">{notice}</p>}
      <div className="mt-8 space-y-6">
        {group("desktop", "Desktop slideshow", "Shown on tablets and larger screens. The first slide appears when the page opens.")}
        {group("mobile", "Mobile slideshow", "Shown on phones. Each slot keeps its current image position when you replace its picture.")}
      </div>
    </div>
  </main>;
}
