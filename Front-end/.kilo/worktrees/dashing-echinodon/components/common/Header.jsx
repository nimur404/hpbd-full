"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconMenu2,
  IconX,
  IconChevronDown,
  IconHeartHandshake,
} from "@tabler/icons-react";
import Image from "next/image";

const navItems = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Help",
    href: "/help",
  },
  {
    label: "How It Works",
    href: "/how-it-works",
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
  const [mobileMenu, setMobileMenu] = useState(false);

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
            <Link
              href="/auth/login"
              className={`font-medium transition ${isActive("/auth/login")
                ? "text-primary"
                : "text-slate-600 hover:text-primary"
                }`}
            >
              Login
            </Link>

            <Link
              href="/auth/register"
              className={`rounded-sm px-5 py-2.5 font-semibold text-white transition ${isActive("/auth/register")
                ? "bg-primary/90"
                : "bg-primary hover:bg-primary/90"
                }`}
            >
              Get Started
            </Link>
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
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenu(false)}
                  className={`font-medium transition ${isActive("/auth/login")
                    ? "text-primary"
                    : "text-slate-600 hover:text-primary"
                    }`}
                >
                  Login
                </Link>

                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenu(false)}
                  className="rounded-sm bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary/90"
                >
                  Get Started
                </Link>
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