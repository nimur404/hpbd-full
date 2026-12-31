"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { IconInbox, IconMessageCircle, IconSearch } from "@tabler/icons-react";
import EnableMessagePush from "@/components/messages/EnableMessagePush";
import { useGetConversationsQuery, useGetMyOrganizationCommunitiesQuery, useGetOrganizationsQuery, useJoinOrganizationCommunityMutation } from "@/redux/features/auth/authApi";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");

export default function MessagesInbox() {
  const router = useRouter();
  const token = useSelector((state) => state.auth?.token);
  const user = useSelector((state) => state.auth?.user);
  const [query, setQuery] = useState("");
  const { data: response, isLoading, isError, refetch } = useGetConversationsQuery(undefined, { skip: !token });
  const { data: communityResponse } = useGetMyOrganizationCommunitiesQuery(undefined, { skip: !token });
  const { data: organizationResponse } = useGetOrganizationsQuery();
  const [joinCommunity, joinState] = useJoinOrganizationCommunityMutation();
  const conversations = response?.data ?? response ?? [];
  const joinedCommunities = communityResponse?.data ?? communityResponse ?? [];
  const organizations = organizationResponse?.data ?? organizationResponse ?? [];

  useEffect(() => { if (!token) router.replace("/auth/login?next=/messages"); }, [token, router]);
  useEffect(() => {
    if (!token) return undefined;
    const socket = io(socketUrl, { auth: { token }, reconnection: true, reconnectionDelayMax: 5000 });
    socket.on("notification:new", () => { refetch(); });
    return () => socket.disconnect();
  }, [token, refetch]);

  const visible = useMemo(() => {
    const value = query.trim().toLowerCase();
    return (Array.isArray(conversations) ? [...conversations] : []).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).filter((conversation) => {
      const other = conversation.participants?.find((person) => person.id !== user?.id);
      return !value || other?.name?.toLowerCase().includes(value) || conversation.context?.toLowerCase().includes(value);
    });
  }, [conversations, user?.id, query]);
  const matchingCommunities = useMemo(() => {
    const value = query.trim().toLowerCase();
    return (Array.isArray(joinedCommunities) ? joinedCommunities : []).filter((organization) => !value || organization.name.toLowerCase().includes(value) || organization.location?.toLowerCase().includes(value));
  }, [joinedCommunities, query]);
  const joinedIds = new Set((Array.isArray(joinedCommunities) ? joinedCommunities : []).map((organization) => organization.id));
  const availableCommunities = useMemo(() => {
    const value = query.trim().toLowerCase();
    return (Array.isArray(organizations) ? organizations : []).filter((organization) => !joinedIds.has(organization.id) && (!value || organization.name.toLowerCase().includes(value) || organization.location?.toLowerCase().includes(value))).slice(0, 8);
  }, [organizations, joinedCommunities, query]);
  async function joinAndOpenCommunity(organization) {
    try {
      await joinCommunity(organization.id).unwrap();
      router.push(`/messages/${encodeURIComponent(organization.id)}`);
    } catch {
      // The backend rejects removed or invalid memberships; query state will remain unchanged.
    }
  }

  if (!token) return <main className="container py-20 text-center text-slate-500">Opening sign in…</main>;

  return <main className="min-h-full bg-[#f5f7fb]"><div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-7 sm:py-8 lg:py-10">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-medium text-primary">HelpConnect</p><h1 className="mt-2 text-3xl font-normal tracking-tight text-slate-900">Messages</h1><p className="mt-2 text-slate-500">Private, real-time conversations between people offering and requesting help.</p></div><EnableMessagePush /></div>
    <div className="mt-7 flex h-12 items-center border border-slate-200 bg-white px-4 focus-within:border-primary"><IconSearch size={19} className="text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people, conversations, or communities" aria-label="Search messages and organization communities" className="ml-3 h-full w-full bg-transparent outline-none placeholder:text-slate-400" /></div>
    <section className="mt-5 overflow-hidden border border-slate-200 bg-white" aria-label="Your conversations">
      {isLoading ? <div className="px-5 py-16 text-center text-sm text-slate-500">Loading conversations…</div> : isError ? <div role="alert" className="px-5 py-16 text-center text-sm text-red-600">Could not load your inbox. Please refresh.</div> : visible.length ? visible.map((conversation) => {
        const other = conversation.participants?.find((person) => person.id !== user?.id);
        const lastMessage = conversation.messages?.at(-1);
        return <Link key={conversation.id} href={`/messages/${encodeURIComponent(conversation.id)}`} className="flex items-center gap-4 border-b border-slate-100 p-5 transition last:border-0 hover:bg-slate-50"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">{other?.name?.slice(0, 2).toUpperCase() || "HC"}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="truncate font-medium text-slate-900">{other?.name ?? "HelpConnect member"}</p><time className="text-xs text-slate-400">{lastMessage ? new Date(lastMessage.createdAt).toLocaleDateString() : "New conversation"}</time></div><p className="mt-0.5 text-xs text-primary">{other?.role ?? "Member"}{conversation.context ? ` · ${conversation.context}` : ""}</p><p className="mt-1 truncate text-sm text-slate-500">{lastMessage ? `${lastMessage.senderId === user?.id ? "You: " : ""}${lastMessage.body}` : "Start the conversation"}</p></div>{!lastMessage && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">New</span>}</Link>;
      }) : <div className="px-5 py-16 text-center">{query ? <IconSearch size={36} className="mx-auto text-slate-300" /> : <IconInbox size={38} className="mx-auto text-slate-300" />}<h2 className="mt-4 text-lg font-medium text-slate-800">{query ? "No matching conversations" : "Your inbox is empty"}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{query ? "Try another name or search term." : "Open a volunteer or service provider listing and choose Message to start a private conversation."}</p>{!query && <Link href="/help" className="mt-5 inline-flex items-center gap-2 font-medium text-primary hover:underline"><IconMessageCircle size={18} /> Find help</Link>}</div>}
    </section>
    <section className="mt-8" aria-label="Organization group chats">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-medium text-primary">Shared group chats</p><h2 className="mt-1 text-xl font-medium text-slate-900">Organization communities</h2><p className="mt-1 text-sm text-slate-500">Each organization has one shared chat room and ticket board for all its members.</p></div><Link href="/organizations" className="text-sm font-medium text-primary hover:underline">Browse organizations</Link></div>
      {matchingCommunities.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{matchingCommunities.map((organization) => <Link key={organization.id} href={`/messages/${encodeURIComponent(organization.id)}`} className="flex items-center justify-between gap-3 border border-slate-200 bg-white p-4 text-left transition hover:border-primary/50"><span className="min-w-0"><span className="block truncate font-medium text-slate-900">{organization.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{organization.isAdmin ? "Organization admin" : "Member"}{organization.location ? ` · ${organization.location}` : ""}</span></span><span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">Open chat</span></Link>)}</div>}
      {availableCommunities.length > 0 && <div className="mt-4 border border-slate-200 bg-white p-4"><h3 className="font-medium text-slate-800">Join an organization chat</h3><p className="mt-1 text-sm text-slate-500">Joining lets you chat, post help tickets, and offer help. Everyone sees the same room.</p><div className="mt-3 max-h-56 space-y-2 overflow-y-auto">{availableCommunities.map((organization) => <div key={organization.id} className="flex items-center justify-between gap-3 border-t border-slate-100 py-2.5 first:border-0"><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800">{organization.name}</span><span className="block truncate text-xs text-slate-500">{organization.location}</span></span><button type="button" onClick={() => joinAndOpenCommunity(organization)} disabled={joinState.isLoading} className="shrink-0 border border-primary px-3 py-2 text-xs font-medium text-primary hover:bg-primary/5 disabled:opacity-50">Join chat</button></div>)}</div></div>}
      {!matchingCommunities.length && !availableCommunities.length && <div className="border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No organization communities match your search.</div>}
    </section>
    <p className="mt-5 text-center text-xs leading-5 text-slate-400">Private conversations and organization group chats sync to your account and update in real time.</p>
  </div></main>;
}
