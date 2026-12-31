"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { IconBriefcase, IconMapPin, IconPhone, IconCheck } from "@tabler/icons-react";
import { useGetMyPaidServiceProfileQuery, useGetServiceCategoriesQuery, useSavePaidServiceProfileMutation } from "@/redux/features/auth/authApi";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { formatBangladeshLocation } from "@/lib/bangladeshLocation";
import BloodGroupSelector from "@/components/auth/BloodGroupSelector";
import { isBloodCategory } from "@/lib/bloodGroups";

const EMPTY_PROFILE = { phone: "", location: "", division: "", district: "", upazila: "", description: "", services: [], bloodGroups: [], pricingDetails: "" };
const EMPTY_CATEGORIES = [];

export default function PaidServiceSetupPage() {
  const router = useRouter();
  const token = useSelector((state) => state.auth?.token);
  const account = useSelector((state) => state.auth?.user);
  const { data: profileResponse, isLoading: profileLoading } = useGetMyPaidServiceProfileQuery(undefined, { skip: !token || account?.role !== "PAID_SERVICE" });
  const { data: categoryResponse, isLoading: categoriesLoading } = useGetServiceCategoriesQuery();
  const categoryData = categoryResponse?.data ?? categoryResponse;
  const categories = Array.isArray(categoryData) ? categoryData : EMPTY_CATEGORIES;
  const [saveProfile, saveState] = useSavePaidServiceProfileMutation();
  const [form, setForm] = useState(EMPTY_PROFILE);
  const [error, setError] = useState("");

  useEffect(() => {
    const profile = profileResponse?.data ?? profileResponse;
    if (profile) {
      const services = (profile.services ?? []).map((value) => categories.find((category) => category.id === value || category.slug === value || category.name.toLowerCase() === value.toLowerCase())?.id ?? value);
      setForm({ phone: profile.phone ?? "", location: profile.location ?? "", division: profile.division ?? "", district: profile.district ?? "", upazila: profile.upazila ?? "", description: profile.description ?? "", services, bloodGroups: profile.bloodGroups ?? [], pricingDetails: profile.pricingDetails ?? "" });
    }
  }, [profileResponse, categories]);

  function toggleService(value) {
    setForm((current) => ({ ...current, services: current.services.includes(value) ? current.services.filter((item) => item !== value) : [...current.services, value] }));
  }

  function updateLocation(value) {
    setForm((current) => ({ ...current, ...value, location: formatBangladeshLocation(value) }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.services.length) return setError("Select at least one service category.");
    const bloodCategorySelected = categories.some((category) => form.services.includes(category.id) && isBloodCategory(category));
    if (bloodCategorySelected && !form.bloodGroups.length) return setError("Select at least one blood group for blood donation services.");
    try {
      await saveProfile({ ...form, bloodGroups: bloodCategorySelected ? form.bloodGroups : [] }).unwrap();
      router.replace("/dashboard");
    } catch (requestError) {
      setError(requestError?.data?.error?.message ?? "Could not save your paid-service profile. Please try again.");
    }
  }

  if (!token) return <main className="container py-24 text-center"><h1 className="text-2xl text-slate-900">Sign in to set up your service profile</h1><Link href="/auth/login" className="mt-5 inline-flex bg-primary px-5 py-3 font-medium text-white">Sign in</Link></main>;

  return <main className="min-h-screen bg-slate-50/70 py-12 sm:py-16"><div className="container max-w-3xl"><header className="mx-auto max-w-2xl text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center bg-primary/10 text-primary"><IconBriefcase size={28} /></div><p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-primary">Paid service provider</p><h1 className="mt-2 text-3xl font-normal text-slate-900 sm:text-4xl">List the services you provide</h1><p className="mt-3 leading-7 text-slate-500">Choose every category that fits. People searching any selected service can find your provider profile.</p></header>
    <form onSubmit={submit} className="mt-9 space-y-7 border border-slate-200 bg-white p-6 sm:p-9">
      <fieldset><legend className="text-sm font-semibold text-slate-800">Your service categories <span className="text-primary">*</span></legend><p className="mt-1 text-sm text-slate-500">Categories are loaded from HelpConnect. Select every service you provide.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{categoriesLoading ? <p className="text-sm text-slate-500">Loading service categories…</p> : categories.map((category) => { const selected = form.services.includes(category.id); return <button key={category.id} type="button" onClick={() => toggleService(category.id)} aria-pressed={selected} className={`flex min-h-14 items-center gap-3 border p-3 text-left transition ${selected ? "border-primary bg-primary/5 text-primary" : "border-slate-200 text-slate-600 hover:border-primary/50"}`}><span className={`flex h-5 w-5 shrink-0 items-center justify-center border ${selected ? "border-primary bg-primary text-white" : "border-slate-300"}`}>{selected && <IconCheck size={14} />}</span><span className="text-sm font-medium">{category.name}</span></button>; })}</div></fieldset>
      {categories.some((category) => form.services.includes(category.id) && isBloodCategory(category)) && <BloodGroupSelector value={form.bloodGroups} onChange={(bloodGroups) => setForm((current) => ({ ...current, bloodGroups }))} />}
      <div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-medium text-slate-700"><span className="inline-flex items-center gap-2"><IconPhone size={17} /> Contact phone</span><input required type="tel" minLength={7} maxLength={32} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+880..." className="form-input" /></label><div className="sm:col-span-2"><p className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><IconMapPin size={17} /> Service location <span className="text-primary">*</span></p><BangladeshLocationPicker value={form} onChange={updateLocation} /></div></div>
      <label className="block text-sm font-medium text-slate-700">About your services<textarea required minLength={10} maxLength={1000} rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the service you provide and who you can help." className="form-input resize-y" /></label>
      <label className="block text-sm font-medium text-slate-700">Pricing details <span className="font-normal text-slate-400">(optional)</span><input maxLength={255} value={form.pricingDetails} onChange={(event) => setForm({ ...form, pricingDetails: event.target.value })} placeholder="e.g. Call for rates, consultation fee..." className="form-input" /></label>
      {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center"><Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-primary">Save later</Link><button type="submit" disabled={saveState.isLoading || profileLoading} className="h-12 bg-primary px-6 font-semibold text-white hover:bg-primary/90 disabled:opacity-60">{saveState.isLoading ? "Saving profile…" : "Save service profile"}</button></div>
    </form></div></main>;
}
