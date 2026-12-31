"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  IconMenu2,
  IconX,
  IconChevronDown,
  IconHeartHandshake,
  IconMessageCircle,
  IconUserCircle,
} from "@tabler/icons-react";
import Image from "next/image";
import { toast } from "react-toastify";
import { io } from "socket.io-client";
import { useGetConversationsQuery } from "@/redux/features/auth/authApi";
import { isConversationUnread, subscribeMessageReadState } from "@/lib/messageReadState";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");

const navItems = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Help Center",
    href: "/help",
  },

  {
    label: "Volunteers",
    href: "/volunteers",
  },
  {
    label: "Organizations",
    href: "/organizations",
  },
];

const moreItems = [
  {
    label: "How It Works",
    href: "/how-it-works",
  },
  {
    label: "About Us",
    href: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
  },
  {
    label: "FAQ",
    href: "/faq",
  },
  {
    label: "Privacy Policy",
    href: "/privacy",
  },

];

const mobileItems = [
  ...navItems,
  ...moreItems.filter((item) =>
    ["About Us", "Contact"].includes(item.label)
  ),
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { token, user } = useSelector((state) => state.auth ?? {});
  const [hasHydrated, setHasHydrated] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [readStateVersion, setReadStateVersion] = useState(0);
  const [liveUnread, setLiveUnread] = useState(false);

  useEffect(() => setHasHydrated(true), []);

  // Redux Persist restores auth from localStorage after hydration. Keep the
  // server and first client render on the same signed-out markup.
  const isSignedIn = hasHydrated && Boolean(token);
  const { data: conversationsResponse, refetch: refetchConversations } = useGetConversationsQuery(undefined, {
    skip: !isSignedIn,
    pollingInterval: isSignedIn ? 60000 : 0,
    refetchOnFocus: true,
  });
  const conversations = conversationsResponse?.data ?? conversationsResponse ?? [];
  const hasUnreadMessagesFromApi = useMemo(
    () => Array.isArray(conversations) && conversations.some((conversation) => isConversationUnread(conversation, user?.id)),
    [conversations, user?.id, readStateVersion],
  );
  const hasUnreadMessages = hasUnreadMessagesFromApi || liveUnread;

  const handleReadStateChange = useCallback(() => {
    setReadStateVersion((version) => version + 1);
    setLiveUnread(false);
  }, []);

  useEffect(() => subscribeMessageReadState(handleReadStateChange), [handleReadStateChange]);

  useEffect(() => {
    if (!isSignedIn || !token) return undefined;
    const socket = io(socketUrl, { auth: { token }, reconnection: true, reconnectionDelayMax: 5000 });
    socket.on("notification:new", (notification = {}) => {
      setLiveUnread(true);
      refetchConversations();
      const destination = typeof notification.url === "string" && notification.url.startsWith("/messages/")
        ? notification.url
        : "/messages";
      const toastText = [notification.title, notification.message].filter(Boolean).join(" — ") || "You have a new message";
      toast.info(toastText, {
        autoClose: 6000,
        ...(notification.id ? { toastId: `message-${notification.id}` } : {}),
        onClick: () => router.push(destination),
      });
    });
    return () => socket.disconnect();
  }, [isSignedIn, token, refetchConversations, router]);

  const isActive = (href) => {
    const path = href.split("#")[0];

    if (path === "/") {
      return pathname === "/";
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header className="w-full bg-white">
      <div className="container">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5"
          >
            <Image
              src="/images/logo/logo-orginal.png" alt="Logo" width={60} height={60} className="rounded-full" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                active={isActive(item.href)}
              >
                {item.label}
              </NavLink>
            ))}

            {/* More */}
            <div className="group relative">
              <button
                type="button"
                className={`flex items-center gap-1 font-medium transition ${moreItems.some((item) => isActive(item.href))
                  ? "text-primary"
                  : "text-slate-600 hover:text-primary"
                  }`}
              >
                More

                <IconChevronDown
                  size={14}
                  stroke={1.8}
                  className="transition-transform group-hover:rotate-180"
                />
              </button>

              <div className="invisible absolute right-0 top-full z-50 mt-3 w-48 translate-y-2 border border-slate-100 bg-white p-2 opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                {moreItems.map((item) => (
                  <DropdownLink
                    key={item.href}
                    href={item.href}
                    active={isActive(item.href)}
                  >
                    {item.label}
                  </DropdownLink>
                ))}
              </div>
            </div>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-4 md:flex">
            {isSignedIn && <Link
              href="/messages"
              aria-label={hasUnreadMessages ? "Messages, unread messages" : "Messages"}
              className={`inline-flex items-center gap-1.5 font-medium transition ${pathname.startsWith("/messages") ? "text-primary" : "text-slate-600 hover:text-primary"}`}
            >
              <span className="relative inline-flex"><IconMessageCircle size={18} />{hasUnreadMessages && <span aria-hidden="true" className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />}</span> Messages
            </Link>}
            {isSignedIn ? (
              <Link
                href="/dashboard"
                aria-label={`Open ${user?.name ? `${user.name}'s` : "your"} dashboard`}
                title={user?.name ? `${user.name} · Dashboard` : "Dashboard"}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${isActive("/dashboard") ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-primary/10 hover:text-primary"}`}
              >
                <IconUserCircle size={27} stroke={1.7} />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className={`font-medium transition ${isActive("/auth/login") ? "text-primary" : "text-slate-600 hover:text-primary"}`}
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className={`rounded-sm px-5 py-2.5 font-semibold text-white transition ${isActive("/auth/register") ? "bg-primary/90" : "bg-primary hover:bg-primary/90"}`}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            className="flex h-9 w-9 items-center justify-center text-slate-700 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenu ? (
              <IconX size={22} stroke={1.7} />
            ) : (
              <IconMenu2 size={22} stroke={1.7} />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenu && (
          <div className="border-t border-slate-100 py-5 md:hidden">
            <nav className="flex flex-col">
              {mobileItems.map((item) => (
                <MobileNavLink
                  key={item.href}
                  href={item.href}
                  active={isActive(item.href)}
                  onClick={() => setMobileMenu(false)}
                >
                  {item.label}
                </MobileNavLink>
              ))}

              <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-5">
                {isSignedIn && <Link
                  href="/messages"
                  onClick={() => setMobileMenu(false)}
                  aria-label={hasUnreadMessages ? "Messages, unread messages" : "Messages"}
                  className={`inline-flex items-center gap-1.5 font-medium transition ${pathname.startsWith("/messages") ? "text-primary" : "text-slate-600 hover:text-primary"}`}
                >
                  <span className="relative inline-flex"><IconMessageCircle size={18} />{hasUnreadMessages && <span aria-hidden="true" className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />}</span> Messages
                </Link>}
                {isSignedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenu(false)}
                    aria-label="Open dashboard"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${isActive("/dashboard") ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-primary/10 hover:text-primary"}`}
                  >
                    <IconUserCircle size={27} stroke={1.7} />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      onClick={() => setMobileMenu(false)}
                      className={`font-medium transition ${isActive("/auth/login") ? "text-primary" : "text-slate-600 hover:text-primary"}`}
                    >Login</Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMobileMenu(false)}
                      className="rounded-sm bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90"
                    >Get Started</Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

/* Desktop Nav Link */
function NavLink({ href, children, active }) {
  return (
    <Link
      href={href}
      className={`font-medium transition ${active
        ? "text-primary"
        : "text-slate-600 hover:text-primary"
        }`}
    >
      {children}
    </Link>
  );
}

/* Dropdown Link */
function DropdownLink({ href, children, active }) {
  return (
    <Link
      href={href}
      className={`block rounded px-3 py-2 transition ${active
        ? "bg-primary/5 text-primary"
        : "text-slate-600 hover:bg-primary/5 hover:text-primary"
        }`}
    >
      {children}
    </Link>
  );
}

/* Mobile Link */
function MobileNavLink({
  href,
  children,
  active,
  onClick,
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`border-b border-slate-100 py-3 font-medium transition ${active
        ? "text-primary"
        : "text-slate-600 hover:text-primary"
        }`}
    >
      {children}
    </Link>
  );
}
