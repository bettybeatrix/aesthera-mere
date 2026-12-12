"use client";

import { useState } from "react";
import original from "@/data/legal-section-copy.json";
import { publicationLabels, type Publication, type PublicationCopy, type PublicationId } from "@/lib/site-publications";
import ClinicPolicyEditor, { clinicButtonClass, clinicFieldClass, clinicPanelClass, clinicSecondaryButtonClass } from "./ClinicPolicyEditor";

const ids = Object.keys(publicationLabels) as PublicationId[];

export default function WebsitePublicationsEditor() {
  const [id, setId] = useState<PublicationId>("privacy-policy");
  return <section className={clinicPanelClass}>
    <h2 className="font-seasons text-2xl text-[#2e4433]">Website publications</h2>
    <label className="mt-4 block max-w-sm font-montserrat text-xs text-[#536057]">
      Content
      <select className={clinicFieldClass} value={id} onChange={(event) => setId(event.target.value as PublicationId)}>
        {ids.map((key) => <option key={key} value={key}>{publicationLabels[key]}</option>)}
      </select>
    </label>
    <ClinicPolicyEditor<Publication> key={id} id={id}>
      {(publication, save) => <PublicationForm id={id} initial={publication} save={save} />}
    </ClinicPolicyEditor>
  </section>;
}

function PublicationForm({ id, initial, save }: {
  id: PublicationId;
  initial: Publication;
  save: (input: object) => Promise<Publication>;
}) {
  const baseline = id === "privacy-policy" || id === "terms" ? original[id] : { body: "" };
  const [publication, setPublication] = useState(initial);
  const [copy, setCopy] = useState<PublicationCopy>(initial.draft ?? initial.published ?? baseline);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const isLegal = id === "privacy-policy" || id === "terms";
  const visible = publication.visibility === "published" || (isLegal && publication.visibility === "original");
  const complete = Object.values(copy).every((value) => Boolean(value.trim()));

  async function submit(action: "draft" | "publish" | "unpublish") {
    setBusy(true);
    setMessage("");
    try {
      const result = await save({ revision: publication.revision, action, copy });
      setPublication(result);
      setCopy(result.draft ?? result.published ?? baseline);
      setConfirmUnpublish(false);
      setMessage(action === "draft" ? "Draft saved." : action === "publish" ? "Published to the website." : "Unpublished.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save content.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-4 space-y-4 font-montserrat text-xs text-[#536057]">
    <p>{visible ? "Published" : "Unpublished"}{publication.draft ? " · Draft saved" : ""}</p>
    {!isLegal && <p>Published guidance appears in Safety &amp; Aftercare on the FAQ page.</p>}
    {Object.keys(baseline).map((section) => (
      <label key={section} className="block">
        <span className="capitalize">{section === "body" ? publicationLabels[id] : section.replaceAll("-", " ")}</span>
        <textarea className={clinicFieldClass} value={copy[section] ?? ""} rows={4} maxLength={10000} disabled={busy}
          onChange={(event) => setCopy((current) => ({ ...current, [section]: event.target.value }))} />
      </label>
    ))}
    {message && <p role="status">{message}</p>}
    {confirmUnpublish && <p role="status">{id === "privacy-policy"
      ? "Online booking will pause while the Privacy Policy is unpublished. Confirm to remove it from public view."
      : "Confirm to remove this content from public view."}</p>}
    <div className="flex flex-wrap justify-end gap-2">
      {visible && (confirmUnpublish
        ? <><button type="button" className={clinicSecondaryButtonClass} onClick={() => setConfirmUnpublish(false)} disabled={busy}>Keep published</button>
          <button type="button" className={clinicSecondaryButtonClass} onClick={() => void submit("unpublish")} disabled={busy}>Confirm unpublish</button></>
        : <button type="button" className={clinicSecondaryButtonClass} onClick={() => setConfirmUnpublish(true)} disabled={busy}>Unpublish</button>)}
      <button type="button" className={clinicSecondaryButtonClass} disabled={busy || !complete || confirmUnpublish} onClick={() => void submit("draft")}>Save draft</button>
      <button type="button" className={clinicButtonClass} disabled={busy || !complete || confirmUnpublish} onClick={() => void submit("publish")}>Publish</button>
    </div>
  </div>;
}
