"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { IconArrowUpRight, IconHeartHandshake, IconInbox, IconMessageCircle, IconShieldCheck } from "@tabler/icons-react";

const navItems = [
  { label: "Inbox", href: "/messages", Icon: IconInbox },
  { label: "Find help", href: "/help", Icon: IconHeartHandshake },
];

export default function MessagingLayout({ children }) {
  const pathname = usePathname();
  const user = useSelector((state) => state.auth?.user);
  const name = user?.name || user?.fullName || "Your account";
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="flex h-dvh min-h-[560px] overflow-hidden bg-[#f5f7fb] text-slate-900">
      <aside className="hidden w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <Link href="/" className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white"><IconHeartHandshake size={23} /></span>
          <span><span className="block text-base font-bold tracking-tight">HelpConnect</span><span className="block text-xs text-slate-400">Community support</span></span>
        </Link>
        <div className="px-4 pt-8">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p>
          <nav className="mt-3 space-y-1" aria-label="Messaging navigation">
            {navItems.map(({ label, href, Icon }) => {
              const active = href === "/messages" ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href || pathname.startsWith(`${href}/`);
              return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={19} stroke={1.8} />{label}{active && href === "/messages" && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}</Link>;
            })}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><IconShieldCheck size={16} className="text-emerald-600" />Private conversations</div>
            <p className="mt-2 text-xs leading-5 text-slate-500">Keep personal details private and agree on safe next steps when arranging help.</p>
          </div>
          <Link href="/" className="mt-4 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900">Back to HelpConnect <IconArrowUpRight size={15} /></Link>
          <div className="mt-3 flex items-center gap-3 border-t border-slate-100 px-2 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{initials || "HC"}</span>
            <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-800">{name}</span><span className="block truncate text-xs capitalize text-slate-400">{user?.role || "Member"}</span></span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="flex items-center gap-3 lg:hidden"><Link href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white"><IconHeartHandshake size={20} /></Link><div><p className="text-sm font-bold">HelpConnect</p><p className="text-[11px] text-slate-400">Messages</p></div></div>
          <div className="hidden items-center gap-2 text-sm text-slate-500 lg:flex"><IconMessageCircle size={18} className="text-primary" /> Messaging workspace <span className="text-slate-300">/</span><span className="font-medium text-slate-800">{pathname.startsWith("/messages/") ? "Chat" : "Inbox"}</span></div>
          <Link href="/help" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-primary/30 hover:text-primary sm:px-4 sm:text-sm"><IconHeartHandshake size={17} /><span>Find help</span></Link>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
