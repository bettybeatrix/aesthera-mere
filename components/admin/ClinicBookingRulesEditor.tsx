"use client";

import { useState, type FormEvent } from "react";
import { parseClinicBookingRules, type ClinicBookingRules, type DepositRule } from "@/lib/clinic-booking-rules";
import ClinicPolicyEditor, { clinicButtonClass, clinicFieldClass, clinicPanelClass, clinicSecondaryButtonClass } from "./ClinicPolicyEditor";

type RulesData = { revision: number; settings: ClinicBookingRules; treatments: { id: string; name: string }[] };

export default function ClinicBookingRulesEditor() {
  return <section className={clinicPanelClass}>
    <h2 className="font-seasons text-2xl text-[#2e4433]">Booking policies</h2>
    <ClinicPolicyEditor<RulesData> id="booking">
      {(data, save) => <BookingRulesForm initial={data} save={save} />}
    </ClinicPolicyEditor>
  </section>;
}

function BookingRulesForm({ initial, save }: { initial: RulesData; save: (input: object) => Promise<RulesData> }) {
  const [settings, setSettings] = useState(initial.settings);
  const [active, setActive] = useState(initial.settings);
  const [revision, setRevision] = useState(initial.revision);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dirty = JSON.stringify(settings) !== JSON.stringify(active);

  function editRule(index: number, updates: Partial<DepositRule>) {
    setSettings((current) => ({ ...current, deposits: current.deposits.map((rule, position) => position === index ? { ...rule, ...updates } : rule) }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = parseClinicBookingRules(settings);
    if (!valid) { setMessage("Check the notice and deposit fields. Enter a positive amount and instructions for each rule, with one rule per scope."); return; }
    setBusy(true);
    try {
      const updated = await save({ revision, settings: valid });
      setRevision(updated.revision);
      setActive(updated.settings);
      setSettings(updated.settings);
      setMessage("Booking policies saved and active.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save booking policies.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="mt-4 space-y-5 font-montserrat text-xs text-[#536057]" onSubmit={submit}>
    <label className="block">Cancellation policy
      <textarea className={clinicFieldClass} rows={3} maxLength={3000} disabled={busy} value={settings.cancellationPolicy}
        onChange={(event) => setSettings({ ...settings, cancellationPolicy: event.target.value })} />
      <span className="mt-1 block">Clients see the active policy before sending a request. Leave blank to hide it.</span>
    </label>
    {dirty && active.cancellationPolicy && <div className="rounded-xl border border-[#334b39]/15 p-3">
      <p className="font-semibold">Currently active cancellation policy</p>
      <p className="mt-1 whitespace-pre-wrap break-words">{active.cancellationPolicy}</p>
    </div>}
    <label className="block max-w-sm">Minimum booking notice (hours)
      <input className={clinicFieldClass} type="number" min={0} step={1} required disabled={busy}
        value={Number.isFinite(settings.minimumNoticeHours) ? settings.minimumNoticeHours : ""}
        onChange={(event) => setSettings({ ...settings, minimumNoticeHours: event.target.valueAsNumber })} />
      <span className="mt-1 block">Enter 0 to disable minimum notice.</span>
    </label>
    <fieldset disabled={busy} className="space-y-3">
      <legend className="font-seasons text-xl text-[#2e4433]">Deposit rules</legend>
      <p>{settings.deposits.length ? "A treatment-specific rule takes priority over the rule for all treatments." : "No deposit required."}</p>
      {settings.deposits.map((rule, index) => (
        <div key={index} className="space-y-3 rounded-xl border border-[#334b39]/15 p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label>Applies to
              <select className={clinicFieldClass} value={rule.scope} onChange={(event) => editRule(index, {
                scope: event.target.value as DepositRule["scope"], treatmentId: null,
              })}>
                <option value="consultation">All consultations</option>
                <option value="treatment">All treatments</option>
                <option value="specific">Selected treatment</option>
              </select>
            </label>
            <label>Deposit type
              <select className={clinicFieldClass} value={rule.kind}
                onChange={(event) => editRule(index, { kind: event.target.value as DepositRule["kind"] })}>
                <option value="fixed">Fixed amount (PHP)</option>
                <option value="percentage">Percentage of confirmed price</option>
              </select>
            </label>
            <label>{rule.kind === "fixed" ? "Amount (PHP)" : "Percentage"}
              <input className={clinicFieldClass} type="number" min={0.01} max={rule.kind === "fixed" ? 999999.99 : 100} step={0.01}
                required value={Number.isFinite(rule.amount) ? rule.amount : ""} onChange={(event) => editRule(index, { amount: event.target.valueAsNumber })} />
            </label>
          </div>
          {rule.scope === "specific" && <label className="block">Treatment
            <select className={clinicFieldClass} value={rule.treatmentId ?? ""} required onChange={(event) => editRule(index, { treatmentId: event.target.value || null })}>
              <option value="">Select treatment</option>
              {initial.treatments.map((treatment) => <option key={treatment.id} value={treatment.id}>{treatment.name}</option>)}
            </select>
          </label>}
          <label className="block">Deposit instructions
            <textarea className={clinicFieldClass} maxLength={1500} rows={2} required value={rule.instructions}
              onChange={(event) => editRule(index, { instructions: event.target.value })} />
          </label>
          <div className="flex items-center justify-between gap-3">
            <label><input className="mr-2 accent-[#344c38]" type="checkbox" checked={rule.refundable}
              onChange={(event) => editRule(index, { refundable: event.target.checked })} />Refundable</label>
            <button type="button" className={clinicSecondaryButtonClass} onClick={() => setSettings({
              ...settings, deposits: settings.deposits.filter((_, position) => index !== position),
            })}>Remove rule</button>
          </div>
        </div>
      ))}
      <button type="button" className={clinicSecondaryButtonClass} disabled={settings.deposits.length >= 150}
        onClick={() => setSettings({ ...settings, deposits: [...settings.deposits, {
          scope: "treatment", treatmentId: null, kind: "fixed", amount: NaN, refundable: false, instructions: "",
        }] })}>Add deposit rule</button>
    </fieldset>
    {message && <p role="status">{message}</p>}
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" className={clinicSecondaryButtonClass} disabled={!dirty || busy}
        onClick={() => { setSettings(active); setMessage(""); }}>Discard changes</button>
      <button className={clinicButtonClass} disabled={!dirty || busy}>{busy ? "Saving…" : "Save and activate booking policies"}</button>
    </div>
  </form>;
}
