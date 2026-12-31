"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import { IconHeartHandshake, IconMessageCircle, IconPin, IconPlus, IconSend, IconUsers, IconX } from "@tabler/icons-react";
import {
  useCreateConversationMutation,
  useCreateOrganizationHelpTicketMutation,
  useGetOrganizationCommunityMembershipQuery,
  useGetOrganizationCommunityMembersQuery,
  useGetOrganizationCommunityQuery,
  useHelpOrganizationTicketMutation,
  useJoinOrganizationCommunityMutation,
  useLeaveOrganizationCommunityMutation,
  useUpdateOrganizationHelpTicketStatusMutation,
} from "@/redux/features/auth/authApi";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
const ticketStatuses = [
  ["OPEN", "Open"],
  ["HELP_IN_PROGRESS", "Help in progress"],
  ["NEEDS_MORE_HELP", "Needs more help"],
  ["RESOLVED", "Resolved"],
  ["CLOSED", "Closed"],
];

export default function OrganizationCommunity({ organizationId, organizationName, onClose }) {
  const router = useRouter();
  const token = useSelector((state) => state.auth?.token);
  const user = useSelector((state) => state.auth?.user);
  const { data: communityResponse, isLoading, refetch } = useGetOrganizationCommunityQuery(organizationId, { pollingInterval: 10000 });
  const { data: membershipResponse, refetch: refetchMembership } = useGetOrganizationCommunityMembershipQuery(organizationId, { skip: !token });
  const community = communityResponse?.data ?? communityResponse ?? {};
  const membership = membershipResponse?.data ?? membershipResponse;
  const isMember = Boolean(membership?.isMember);
  const isAdmin = Boolean(membership?.isAdmin);
  const { data: membersResponse, refetch: refetchMembers } = useGetOrganizationCommunityMembersQuery(organizationId, { skip: !isAdmin });
  const members = membersResponse?.data ?? membersResponse ?? [];
  const messages = useMemo(() => [...(community.messages ?? [])].sort((a, b) => Number(Boolean(b.pinnedAt)) - Number(Boolean(a.pinnedAt)) || new Date(a.createdAt) - new Date(b.createdAt)), [community.messages]);
  const tickets = community.tickets ?? [];
  const socketRef = useRef(null);
  const requestIdRef = useRef(null);
  const [joinCommunity, joinState] = useJoinOrganizationCommunityMutation();
  const [leaveCommunity, leaveState] = useLeaveOrganizationCommunityMutation();
  const [createTicket, ticketState] = useCreateOrganizationHelpTicketMutation();
  const [updateStatus] = useUpdateOrganizationHelpTicketStatusMutation();
  const [helpTicket] = useHelpOrganizationTicketMutation();
  const [createConversation] = useCreateConversationMutation();
  const [activeTab, setActiveTab] = useState("tickets");
  const [showMembers, setShowMembers] = useState(false);
  const [messageBody, setMessageBody] = useState("");
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [openingHelpChat, setOpeningHelpChat] = useState("");
  const [ticketForm, setTicketForm] = useState({ title: "", description: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !isMember) return undefined;
    const socket = io(socketUrl, { auth: { token }, reconnection: true, reconnectionDelayMax: 5000 });
    socketRef.current = socket;
    const onConnect = () => { setConnected(true); socket.emit("organization:community:join", { organizationId }); };
    const onDisconnect = () => setConnected(false);
    const onNewMessage = () => { void refetch(); };
    const onMessageSent = ({ requestId }) => {
      if (requestId !== requestIdRef.current) return;
      requestIdRef.current = null;
      setSending(false);
      setMessageBody("");
      void refetch();
    };
    const onError = ({ requestId, message }) => {
      if (requestId && requestId !== requestIdRef.current) return;
      requestIdRef.current = null;
      setSending(false);
      setError(message || "The community action could not be completed.");
    };
    const onCommunityChange = () => { void refetch(); void refetchMembers(); };
    const onRemoved = ({ organizationId: removedFrom }) => {
      if (removedFrom !== organizationId) return;
      setConnected(false);
      setError("Your membership in this organization community was removed.");
      void refetchMembership();
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("organization:community:message:new", onNewMessage);
    socket.on("organization:community:message:pinned", onCommunityChange);
    socket.on("organization:community:member:removed", onCommunityChange);
    socket.on("organization:community:message:sent", onMessageSent);
    socket.on("organization:community:error", onError);
    socket.on("organization:community:removed", onRemoved);
    if (socket.connected) onConnect();
    return () => {
      socket.emit("organization:community:leave", { organizationId });
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [token, isMember, organizationId, refetch, refetchMembers, refetchMembership]);

  async function join() {
    setError("");
    try { await joinCommunity(organizationId).unwrap(); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not join this community."); }
  }

  async function leave() {
    setError("");
    try { await leaveCommunity(organizationId).unwrap(); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not leave this community."); }
  }

  function sendMessage(event) {
    event.preventDefault();
    const body = messageBody.trim();
    if (!body || sending || !socketRef.current?.connected) return;
    const requestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    requestIdRef.current = requestId;
    setSending(true);
    setError("");
    socketRef.current.emit("organization:community:message:send", { organizationId, body, requestId });
  }

  async function submitTicket(event) {
    event.preventDefault();
    setError("");
    try {
      await createTicket({ id: organizationId, ...ticketForm }).unwrap();
      setTicketForm({ title: "", description: "" });
    } catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not create this help ticket."); }
  }

  async function changeStatus(ticketId, status) {
    try { await updateStatus({ organizationId, ticketId, status }).unwrap(); }
    catch (requestError) { setError(requestError?.data?.error?.message ?? "Could not update this ticket."); }
  }

  async function openHelpChat(ticket) {
    setError("");
    const alreadyHelping = ticket.helpers?.some((helper) => helper.userId === user?.id || helper.user?.id === user?.id);
    setOpeningHelpChat(ticket.id);
    try {
      if (!isMember) await joinCommunity(organizationId).unwrap();
      if (!alreadyHelping) await helpTicket({ organizationId, ticketId: ticket.id }).unwrap();
      const conversationResponse = await createConversation({ recipientId: ticket.creatorId, context: `Help ticket: ${ticket.title}` }).unwrap();
      const conversation = conversationResponse?.data ?? conversationResponse;
      if (!conversation?.id) throw new Error("The help conversation could not be opened.");
      toast.success(`Chat started with ${ticket.creator?.name ?? "the ticket poster"}.`);
      router.push(`/messages/${encodeURIComponent(conversation.id)}`);
    } catch (requestError) {
      setError(requestError?.data?.error?.message ?? requestError?.message ?? "Could not open a chat with the ticket poster.");
    } finally {
      setOpeningHelpChat("");
    }
  }

  function pinMessage(messageId) {
    setError("");
    socketRef.current?.emit("organization:community:message:pin", { organizationId, messageId });
  }

  function removeMember(userId) {
    setError("");
    socketRef.current?.emit("organization:community:member:remove", { organizationId, userId });
  }

  return <section id="organization-community" className="container py-10 sm:py-12 scroll-mt-6">
    <div className="border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div><p className="text-sm font-medium text-primary">Organization community</p><h2 className="mt-1 text-2xl font-normal text-slate-900">Chat and help tickets</h2><p className="mt-1 text-sm text-slate-500">Join {organizationName} members to coordinate community help.</p></div>
        <div className="flex flex-wrap items-center gap-2">
          {onClose && <button type="button" onClick={onClose} aria-label="Close organization chat" className="inline-flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-500 hover:text-slate-800"><IconX size={17} /></button>}
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-500"><IconUsers size={17} />{community.memberCount ?? 0} members</span>
          {isAdmin && <button type="button" onClick={() => { setShowMembers((shown) => !shown); void refetchMembers(); }} className="h-10 border border-slate-200 px-3 text-sm font-medium text-slate-700">{showMembers ? "Hide members" : "Manage members"}</button>}
          {token && !isMember && <button type="button" onClick={join} disabled={joinState.isLoading} className="h-10 bg-primary px-4 text-sm font-medium text-white disabled:opacity-60">{joinState.isLoading ? "Joining…" : "Join community"}</button>}
          {isMember && !isAdmin && <button type="button" onClick={leave} disabled={leaveState.isLoading} className="h-10 border border-slate-200 px-4 text-sm font-medium text-slate-600">{leaveState.isLoading ? "Leaving…" : "Leave"}</button>}
          {!token && <a href={`/auth/login?next=${encodeURIComponent(`/organizations/${organizationId}`)}`} className="h-10 bg-primary px-4 py-2.5 text-sm font-medium text-white">Sign in to join</a>}
        </div>
      </header>

      {showMembers && isAdmin && <div className="border-b border-slate-100 bg-slate-50 p-4 sm:px-6"><h3 className="mb-3 font-medium text-slate-800">Active members</h3><div className="flex flex-wrap gap-2">{members.map((member) => <div key={member.id} className="inline-flex items-center gap-3 border border-slate-200 bg-white px-3 py-2 text-sm"><span>{member.user.name} <span className="text-slate-400">· {member.user.role}</span></span><button type="button" onClick={() => removeMember(member.user.id)} className="font-medium text-rose-600 hover:text-rose-700">Remove</button></div>)}{!members.length && <p className="text-sm text-slate-500">There are no active members yet.</p>}</div></div>}

      {error && <p role="alert" className="mx-5 mt-4 border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:mx-6">{error}</p>}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
        <div className="border-b border-slate-100 p-5 sm:p-6 lg:border-b-0 lg:border-r">
          <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="font-medium text-slate-900">Community chat</h3><p className="mt-1 text-xs text-slate-500">{connected ? "Live connection" : "Messages refresh automatically"}</p></div><span className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-300"}`} title={connected ? "Live" : "Connecting"} /> </div>
          <div className="mb-4 max-h-[380px] min-h-40 space-y-3 overflow-y-auto bg-slate-50 p-3" aria-live="polite">
            {isLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading chat…</p> : messages.length ? messages.map((message) => <article key={message.id} className={`border bg-white p-3 ${message.pinnedAt ? "border-amber-300" : "border-slate-200"}`}><div className="flex items-center justify-between gap-3"><p className="text-xs font-medium text-slate-700">{message.sender?.name ?? "Community member"}</p><div className="flex items-center gap-2">{message.pinnedAt && <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700"><IconPin size={13} />Pinned</span>}{isAdmin && <button type="button" onClick={() => pinMessage(message.id)} className="text-[11px] font-medium text-slate-500 hover:text-primary">{message.pinnedAt ? "Unpin" : "Pin"}</button>}</div></div><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{message.body}</p><time className="mt-1 block text-right text-[10px] text-slate-400">{new Date(message.createdAt).toLocaleString()}</time></article>) : <p className="py-8 text-center text-sm text-slate-500">No messages yet. Join and start the conversation.</p>}
          </div>
          {isMember ? <form onSubmit={sendMessage} className="flex gap-2"><input value={messageBody} onChange={(event) => setMessageBody(event.target.value)} maxLength={2000} placeholder="Write to the community…" className="form-input min-w-0 flex-1" /><button type="submit" disabled={!messageBody.trim() || !connected || sending} aria-label="Send community message" className="inline-flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-white disabled:bg-slate-300"><IconSend size={18} /></button></form> : <p className="text-sm text-slate-500">Join this community to send messages.</p>}
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="font-medium text-slate-900">Help tickets</h3><p className="mt-1 text-sm text-slate-500">Everyone can view tickets and members can offer help.</p></div><button type="button" onClick={() => setActiveTab((tab) => tab === "create" ? "tickets" : "create")} disabled={!isMember} className="inline-flex h-10 items-center gap-1.5 bg-primary px-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"><IconPlus size={17} />New ticket</button></div>
          {activeTab === "create" && isMember && <form onSubmit={submitTicket} className="mb-5 space-y-3 border border-primary/20 bg-primary/5 p-4"><label className="block text-sm font-medium text-slate-700">What help do you need?<input required minLength={4} maxLength={120} value={ticketForm.title} onChange={(event) => setTicketForm((current) => ({ ...current, title: event.target.value }))} className="form-input mt-1" placeholder="Short ticket title" /></label><label className="block text-sm font-medium text-slate-700">Details<textarea required minLength={10} maxLength={2000} rows={3} value={ticketForm.description} onChange={(event) => setTicketForm((current) => ({ ...current, description: event.target.value }))} className="form-input mt-1 resize-y" placeholder="Describe the support needed" /></label><button type="submit" disabled={ticketState.isLoading} className="h-10 bg-primary px-4 text-sm font-medium text-white disabled:opacity-60">{ticketState.isLoading ? "Posting…" : "Post ticket"}</button></form>}
          <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
            {tickets.length ? tickets.map((ticket) => {
              const isCreator = ticket.creatorId === user?.id;
              const isHelping = ticket.helpers?.some((helper) => helper.userId === user?.id || helper.user?.id === user?.id);
              const ticketClosed = ticket.status === "RESOLVED" || ticket.status === "CLOSED";
              return <article key={ticket.id} className="border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-medium text-slate-900">{ticket.title}</h4><p className="mt-1 text-xs text-slate-500">Posted by {ticket.creator?.name ?? "Member"}</p></div><span className={`border px-2 py-1 text-[11px] font-medium ${ticketClosed ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-primary/20 bg-primary/5 text-primary"}`}>{ticketStatuses.find(([value]) => value === ticket.status)?.[1] ?? ticket.status}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{ticket.description}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3"><span className="text-xs text-slate-500">{ticket.helpers?.length ?? 0} offering help</span>{isCreator ? <select aria-label="Update ticket status" value={ticket.status} onChange={(event) => changeStatus(ticket.id, event.target.value)} className="h-9 border border-slate-200 bg-white px-2 text-xs text-slate-700">{ticketStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select> : token && !ticketClosed ? <button type="button" onClick={() => openHelpChat(ticket)} disabled={Boolean(openingHelpChat)} className="inline-flex h-9 items-center gap-1.5 border border-primary px-3 text-xs font-medium text-primary hover:bg-primary/5 disabled:opacity-50">{openingHelpChat === ticket.id ? "Opening chat…" : isHelping ? <><IconMessageCircle size={15} />Open help chat</> : <><IconHeartHandshake size={15} />I can help</>}</button> : !token && !ticketClosed ? <a href={`/auth/login?next=${encodeURIComponent(`/messages/${organizationId}`)}`} className="text-xs font-medium text-primary hover:underline">Sign in to help</a> : null}</div>{ticket.helpers?.length > 0 && <p className="mt-2 text-xs text-slate-500">Helping: {ticket.helpers.map((helper) => helper.user?.name).filter(Boolean).join(", ")}</p>}</article>;
            }) : <div className="border border-dashed border-slate-300 px-4 py-10 text-center"><IconMessageCircle size={30} className="mx-auto text-slate-300" /><p className="mt-3 text-sm text-slate-500">No help tickets yet.</p>{!isMember && <p className="mt-1 text-xs text-slate-400">Join to create a ticket and help others.</p>}</div>}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
