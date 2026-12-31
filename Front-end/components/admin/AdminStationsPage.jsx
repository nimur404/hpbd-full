"use client";

import { useMemo, useState } from "react";
import { IconPlus, IconSearch, IconTrash, IconX } from "@tabler/icons-react";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { EMPTY_BANGLADESH_LOCATION } from "@/lib/bangladeshLocation";
import { useCreateServiceStationMutation, useCreateServiceStationsBulkMutation, useDeleteServiceStationMutation, useGetServiceCategoriesQuery, useGetServiceStationsQuery } from "@/redux/features/auth/authApi";

const emptyStation = () => ({ categoryId: "", name: "", phone: "", alternatePhone: "", ...EMPTY_BANGLADESH_LOCATION });
const inputClass = "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function AdminStationsPage() {
  const { data: categoriesResponse } = useGetServiceCategoriesQuery();
  const { data: stationsResponse, isLoading, isError } = useGetServiceStationsQuery();
  const [createStation, createState] = useCreateServiceStationMutation();
  const [createBulk, bulkState] = useCreateServiceStationsBulkMutation();
  const [deleteStation] = useDeleteServiceStationMutation();
  const [mode, setMode] = useState("");
  const [form, setForm] = useState(emptyStation());
  const [bulkRows, setBulkRows] = useState([emptyStation(), emptyStation()]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const categoriesRaw = categoriesResponse?.data ?? categoriesResponse ?? [];
  const stationCategories = (Array.isArray(categoriesRaw) ? categoriesRaw : []).filter((item) => /fire station|police station/i.test(item.name));
  const stationRecords = stationsResponse?.data ?? stationsResponse ?? [];
  const visible = useMemo(() => {
    const value = search.trim().toLowerCase();
    return (Array.isArray(stationRecords) ? stationRecords : []).filter((item) => !value || [item.name, item.phone, item.alternatePhone, item.category?.name, item.division, item.district, item.upazila].some((field) => String(field ?? "").toLowerCase().includes(value)));
  }, [stationRecords, search]);

  async function addOne(event) {
    event.preventDefault(); setError(""); setNotice("");
    try { await createStation(form).unwrap(); setForm(emptyStation()); setMode(""); setNotice("Station record added."); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not add station record."); }
  }

  async function addMany(event) {
    event.preventDefault(); setError(""); setNotice("");
    try { const result = await createBulk(bulkRows).unwrap(); const data = result?.data ?? result; setBulkRows([emptyStation(), emptyStation()]); setMode(""); setNotice(`${data.count} station records added.`); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not add station records."); }
  }

  async function remove(item) {
    if (!window.confirm(`Remove ${item.name} from the station directory?`)) return;
    setError(""); setNotice("");
    try { await deleteStation(item.id).unwrap(); setNotice("Station record removed."); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not remove station record."); }
  }

  return <div>
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="mb-1 text-xs font-medium text-slate-400">Manage</p><h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">Fire & police stations</h1><p className="mt-1 text-sm text-slate-500">Add emergency station contact details and make them searchable by location.</p></div><div className="flex gap-2"><button type="button" onClick={() => { setError(""); setMode(mode === "single" ? "" : "single"); }} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-primary"><IconPlus size={17} />Add one</button><button type="button" onClick={() => { setError(""); setMode(mode === "bulk" ? "" : "bulk"); }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90"><IconPlus size={17} />Add multiple</button></div></div>
    {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {mode === "single" && <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 className="font-semibold text-slate-900">Add a station</h2><p className="mt-1 text-sm text-slate-500">Enter one Fire Station or Police Station.</p></div><button type="button" onClick={() => setMode("")} aria-label="Close form" className="text-slate-400 hover:text-slate-700"><IconX size={19} /></button></div><form onSubmit={addOne}><StationFields value={form} onChange={setForm} categories={stationCategories} /><div className="mt-5 flex justify-end"><button type="submit" disabled={createState.isLoading} className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60">{createState.isLoading ? "Saving…" : "Save station"}</button></div></form></section>}
    {mode === "bulk" && <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 className="font-semibold text-slate-900">Add multiple stations</h2><p className="mt-1 text-sm text-slate-500">Complete each record below, then save them together.</p></div><button type="button" onClick={() => setMode("")} aria-label="Close form" className="text-slate-400 hover:text-slate-700"><IconX size={19} /></button></div><form onSubmit={addMany}><div className="space-y-4">{bulkRows.map((row, index) => <div key={index} className="relative rounded-xl border border-slate-200 p-4 pt-10"><span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Station {index + 1}</span>{bulkRows.length > 1 && <button type="button" aria-label={`Remove station ${index + 1}`} onClick={() => setBulkRows((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} className="absolute right-4 top-3 text-slate-400 hover:text-red-600"><IconX size={17} /></button>}<StationFields value={row} categories={stationCategories} onChange={(value) => setBulkRows((rows) => rows.map((item, rowIndex) => rowIndex === index ? value : item))} /></div>)}</div><div className="mt-4 flex flex-wrap justify-between gap-3"><button type="button" onClick={() => setBulkRows((rows) => [...rows, emptyStation()])} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:border-primary">Add another station</button><button type="submit" disabled={bulkState.isLoading} className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60">{bulkState.isLoading ? "Saving records…" : "Save " + bulkRows.length + " stations"}</button></div></form></section>}
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:px-5"><div><h2 className="font-semibold text-slate-900">Station directory</h2><p className="mt-1 text-xs text-slate-500">{visible.length} records</p></div><label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3"><IconSearch size={17} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, contact, or location" className="w-full text-sm outline-none sm:w-64" /></label></div><div className="overflow-x-auto">{isLoading ? <p className="p-8 text-center text-sm text-slate-500">Loading station directory…</p> : isError ? <p role="alert" className="p-8 text-center text-sm text-red-600">Could not load station records.</p> : <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Station</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Phone</th><th className="px-5 py-3">Location</th><th className="px-5 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((item) => <tr key={item.id} className="hover:bg-slate-50/70"><td className="px-5 py-3.5 font-medium text-slate-800">{item.name}</td><td className="px-5 py-3.5 text-slate-600">{item.category?.name}</td><td className="px-5 py-3.5 text-slate-600">{item.phone}{item.alternatePhone && <span className="block text-xs text-slate-400">{item.alternatePhone}</span>}</td><td className="px-5 py-3.5 text-slate-600">{[item.upazila, item.district, item.division].join(", ")}</td><td className="px-5 py-3.5"><button type="button" onClick={() => remove(item)} aria-label={`Remove ${item.name}`} className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"><IconTrash size={15} />Remove</button></td></tr>)}{!visible.length && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No stations found. Add a record to publish it on the site.</td></tr>}</tbody></table>}</div></section>
  </div>;
}

function StationFields({ value, onChange, categories }) {
  const update = (field, nextValue) => onChange({ ...value, [field]: nextValue });
  return <div className="grid gap-4 md:grid-cols-2"><label className="text-sm font-medium text-slate-700">Station type<select required value={value.categoryId} onChange={(event) => update("categoryId", event.target.value)} className={inputClass}><option value="">Choose type</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="text-sm font-medium text-slate-700">Station name<input required minLength={2} maxLength={160} value={value.name} onChange={(event) => update("name", event.target.value)} className={inputClass} placeholder="e.g. Central Fire Station" /></label><label className="text-sm font-medium text-slate-700">Primary phone<input required type="tel" maxLength={32} value={value.phone} onChange={(event) => update("phone", event.target.value)} className={inputClass} placeholder="Emergency contact number" /></label><label className="text-sm font-medium text-slate-700">Alternate phone<input type="tel" maxLength={32} value={value.alternatePhone} onChange={(event) => update("alternatePhone", event.target.value)} className={inputClass} /></label><div className="md:col-span-2"><p className="mb-2 text-sm font-medium text-slate-700">Station location</p><BangladeshLocationPicker value={value} onChange={(location) => onChange({ ...value, ...location })} /></div></div>;
}
