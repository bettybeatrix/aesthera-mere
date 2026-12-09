"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MenuCategory, MenuCollection, MenuRow } from "@/app/promos/holidayMenu";

const input = "min-h-10 w-full rounded-xl border border-[#80755F]/25 bg-white px-3 font-montserrat text-xs text-[#4C5534] outline-none focus:border-[#4C5534]";

export default function PromotionPackagesEditor({ initialMenu }: { initialMenu: MenuCategory[] }) {
  const router = useRouter();
  const [menu, setMenu] = useState(initialMenu);
  const [selectedId, setSelectedId] = useState(initialMenu[0].id);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const category = menu.find((item) => item.id === selectedId) ?? menu[0];

  function change(next: MenuCategory[]) {
    setMenu(next);
    setDirty(true);
    setNotice("");
  }

  function updateCategory(value: string) {
    change(menu.map((item) => item.id === category.id ? { ...item, label: value } : item));
  }

  function updateCollection(id: string, patch: Partial<MenuCollection>) {
    change(menu.map((item) => item.id === category.id ? {
      ...item, collections: item.collections.map((collection) => collection.id === id ? { ...collection, ...patch } : collection),
    } : item));
  }

  function updateRow(collectionId: string, rowIndex: number, patch: Partial<MenuRow>) {
    change(menu.map((item) => item.id === category.id ? {
      ...item, collections: item.collections.map((collection) => collection.id === collectionId ? {
        ...collection, rows: collection.rows.map((row, index) => index === rowIndex ? { ...row, ...patch } : row),
      } : collection),
    } : item));
  }

  function addCollection() {
    const next: MenuCollection = {
      id: `package-${Date.now()}`, title: "New package", eyebrow: "Package offer",
      offerLabel: "Package price", rows: [{ name: "New treatment", singlePrice: 0, offerPrice: 0, includedSessions: 1 }],
    };
    change(menu.map((item) => item.id === category.id ? { ...item, collections: [...item.collections, next] } : item));
  }

  function removeCollection(id: string) {
    if (category.collections.length < 2) { setNotice("Keep at least one package in this category."); return; }
    if (!window.confirm("Remove this package from the public page when you save?")) return;
    change(menu.map((item) => item.id === category.id ? { ...item, collections: item.collections.filter((collection) => collection.id !== id) } : item));
  }

  function addRow(id: string) {
    const collection = category.collections.find((item) => item.id === id);
    if (!collection) return;
    updateCollection(id, { rows: [...collection.rows, { name: "New treatment", singlePrice: 0, offerPrice: 0, includedSessions: collection.rows[0]?.includedSessions ?? 1 }] });
  }

  function removeRow(id: string, index: number) {
    const collection = category.collections.find((item) => item.id === id);
    if (!collection) return;
    if (collection.rows.length < 2) { setNotice("Keep at least one treatment row in each package."); return; }
    updateCollection(id, { rows: collection.rows.filter((_, rowIndex) => rowIndex !== index) });
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/promotion-packages", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ menu }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save packages.");
      setMenu(result.menu as MenuCategory[]);
      setDirty(false);
      setNotice("Packages saved to Supabase. Reload the public Promotions page to see the changes.");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save packages.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1280px] border-t border-[#80755F]/15 px-6 py-10 md:px-10" aria-labelledby="admin-packages-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-montserrat text-[9px] font-semibold uppercase tracking-[0.16em] text-[#80755F]">Public Promotions page</p>
          <h2 id="admin-packages-title" className="font-seasons mt-2 text-2xl text-[#4C5534]">Official Treatment Packages</h2>
          <p className="mt-2 font-montserrat text-xs text-[#80755F]">Edit the package categories, treatments, session counts, and prices shown below the offer cards. Savings are calculated automatically.</p>
        </div>
        <button type="button" onClick={save} disabled={!dirty || saving} className="min-h-11 rounded-full bg-[#4C5534] px-6 font-montserrat text-[9px] font-semibold uppercase tracking-[0.08em] text-white disabled:opacity-50">{saving ? "Saving…" : "Save packages"}</button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Package categories">
        {menu.map((item) => <button key={item.id} type="button" role="tab" aria-selected={item.id === category.id} onClick={() => setSelectedId(item.id)} className={`min-h-10 rounded-full border px-4 font-montserrat text-[10px] font-medium ${item.id === category.id ? "border-[#4C5534] bg-[#4C5534] text-white" : "border-[#80755F]/25 text-[#4C5534]"}`}>{item.label}</button>)}
      </div>

      <div className="mt-5 space-y-5">
        <label className="block max-w-sm"><span className="mb-1 block font-montserrat text-[9px] font-semibold uppercase text-[#80755F]">Category label</span><input value={category.label} onChange={(event) => updateCategory(event.target.value)} className={input} /></label>
        {category.collections.map((collection) => <div key={collection.id} className="overflow-hidden rounded-[20px] border border-[#80755F]/20 bg-[#F8F4EB]">
          <div className="grid gap-3 bg-[#4C5534] p-5 text-white md:grid-cols-2">
            <label><span className="mb-1 block font-montserrat text-[9px] uppercase text-white/75">Package title</span><input value={collection.title} onChange={(event) => updateCollection(collection.id, { title: event.target.value })} className={input} /></label>
            <label><span className="mb-1 block font-montserrat text-[9px] uppercase text-white/75">Offer heading</span><input value={collection.eyebrow} onChange={(event) => updateCollection(collection.id, { eyebrow: event.target.value })} className={input} /></label>
            <label><span className="mb-1 block font-montserrat text-[9px] uppercase text-white/75">Package price label</span><input value={collection.offerLabel ?? ""} onChange={(event) => updateCollection(collection.id, { offerLabel: event.target.value })} className={input} placeholder="Menu Offer" /></label>
            <label><span className="mb-1 block font-montserrat text-[9px] uppercase text-white/75">Description</span><input value={collection.description ?? ""} onChange={(event) => updateCollection(collection.id, { description: event.target.value })} className={input} placeholder="Optional" /></label>
          </div>
          <div className="overflow-x-auto p-4"><table className="w-full min-w-[750px] border-separate border-spacing-y-2 text-left font-montserrat text-[10px]"><thead><tr className="text-[#80755F]"><th>Treatment / area</th><th>Single price (₱)</th><th>Package price (₱)</th><th>Sessions</th><th>Detail</th><th></th></tr></thead><tbody>{collection.rows.map((row, index) => <tr key={index}>
            <td className="pr-2"><input aria-label="Treatment or area" value={row.name} onChange={(event) => updateRow(collection.id, index, { name: event.target.value })} className={input} /></td>
            <td className="pr-2"><input aria-label="Single price" type="number" min="0" step="0.01" value={row.singlePrice} onChange={(event) => updateRow(collection.id, index, { singlePrice: Number(event.target.value) })} className={input} /></td>
            <td className="pr-2"><input aria-label="Package price" type="number" min="0" step="0.01" value={row.offerPrice ?? 0} onChange={(event) => updateRow(collection.id, index, { offerPrice: Number(event.target.value) })} className={input} /></td>
            <td className="pr-2"><input aria-label="Included sessions" type="number" min="1" max="100" step="1" value={row.includedSessions ?? 1} onChange={(event) => updateRow(collection.id, index, { includedSessions: Number(event.target.value) })} className={input} /></td>
            <td className="pr-2"><input aria-label="Treatment detail" value={row.detail ?? ""} onChange={(event) => updateRow(collection.id, index, { detail: event.target.value })} className={input} placeholder="Optional" /></td>
            <td><button type="button" onClick={() => removeRow(collection.id, index)} className="min-h-10 rounded-full border border-[#8A5148]/30 px-3 text-[#8A5148]">Remove</button></td>
          </tr>)}</tbody></table></div>
          <div className="flex flex-wrap justify-between gap-2 border-t border-[#80755F]/15 px-5 py-3"><button type="button" onClick={() => removeCollection(collection.id)} className="font-montserrat text-[9px] font-semibold uppercase text-[#8A5148]">Remove package</button><button type="button" onClick={() => addRow(collection.id)} className="font-montserrat text-[9px] font-semibold uppercase text-[#4C5534]">+ Add treatment row</button></div>
        </div>)}
        <button type="button" onClick={addCollection} className="min-h-10 rounded-full border border-[#4C5534]/25 px-5 font-montserrat text-[9px] font-semibold uppercase text-[#4C5534]">+ Add package</button>
      </div>
      {notice && <p role="status" className="mt-4 font-montserrat text-xs text-[#4C5534]">{notice}</p>}
    </section>
  );
}
