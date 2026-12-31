"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { IconActivity, IconBell, IconBriefcase, IconBuildingCommunity, IconCategory2, IconChevronRight, IconLayoutDashboard, IconLogout, IconMenu2, IconSettings, IconUsers, IconX } from "@tabler/icons-react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import { useLogoutMutation } from "@/redux/features/auth/authApi";
import { logoutUser } from "@/redux/features/auth/authSlice";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");

const navGroups = [
  { label: "Workspace", items: [{ label: "Overview", href: "/admin", icon: IconLayoutDashboard }] },
  { label: "Manage", items: [
    { label: "Service categories", href: "/admin/categories", icon: IconCategory2 },
    { label: "Service providers", href: "/admin/providers", icon: IconBriefcase, soon: true },
    { label: "Station directory", href: "/admin/stations", icon: IconBuildingCommunity },
    { label: "Users", href: "/admin/users", icon: IconUsers },
  ] },
  { label: "System", items: [{ label: "System flow", href: "/admin/system", icon: IconActivity }, { label: "Settings", href: "/admin/settings", icon: IconSettings, soon: true }] },
];

export default function AdminDashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth?.token);
  const user = useSelector((state) => state.auth?.user);
  const isAdmin = user?.role === "ADMIN";
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationIds = useRef(new Set());
  const alertAudioContext = useRef(null);
  const activeItem = navGroups.flatMap((group) => group.items).find((item) => item.href === pathname);

  useEffect(() => {
    if (!token) router.replace("/auth/login?next=/admin");
    else if (user && !isAdmin) router.replace("/dashboard");
  }, [token, user, isAdmin, router]);

  useEffect(() => {
    if (!token || !isAdmin) return undefined;
    const socket = io(socketUrl, { auth: { token }, reconnection: true, reconnectionDelayMax: 5000 });
    socket.on("admin:notification", (notification) => {
      if (notification?.type !== "USER_REGISTERED" || !notification.id || notificationIds.current.has(notification.id)) return;
      notificationIds.current.add(notification.id);
      setNotifications((current) => [notification, ...current].slice(0, 25));
      setUnreadNotifications((count) => count + 1);
      toast.info(notification.message || "A new account was registered.", {
        toastId: `admin-notification-${notification.id}`,
        autoClose: 6000,
        onClick: () => {
          setUnreadNotifications(0);
          router.push("/admin/users");
        },
      });
    });
    socket.on("admin:system:alert", (alert) => {
      if (!alert?.id || alert.type !== "RESOURCE_THRESHOLD") return;
      const message = alert.message || `${alert.title || "Server resource usage"} is above 80%.`;
      void playAdminAlertSound(alertAudioContext).then((played) => {
        toast.warning(played ? message : <div><p>{message}</p><button type="button" onClick={() => void playAdminAlertSound(alertAudioContext)} className="mt-2 rounded bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800">Enable alert sound</button></div>, {
        toastId: `admin-resource-alert-${alert.id}`,
        autoClose: played ? 10000 : false,
        closeOnClick: false,
        });
      });
    });
    return () => socket.disconnect();
  }, [token, isAdmin, router]);

  useEffect(() => {
    const unlockAudio = () => {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const context = alertAudioContext.current ?? new AudioContextClass();
      alertAudioContext.current = context;
      if (context.state === "suspended") void context.resume().catch(() => undefined);
    };
    document.addEventListener("pointerdown", unlockAudio, { capture: true });
    document.addEventListener("keydown", unlockAudio, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", unlockAudio, { capture: true });
      document.removeEventListener("keydown", unlockAudio, { capture: true });
      if (alertAudioContext.current && alertAudioContext.current.state !== "closed") void alertAudioContext.current.close().catch(() => undefined);
      alertAudioContext.current = null;
    };
  }, []);

  async function signOut() {
    try { await logout().unwrap(); } catch { /* Clear the local session if API logout is unavailable. */ }
    try { await fetch("/api/session", { method: "DELETE" }); } catch { /* Redux is still cleared below. */ }
    dispatch(logoutUser());
    router.replace("/auth/login");
    router.refresh();
  }

  if (!token || !isAdmin) return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Checking administrator access…</main>;

  return <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
    {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${sidebarCollapsed ? "lg:w-[76px]" : "lg:w-[248px]"} lg:translate-x-0 ${sidebarCollapsed ? "w-[76px]" : "w-[248px]"}`}>
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200 px-5"><Link href="/" className={`flex min-w-0 items-center gap-2.5 ${sidebarCollapsed ? "lg:justify-center" : ""}`} aria-label="HelpConnect home"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-lg font-bold text-white">H</span><span className={sidebarCollapsed ? "lg:hidden" : ""}><span className="block text-[15px] font-bold tracking-tight">Help<span className="text-primary">Connect</span></span><span className="block text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">Admin workspace</span></span></Link><button onClick={() => setSidebarOpen(false)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Close sidebar"><IconX size={18} /></button></div>
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Admin navigation">{navGroups.map((group) => <div key={group.label} className="mb-6"><p className={`mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400 ${sidebarCollapsed ? "lg:hidden" : ""}`}>{group.label}</p><div className="space-y-1">{group.items.map((item) => { const ItemIcon = item.icon; const active = pathname === item.href; const classes = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${active ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"} ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""} ${item.soon ? "cursor-not-allowed opacity-60" : ""}`; return item.soon ? <div key={item.label} title={sidebarCollapsed ? `${item.label} (coming soon)` : undefined} className={classes}><ItemIcon size={18} stroke={1.8} /><span className={sidebarCollapsed ? "lg:hidden" : ""}>{item.label}</span><span className={`ml-auto rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-400 ${sidebarCollapsed ? "lg:hidden" : ""}`}>Soon</span></div> : <Link key={item.label} href={item.href} onClick={() => setSidebarOpen(false)} className={classes}><ItemIcon size={18} stroke={1.8} /><span className={sidebarCollapsed ? "lg:hidden" : ""}>{item.label}</span>{active && <span className={`ml-auto h-1.5 w-1.5 rounded-full bg-primary ${sidebarCollapsed ? "lg:hidden" : ""}`} />}</Link>; })}</div></div>)}</nav>
      <div className={`space-y-1 border-t border-slate-100 p-3 ${sidebarCollapsed ? "lg:px-2" : ""}`}><Link href="/" className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}><IconChevronRight className="rotate-180" size={17} /><span className={sidebarCollapsed ? "lg:hidden" : ""}>Back to site</span></Link><button type="button" onClick={signOut} disabled={isLoggingOut} title={sidebarCollapsed ? "Sign out" : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-wait disabled:opacity-60 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}><IconLogout size={17} /><span className={sidebarCollapsed ? "lg:hidden" : ""}>{isLoggingOut ? "Signing out…" : "Sign out"}</span></button></div>
    </aside>
    <div className={`min-h-screen transition-[padding] duration-200 ${sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"}`}>
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex items-center gap-3"><button onClick={() => { if (window.innerWidth >= 1024) setSidebarCollapsed((value) => !value); else setSidebarOpen(true); }} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Toggle sidebar"><IconMenu2 size={19} /></button><div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><span>Admin</span><IconChevronRight size={13} /><span className="font-medium text-slate-700">{activeItem?.label ?? "Admin"}</span></div></div><div className="flex items-center gap-3 sm:gap-5"><div className="relative"><button type="button" onClick={() => { setNotificationsOpen((open) => !open); setUnreadNotifications(0); }} className="relative grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ""}`} aria-expanded={notificationsOpen}><IconBell size={19} stroke={1.7} />{unreadNotifications > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</button>{notificationsOpen && <div className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"><div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><p className="text-sm font-semibold text-slate-900">Notifications</p><p className="text-[11px] text-slate-400">Important platform updates</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">{notifications.length}</span></div>{notifications.length ? <ul className="max-h-[360px] overflow-y-auto">{notifications.map((item) => <li key={item.id}><Link href="/admin/users" onClick={() => setNotificationsOpen(false)} className="block border-b border-slate-50 px-4 py-3 transition last:border-0 hover:bg-slate-50"><span className="flex items-start gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" /><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-800">{item.title}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{item.message}</span><time className="mt-1 block text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleString()}</time></span></span></Link></li>)}</ul> : <p className="px-4 py-8 text-center text-xs text-slate-500">No notifications yet. New account registrations will appear here.</p>}</div>}</div><span className="hidden h-7 w-px bg-slate-200 sm:block" /><div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{(user?.name || user?.email || "A").slice(0, 1).toUpperCase()}</span><div className="hidden sm:block"><p className="max-w-36 truncate text-xs font-semibold text-slate-800">{user?.name || "Administrator"}</p><p className="text-[10px] text-slate-400">Administrator</p></div></div></div></header>
      <main className={pathname === "/admin/system" ? "max-w-none p-3 sm:p-5 lg:p-6" : "mx-auto max-w-[1600px] p-4 sm:p-7 lg:p-8"}>{children}</main>
    </div>
  </div>;
}

async function playAdminAlertSound(contextRef) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;

  let context = contextRef.current;
  if (!context || context.state === "closed") {
    context = new AudioContextClass();
    contextRef.current = context;
  }
  try {
    if (context.state === "suspended") await context.resume();
  } catch {
    return false;
  }
  if (context.state !== "running") return false;

  const start = context.currentTime + 0.03;
  const master = context.createGain();
  master.gain.setValueAtTime(0.85, start);
  master.connect(context.destination);
  const notes = [
    { frequency: 880, offset: 0 },
    { frequency: 660, offset: 0.22 },
    { frequency: 880, offset: 0.44 },
    { frequency: 660, offset: 0.9 },
    { frequency: 1046.5, offset: 1.12 },
    { frequency: 784, offset: 1.34 },
    { frequency: 1046.5, offset: 1.8 },
    { frequency: 784, offset: 2.02 },
  ];

  for (const { frequency, offset } of notes) {
    const noteStart = start + offset;
    const noteEnd = noteStart + 0.18;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, noteStart);
    envelope.gain.setValueAtTime(0.0001, noteStart);
    envelope.gain.exponentialRampToValueAtTime(0.9, noteStart + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(noteStart);
    oscillator.stop(noteEnd + 0.02);
  }
  window.setTimeout(() => master.disconnect(), 2400);
  return true;
}
