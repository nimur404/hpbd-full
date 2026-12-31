"use client";

import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { IconArrowLeft, IconMapPin, IconMessageCircle, IconSend, IconShieldCheck } from "@tabler/icons-react";
import { useGetConversationQuery } from "@/redux/features/auth/authApi";
import { markConversationRead } from "@/lib/messageReadState";
import CallLaunchButtons from "@/components/messages/CallLaunchButtons";
import { RealtimeSocketContext } from "@/components/messages/GlobalCallHost";

function formatCallDuration(call) {
  if (!call.answeredAt || !call.endedAt) return call.endedAt ? "Not connected" : "In progress";
  const totalSeconds = Math.max(0, Math.floor((new Date(call.endedAt).getTime() - new Date(call.answeredAt).getTime()) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours ? `${hours}h ${minutes}m ${seconds}s` : minutes ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

export default function MessageThread({ conversationId }) {
  const router = useRouter();
  const token = useSelector((state) => state.auth?.token);
  const user = useSelector((state) => state.auth?.user);
  const realtimeSocket = useContext(RealtimeSocketContext);
  const { data: response, isLoading, isError, refetch } = useGetConversationQuery(conversationId, { skip: !token || !conversationId });
  const conversation = response?.data ?? response;
  const [messages, setMessages] = useState([]);
  const [callHistory, setCallHistory] = useState([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const requestIdRef = useRef(null);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => { if (!token) router.replace(`/auth/login?next=${encodeURIComponent(`/messages/${conversationId}`)}`); }, [token, router, conversationId]);
  useEffect(() => { setMessages(conversation?.messages ?? []); }, [conversation?.id, conversation?.messages]);
  useEffect(() => { setCallHistory(conversation?.callHistory ?? []); }, [conversation?.id, conversation?.callHistory]);
  useEffect(() => { markConversationRead(conversationId, messages); }, [conversationId, messages]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length, callHistory.length]);

  useEffect(() => {
    if (!token || !conversation?.id || !realtimeSocket) return undefined;
    const socket = realtimeSocket;
    socketRef.current = socket;
    const onConnect = () => { setConnected(true); socket.emit("conversation:join", { conversationId }); refetch(); };
    const onDisconnect = () => setConnected(false);
    const onConnectError = () => { setConnected(false); setError("Connection interrupted. Reconnecting..."); };
    const onMessage = (message) => {
      if (message.conversationId !== conversationId) return;
      setMessages((current) => current.some((item) => item.id === message.id) ? current : [...current, message]);
    };
    const onMessageSent = ({ requestId, message }) => {
      if (message.conversationId !== conversationId) return;
      setMessages((current) => current.some((item) => item.id === message.id) ? current : [...current, message]);
      if (requestId === requestIdRef.current) { requestIdRef.current = null; setSending(false); setBody(""); setError(""); }
    };
    const onMessageError = ({ requestId, message }) => {
      if (!requestId || requestId === requestIdRef.current) { requestIdRef.current = null; setSending(false); setError(message || "Could not send your message."); }
    };
    const onCallHistory = (entry) => {
      if (entry.conversationId !== conversationId) return;
      setCallHistory((current) => current.some((item) => item.callId === entry.callId) ? current.map((item) => item.callId === entry.callId ? entry : item) : [...current, entry].sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt)));
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("message:new", onMessage);
    socket.on("message:sent", onMessageSent);
    socket.on("message:error", onMessageError);
    socket.on("call:history", onCallHistory);
    if (socket.connected) onConnect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("message:new", onMessage);
      socket.off("message:sent", onMessageSent);
      socket.off("message:error", onMessageError);
      socket.off("call:history", onCallHistory);
      if (socket.connected) socket.emit("conversation:leave", { conversationId });
      socketRef.current = null;
      setConnected(false);
    };
  }, [token, conversationId, conversation?.id, refetch, realtimeSocket]);
  function send(event) {
    event.preventDefault();
    if (!body.trim() || !connected || sending || !socketRef.current) return;
    const requestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    requestIdRef.current = requestId;
    setSending(true);
    setError("");
    socketRef.current.emit("message:send", { conversationId, body: body.trim(), requestId });
  }

  const other = conversation?.participants?.find((person) => person.id !== user?.id);
  const timeline = [...messages.map((item) => ({ ...item, kind: "message", sortAt: item.createdAt })), ...callHistory.map((item) => ({ ...item, kind: "call", sortAt: item.startedAt }))].sort((a, b) => new Date(a.sortAt) - new Date(b.sortAt));

  if (!token) return <main className="container py-20 text-center text-slate-500">Opening sign inÃ¢â‚¬Â¦</main>;
  if (isLoading) return <main className="container py-20 text-center text-slate-500">Loading conversationÃ¢â‚¬Â¦</main>;
  if (isError || !conversation) return <main className="container py-20 text-center"><IconMessageCircle size={40} className="mx-auto text-slate-300" /><h1 className="mt-4 text-2xl text-slate-900">Conversation unavailable</h1><p className="mt-2 text-slate-500">It may have been removed, or your account may not be a participant.</p><Link href="/messages" className="mt-5 inline-flex text-primary hover:underline">Back to messages</Link></main>;

  return <main className="h-full min-h-[480px] bg-[#f5f7fb] p-3 sm:p-5 lg:p-7"><section className="mx-auto flex h-full min-h-[440px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-6"><Link href="/messages" aria-label="Back to inbox" className="mr-1 text-slate-500 hover:text-primary"><IconArrowLeft size={21} /></Link><div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">{other?.name?.slice(0, 2).toUpperCase() || "HC"}</div><div className="min-w-0 flex-1"><h1 className="truncate font-medium text-slate-900">{other?.name ?? "HelpConnect member"}</h1><p className="flex items-center gap-1 text-sm text-slate-500">{other?.role ?? "Member"}{other?.verified && <IconShieldCheck size={15} className="text-primary" />}{other?.location && <><IconMapPin size={14} />{other.location}</>}</p></div>{conversation.context && <span className="hidden border border-slate-200 px-3 py-1.5 text-xs text-slate-500 sm:block">{conversation.context}</span>}<span className={`text-[11px] ${connected ? "text-emerald-600" : "text-amber-600"}`}>{connected ? "Live" : "ConnectingÃ¢â‚¬Â¦"}</span><CallLaunchButtons conversationId={conversationId} otherName={other?.name ?? "HelpConnect member"} disabled={!connected} /></header>
    <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-6" aria-live="polite">{!timeline.length && <div className="mx-auto mt-10 max-w-sm text-center"><IconMessageCircle size={34} className="mx-auto text-primary/50" /><p className="mt-3 font-medium text-slate-700">Start with a clear, kind message</p><p className="mt-1 text-sm leading-6 text-slate-500">Mention what help you are discussing and agree on safe next steps.</p></div>}{timeline.map((item) => item.kind === "call" ? <div key={`call-${item.callId}`} className="flex justify-center">

      <article className="w-full max-w-[300px] rounded-xl border border-slate-200 bg-primary/15 px-3 py-2 text-center shadow-sm zoom-75">
        <p className="text-sm font-semibold text-slate-700">{item.mediaType === "video" ? "Video call" : "Audio call"} is {item.state === "completed" ? "Completed" : item.state === "missed" ? "No answer" : item.state === "declined" ? "Declined" : item.state === "disconnected" ? "Disconnected" : "In progress"}</p>
        <p className="mt-1 text-xs text-slate-500">Started {new Date(item.startedAt).toLocaleString()}</p>
        <p className={`mt-0.5 text-xs  
            ${item.answeredAt ? "text-emerald-600" : "text-rose-600"}
          `}>
          {item.answeredAt ? `Connected ` : "Not connected"} {item.answeredAt ? formatCallDuration(item) : ""}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">{item.endedAt ? `Ended ${new Date(item.endedAt).toLocaleString()}` : "Not ended yet"}</p>
        {/* <p className="mt-0.5 text-xs font-medium text-slate-600">Duration: {formatCallDuration(item)}</p> */}
      </article>

    </div> : (() => {
      const mine = item.senderId === user?.id; return <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>

        <article className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"}`}><p className="whitespace-pre-wrap break-words text-sm leading-6">{item.body}</p><time className={`mt-1 block text-right text-[11px] ${mine ? "text-white/70" : "text-slate-400"}`}>{new Date(item.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time>
        </article>


      </div>;
    })())}<div ref={bottomRef} /></div>
    <form onSubmit={send} className="border-t border-slate-100 bg-white p-3 sm:p-4">{error && <p role="alert" className="mb-2 text-sm text-red-600">{error}</p>}<div className="flex items-end gap-3"><textarea value={body} onChange={(event) => setBody(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={1} maxLength={2000} aria-label="Write a message" placeholder="Write a message(Enter to send)" className="max-h-32 min-h-11 flex-1 resize-y border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-primary" /><button type="submit" disabled={!body.trim() || !connected || sending} className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-300" aria-label="Send message"><IconSend size={19} /></button></div><p className="mt-2 text-center text-[11px] text-slate-400">{sending ? "Sending securelyÃ¢â‚¬Â¦" : "Your messages are saved to your account and delivered live."}</p></form>
  </section></main>;
}
