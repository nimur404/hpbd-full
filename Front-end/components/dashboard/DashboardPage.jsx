"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { IconArrowRight, IconBriefcase, IconEdit, IconHeartHandshake, IconLogout, IconMapPin, IconShieldCheck, IconUser } from "@tabler/icons-react";
import { useGetDashboardQuery, useGetServiceCategoriesQuery, useLogoutMutation, useUpdateMyProfileMutation } from "@/redux/features/auth/authApi";
import { logoutUser } from "@/redux/features/auth/authSlice";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { formatBangladeshLocation } from "@/lib/bangladeshLocation";

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth?.token);
  const { data: response, isLoading, error, refetch } = useGetDashboardQuery(undefined, { skip: !token });
  const { data: categoryResponse } = useGetServiceCategoriesQuery();
  const [logout] = useLogoutMutation();
  const [updateProfile, updateState] = useUpdateMyProfileMutation();
  const [form, setForm] = useState({ name: "", email: "", phone: "", location: "", division: "", district: "", upazila: "" });
  const [notice, setNotice] = useState("");
  const dashboard = response?.data ?? response;
  const categories = categoryResponse?.data ?? categoryResponse ?? [];
  const categoryNames = new Map((Array.isArray(categories) ? categories : []).flatMap((category) => [[category.id, category.name], [category.slug, category.name], [category.name, category.name]]));
  const account = dashboard?.account;

  useEffect(() => {
    if (!token) router.replace("/auth/login?next=/dashboard");
    else if (account?.role === "ADMIN") router.replace("/admin");
  }, [token, account?.role, router]);

  useEffect(() => {
    if (account) setForm({ name: account.name ?? "", email: account.email ?? "", phone: account.phone ?? "", location: account.location ?? "", division: account.division ?? "", district: account.district ?? "", upazila: account.upazila ?? "" });
  }, [account?.id, account?.name, account?.email, account?.phone, account?.location, account?.division, account?.district, account?.upazila]);

  function updateLocation(value) {
    setForm((current) => ({ ...current, ...value, location: formatBangladeshLocation(value) }));
  }

  async function save(event) {
    event.preventDefault();
    setNotice("");
    try {
      await updateProfile({ name: form.name, email: form.email, phone: form.phone, division: form.division, district: form.district, upazila: form.upazila }).unwrap();
      setNotice("Your profile was updated.");
      refetch();
    } catch (requestError) {
      setNotice(requestError?.data?.error?.message ?? "Could not update your profile.");
    }
  }

  async function signOut() {
    try { await logout().unwrap(); } catch { /* Clear this device's session even if the API is unavailable. */ }
    await fetch("/api/session", { method: "DELETE" });
    dispatch(logoutUser());
    router.replace("/auth/login");
  }

  if (!token || isLoading) return <main className="container py-24 text-center text-slate-500">Loading your dashboard…</main>;
  if (error) return <main className="container py-24 text-center"><h1 className="text-2xl text-slate-900">Could not load your dashboard</h1><p className="mt-2 text-slate-500">Your session may have expired. Please sign in again.</p><button onClick={signOut} className="mt-5 bg-primary px-5 py-3 font-medium text-white">Sign in again</button></main>;
  if (!dashboard) return null;

  const isVolunteer = account.role === "VOLUNTEER";
  const isOrganization = account.role === "ORGANIZATION";
  const isPaidService = account.role === "PAID_SERVICE";
  const volunteer = dashboard.volunteerProfile;
  const organization = dashboard.organizationProfile;
  const paidService = dashboard.paidServiceProfile;

  return (
    <main className="min-h-screen bg-slate-50/70">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="font-semibold text-slate-900">Help<span className="text-primary">Connect</span></Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/help" className="text-slate-600 hover:text-primary">Find help</Link>
            <Link href="/messages" className="text-slate-600 hover:text-primary">Messages</Link>
            <button type="button" onClick={signOut} className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-red-600"><IconLogout size={17} /> Sign out</button>
          </nav>
        </div>
      </header>

      <div className="container py-9 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-medium text-primary">{isVolunteer ? "Volunteer dashboard" : isOrganization ? "Organization dashboard" : isPaidService ? "Paid service dashboard" : "My account"}</p>
            <h1 className="mt-2 text-3xl font-normal text-slate-900">Welcome, {account.name}</h1>
            <p className="mt-2 text-slate-500">Manage your HelpConnect profile and support preferences.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 border border-primary/20 bg-primary/5 px-3 py-2 text-sm font-medium text-primary"><IconShieldCheck size={17} /> {isVolunteer ? "Volunteer account" : isOrganization ? "Organization account" : isPaidService ? "Paid service provider" : "Community member"}</span>
        </div>

        {isVolunteer && !dashboard.profileComplete && (
          <section className="mt-7 flex flex-col justify-between gap-4 border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <div><h2 className="font-medium text-slate-900">Finish your volunteer profile</h2><p className="mt-1 text-sm text-slate-600">Add your service area, skills, and availability to join the volunteer directory.</p></div>
            <Link href="/auth/volunteer" className="inline-flex items-center gap-2 font-medium text-primary">Complete profile <IconArrowRight size={18} /></Link>
          </section>
        )}

        {isOrganization && !dashboard.profileComplete && (
          <section className="mt-7 flex flex-col justify-between gap-4 border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <div><h2 className="font-medium text-slate-900">Finish your organization profile</h2><p className="mt-1 text-sm text-slate-600">Add your services and contact details so people can find your organization.</p></div>
            <Link href="/auth/organization" className="inline-flex items-center gap-2 font-medium text-primary">Complete profile <IconArrowRight size={18} /></Link>
          </section>
        )}

        {isPaidService && !dashboard.profileComplete && (
          <section className="mt-7 flex flex-col justify-between gap-4 border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <div><h2 className="font-medium text-slate-900">Set up your paid-service profile</h2><p className="mt-1 text-sm text-slate-600">Choose your service categories and add your contact and pricing details.</p></div>
            <Link href="/auth/paid-service" className="inline-flex items-center gap-2 font-medium text-primary">Add your services <IconArrowRight size={18} /></Link>
          </section>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.75fr)]">
          <section className="border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><IconUser size={21} /></div><div><h2 className="text-xl font-medium text-slate-900">Account profile</h2><p className="text-sm text-slate-500">Update the details associated with your account.</p></div></div>
            <form onSubmit={save} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-slate-700">Full name<input required minLength={2} maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="form-input" /></label>
              <label className="block text-sm font-medium text-slate-700">Email address<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="form-input" /></label>
              <label className="block text-sm font-medium text-slate-700">Phone number<input type="tel" maxLength={32} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Add a contact number" className="form-input" /></label>
              <div><p className="mb-2 text-sm font-medium text-slate-700">Home location</p><BangladeshLocationPicker required={false} value={form} onChange={updateLocation} /></div>
              {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
              <button type="submit" disabled={updateState.isLoading} className="h-11 bg-primary px-5 font-medium text-white transition hover:bg-primary/90 disabled:opacity-60">{updateState.isLoading ? "Saving…" : "Save profile"}</button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-medium text-slate-900">Your account</h2>
              <dl className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-3"><dt className="text-slate-500">Account type</dt><dd className="font-medium text-slate-800">{isVolunteer ? "Volunteer" : isOrganization ? "Organization" : isPaidService ? "Paid Service" : "User"}</dd></div><div className="flex justify-between gap-3"><dt className="text-slate-500">Member since</dt><dd className="font-medium text-slate-800">{new Date(account.joinedAt).toLocaleDateString()}</dd></div></dl>
            </section>

            {isVolunteer && <section className="border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><IconHeartHandshake size={22} /></div><div><h2 className="text-lg font-medium text-slate-900">Volunteer profile</h2><p className="text-sm text-slate-500">{volunteer ? "Your public volunteering details" : "Not completed yet"}</p></div></div>
              {volunteer ? <div className="mt-5 space-y-4 text-sm"><p className="flex items-center gap-2 text-slate-600"><IconMapPin size={17} className="text-primary" />{volunteer.location} · {volunteer.radiusKm} km</p><p className="leading-6 text-slate-600">{volunteer.bio}</p><div className="flex flex-wrap gap-2">{(volunteer.categories?.map((category) => category.name) ?? volunteer.skills?.map((skill) => categoryNames.get(skill) ?? skill) ?? []).map((skill, index) => <span key={`${skill}-${index}`} className="border border-slate-200 px-2.5 py-1 text-xs text-slate-600">{skill}</span>)}</div>{volunteer.bloodGroups?.length > 0 && <p className="text-slate-600">Blood group: <span className="font-medium text-slate-100 bg-primary p-1 rounded ">{volunteer.bloodGroups.join(", ")}</span></p>}<p className="text-slate-500">Availability: {volunteer.availability} · {volunteer.isAvailable ? "Available" : "Paused"}</p><Link href="/auth/volunteer" className="flex items-center justify-center gap-2 font-medium text-base rounded hover:underline bg-primary py-2 px-5 text-white"><IconEdit stroke={2} color="#ffffff" /> Edit volunteer profile</Link></div> : <Link href="/auth/volunteer" className="mt-5 inline-flex items-center gap-2 font-medium text-primary">Complete profile <IconArrowRight size={18} /></Link>}
            </section>}
            {isOrganization && <section className="border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><IconShieldCheck size={22} /></div><div><h2 className="text-lg font-medium text-slate-900">Organization profile</h2><p className="text-sm text-slate-500">{organization ? organization.name : "Not completed yet"}</p></div></div>
              {organization ? <div className="mt-5 space-y-3 text-sm"><p className="text-slate-600">{organization.type} · {organization.location}</p><p className="leading-6 text-slate-600">{organization.description}</p><div className="flex flex-wrap gap-2">{organization.services?.map((service) => <span key={service} className="border border-slate-200 px-2.5 py-1 text-xs text-slate-600">{service}</span>)}</div>{organization.bloodGroups?.length > 0 && <p className="text-slate-600">Blood group: <span className="font-medium text-slate-800">{organization.bloodGroups.join(", ")}</span></p>}<div className="flex flex-wrap gap-4"><Link href={`/organizations/${organization.id}`} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">Show full organization details <IconArrowRight size={17} /></Link><Link href="/auth/organization" className="font-medium text-slate-500 hover:text-primary">Edit profile</Link></div></div> : <Link href="/auth/organization" className="mt-5 inline-flex items-center gap-2 font-medium text-primary">Complete profile <IconArrowRight size={18} /></Link>}
            </section>}
            {isPaidService && <section className="border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><IconBriefcase size={22} /></div><div><h2 className="text-lg font-medium text-slate-900">Paid service profile</h2><p className="text-sm text-slate-500">{paidService ? paidService.location : "Not completed yet"}</p></div></div>
              {paidService ? <div className="mt-5 space-y-4 text-sm"><p className="leading-6 text-slate-600">{paidService.description}</p><div className="flex flex-wrap gap-2">{paidService.services.map((service) => <span key={service} className="border border-slate-200 px-2.5 py-1 text-xs text-slate-600">{categoryNames.get(service) ?? service}</span>)}</div>{paidService.bloodGroups?.length > 0 && <p className="text-slate-600">Blood group: <span className="font-medium text-slate-800">{paidService.bloodGroups.join(", ")}</span></p>}{paidService.pricingDetails && <p className="text-slate-500">Pricing: {paidService.pricingDetails}</p>}<p className="text-slate-500">Contact: {paidService.phone}</p><div className="flex gap-4"><Link href="/help" className="font-medium text-primary">See your listing</Link><Link href="/auth/paid-service" className="font-medium text-slate-500 hover:text-primary">Edit services</Link></div></div> : <Link href="/auth/paid-service" className="mt-5 inline-flex items-center gap-2 font-medium text-primary">Set up your profile <IconArrowRight size={18} /></Link>}
            </section>}
          </div>
        </div>
      </div>
    </main>
  );
}

