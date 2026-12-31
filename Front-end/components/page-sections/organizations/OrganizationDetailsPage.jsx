"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { IconArrowLeft, IconBuildingCommunity, IconClock, IconHeartHandshake, IconMapPin, IconPlus, IconShieldCheck, IconX } from "@tabler/icons-react";
import {
  useCreateOrganizationPostMutation,
  useFollowOrganizationMutation,
  useGetOrganizationByIdQuery,
  useGetOrganizationFollowStatusQuery,
  useGetOrganizationPostsQuery,
  useGetServiceCategoriesQuery,
  useUnfollowOrganizationMutation,
} from "@/redux/features/auth/authApi";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { formatBangladeshLocation } from "@/lib/bangladeshLocation";

const EMPTY_FORM = { type: "OFFER", title: "", category: "", description: "", area: "", division: "", district: "", upazila: "", contact: "" };

export default function OrganizationDetailsPage({ id }) {
  const token = useSelector((state) => state.auth?.token);
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const { data: organizationResponse, isLoading, isError } = useGetOrganizationByIdQuery(id);
  const { data: postsResponse, isLoading: postsLoading } = useGetOrganizationPostsQuery(id);
  const { data: categoriesResponse } = useGetServiceCategoriesQuery();
  const { data: followResponse } = useGetOrganizationFollowStatusQuery(id, { skip: !token });
  const [followOrganization, followState] = useFollowOrganizationMutation();
  const [unfollowOrganization, unfollowState] = useUnfollowOrganizationMutation();
  const [createPost, postState] = useCreateOrganizationPostMutation();
  const organization = organizationResponse?.data ?? organizationResponse;
  const allPosts = postsResponse?.data ?? postsResponse ?? [];
  const categories = categoriesResponse?.data ?? categoriesResponse ?? [];
  const categoryName = (value) => (Array.isArray(categories) ? categories.find((item) => item.id === value || item.slug === value || item.name?.toLowerCase() === value?.toLowerCase())?.name : null) ?? value;
  const following = Boolean(followResponse?.data?.following ?? followResponse?.following);
  const posts = useMemo(() => Array.isArray(allPosts) ? allPosts.filter((post) => filter === "ALL" || post.type === filter) : [], [allPosts, filter]);

  async function handleFollow() {
    try {
      if (following) await unfollowOrganization(id).unwrap();
      else await followOrganization(id).unwrap();
    } catch { /* RTK Query exposes request state; keep the page in place. */ }
  }

  async function handlePost(event) {
    event.preventDefault();
    setFormError("");
    try {
      await createPost({ id, ...form, area: formatBangladeshLocation(form) }).unwrap();
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (error) {
      setFormError(error?.data?.error?.message ?? "Could not publish your post. Follow this organization and try again.");
    }
  }

  function openPostForm() {
    setForm({ ...EMPTY_FORM, division: organization.division ?? "", district: organization.district ?? "", upazila: organization.upazila ?? "" });
    setShowForm(true);
  }

  if (isLoading) return <main className="container py-24 text-center text-slate-500">Loading organization…</main>;
  if (isError || !organization) return <main className="container py-20 text-center"><IconBuildingCommunity size={40} className="mx-auto text-slate-300" /><h1 className="mt-5 text-2xl text-slate-900">Organization not found</h1><p className="mt-2 text-slate-500">This organization may have been removed or the link may be incorrect.</p><Link href="/organizations" className="mt-6 inline-flex items-center gap-2 text-primary hover:underline"><IconArrowLeft size={18} /> Back to organizations</Link></main>;

  return (
    <main className="min-h-screen bg-slate-50/60">
      <section className="border-b border-slate-200 bg-white">
        <div className="container py-7 sm:py-10">
          <Link href="/organizations" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-primary"><IconArrowLeft size={18} /> All organizations</Link>
          <div className="mt-7 flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="flex gap-4 sm:gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-primary/10 text-primary sm:h-16 sm:w-16"><IconBuildingCommunity size={30} /></div>
              <div>
                <p className="text-sm font-medium text-primary">{organization.type}</p>
                <h1 className="mt-2 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">{organization.name}</h1>
                <p className="mt-3 flex items-center gap-2 text-slate-500"><IconMapPin size={18} />{organization.location}</p>
                <p className="mt-4 max-w-2xl leading-7 text-slate-600">{organization.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  {organization.phone && <a href={`tel:${organization.phone}`} className="hover:text-primary">{organization.phone}</a>}
                  {organization.contactEmail && <a href={`mailto:${organization.contactEmail}`} className="hover:text-primary">{organization.contactEmail}</a>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">{organization.services?.map((service) => <span key={service} className="border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600">{service}</span>)}</div>
                <p className="mt-4 text-sm text-slate-500">{organization._count?.followers ?? 0} followers · {organization._count?.posts ?? 0} posts</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {organization.website && <a href={organization.website} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center border border-slate-200 px-4 font-medium text-slate-700 hover:border-primary hover:text-primary">Website</a>}
              <Link href={`/messages/${encodeURIComponent(id)}`} className="inline-flex h-11 items-center justify-center gap-2 border border-primary px-4 font-medium text-primary hover:bg-primary/5">Open shared community chat</Link>
              {token ? <button type="button" onClick={handleFollow} disabled={followState.isLoading || unfollowState.isLoading} className="inline-flex h-11 items-center justify-center gap-2 border border-primary px-5 font-medium text-primary disabled:opacity-60">{following ? <><IconShieldCheck size={18} /> Following · Unfollow</> : <><IconHeartHandshake size={18} /> Follow organization</>}</button> : <Link href="/auth/login" className="inline-flex h-11 items-center gap-2 border border-primary px-5 font-medium text-primary">Sign in to follow</Link>}
            </div>
          </div>
        </div>
      </section>

      <section className="container py-10 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-medium text-primary">Community board</p>
            <h2 className="mt-2 text-2xl font-normal text-slate-900">
              Help offered and requested
            </h2>
            <p className="mt-2 text-slate-500">
              Follow this organization to publish a post for its community.
            </p>
          </div>

          {token && (
            <div className="group relative">
              <button
                type="button"
                onClick={openPostForm}
                disabled={!following}
                className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-5 font-medium text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IconPlus size={18} />
                {following ? "Create a help post" : "Follow to post"}
              </button>

              {!following && (
                <div className="pointer-events-none absolute bottom-full right-0 mb-2 w-56 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
                  Follow this organization first to create a community post.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap gap-2 border-b border-slate-200 pb-4">{[["ALL", "All posts"], ["OFFER", "Help offered"], ["REQUEST", "Help requested"]].map(([value, label]) =>
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`px-4 py-2 text-sm font-medium ${filter === value ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"}`}>{label}</button>)}
        </div>


        {postsLoading ? <div className="py-16 text-center text-slate-500">Loading community posts…</div> : posts.length ? <div className="mt-6 grid gap-4 lg:grid-cols-2">{posts.map((post) => <HelpPost key={post.id} post={post} categoryName={categoryName(post.category)} />)}</div> : <div className="mt-6 border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><IconHeartHandshake size={38} className="mx-auto text-primary/60" /><h3 className="mt-4 text-xl font-medium text-slate-800">No posts yet</h3><p className="mt-2 text-slate-500">Follow the organization to offer help or ask the community for support.</p></div>}
      </section>

      {showForm && <PostModal form={form} setForm={setForm} onClose={() => setShowForm(false)} onSubmit={handlePost} error={formError} isSaving={postState.isLoading} organizationName={organization.name} categories={Array.isArray(categories) ? categories : []} />}
    </main>
  );
}

function HelpPost({ post, categoryName }) {
  const isOffer = post.type === "OFFER";
  return <article className="border border-slate-200 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><span className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium ${isOffer ? "bg-primary/10 text-primary" : "bg-amber-50 text-amber-700"}`}><IconHeartHandshake size={17} />{isOffer ? "Help offered" : "Help requested"}</span><span className="inline-flex items-center gap-1.5 text-xs text-slate-400"><IconClock size={15} />{new Date(post.createdAt).toLocaleDateString()}</span></div><h3 className="mt-4 text-lg font-medium text-slate-900">{post.title}</h3>{post.category && <p className="mt-1 text-sm font-medium text-primary">{categoryName}</p>}<p className="mt-3 whitespace-pre-wrap leading-6 text-slate-600">{post.description}</p><p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-500">Posted by {post.author?.name ?? "Community member"}{post.area ? ` · ${post.area}` : ""}{post.contact ? ` · ${post.contact}` : ""}</p></article>;
}

function PostModal({ form, setForm, onClose, onSubmit, error, isSaving, organizationName, categories }) {
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  return <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"><section role="dialog" aria-modal="true" aria-labelledby="post-help-title" className="relative my-4 w-full max-w-xl bg-white p-6 shadow-2xl sm:p-8"><button type="button" onClick={onClose} aria-label="Close form" className="absolute right-4 top-4 p-1 text-slate-400 hover:text-slate-700"><IconX size={20} /></button><p className="text-sm font-medium text-primary">{organizationName}</p><h2 id="post-help-title" className="mt-1 text-2xl font-normal text-slate-900">Create a community post</h2><form onSubmit={onSubmit} className="mt-6"><div className="grid gap-3 sm:grid-cols-2">{[["OFFER", "I can give help"], ["REQUEST", "I need help"]].map(([type, label]) => <button key={type} type="button" onClick={() => update("type", type)} aria-pressed={form.type === type} className={`border p-4 text-left ${form.type === type ? "border-primary bg-primary/5" : "border-slate-200"}`}><span className="font-medium text-slate-900">{label}</span></button>)}</div><label className="mt-5 block text-sm font-medium text-slate-700">Title<input required minLength={4} maxLength={90} value={form.title} onChange={(event) => update("title", event.target.value)} className="form-input" /></label><label className="mt-4 block text-sm font-medium text-slate-700">Service category<select required value={form.category} onChange={(event) => update("category", event.target.value)} className="form-input"><option value="">Select a category</option>{categories.filter((item) => item.isActive !== false).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="mt-4 block text-sm font-medium text-slate-700">Details<textarea required minLength={12} maxLength={1000} rows={4} value={form.description} onChange={(event) => update("description", event.target.value)} className="form-input resize-y" /></label><div className="mt-4"><p className="mb-2 text-sm font-medium text-slate-700">Help location <span className="text-primary">*</span></p><BangladeshLocationPicker value={form} onChange={(value) => setForm((current) => ({ ...current, ...value }))} /></div><label className="mt-4 block text-sm font-medium text-slate-700">Contact<input maxLength={100} value={form.contact} onChange={(event) => update("contact", event.target.value)} className="form-input" /></label>{error && <p role="alert" className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="mt-5 flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={onClose} className="h-11 border border-slate-200 px-5 font-medium text-slate-600">Cancel</button><button type="submit" disabled={isSaving || categories.length === 0} className="inline-flex h-11 items-center gap-2 bg-primary px-5 font-medium text-white disabled:opacity-60"><IconPlus size={18} />{isSaving ? "Publishing…" : "Publish post"}</button></div></form></section></div>;
}
