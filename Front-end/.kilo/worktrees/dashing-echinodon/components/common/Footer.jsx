import React from "react";
import Link from "next/link";
import {
  IconHeartHandshake,
  IconMail,
  IconPhone,
  IconMapPin,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
} from "@tabler/icons-react";
import Image from "next/image";

const footerMenus = [
  {
    title: "Services",
    items: [
      {
        label: "Police Stations",
        href: "/services/police",
      },
      {
        label: "Fire & Rescue",
        href: "/services/fire-rescue",
      },
      {
        label: "Hospitals & Ambulances",
        href: "/services/hospitals",
      },
      {
        label: "Doctors & Clinics",
        href: "/services/doctors",
      },
      {
        label: "Blood Banks & Donors",
        href: "/services/blood",
      },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "Volunteers",
        href: "/volunteers",
      },
      {
        label: "Organizations",
        href: "/organizations",
      },
      {
        label: "Request Help",
        href: "/request-help",
      },
      {
        label: "How It Works",
        href: "/how-it-works",
      },
      {
        label: "About HelpConnect",
        href: "/about",
      },
    ],
  },
  {
    title: "Information",
    items: [
      {
        label: "FAQ",
        href: "/faq",
      },
      {
        label: "Contact Us",
        href: "/contact",
      },
      {
        label: "Privacy Policy",
        href: "/privacy",
      },
      {
        label: "Terms & Conditions",
        href: "/terms",
      },
      {
        label: "Safety Guidelines",
        href: "/safety",
      },
    ],
  },
];

const socialLinks = [
  {
    label: "Facebook",
    href: "#",
    icon: IconBrandFacebook,
  },
  {
    label: "Instagram",
    href: "#",
    icon: IconBrandInstagram,
  },
  {
    label: "LinkedIn",
    href: "#",
    icon: IconBrandLinkedin,
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      {/* Contact Support */}
      <div className="border-b border-slate-100 bg-slate-50">
        <div className="container">
          <div className="grid gap-8 py-10 md:grid-cols-3">
            {/* Need Help */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-primary">
                <IconHeartHandshake size={30} stroke={1.3} />
              </div>

              <div>
                <h3 className=" font-medium text-slate-800">
                  Need help?
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                  Find emergency services and community
                  support near you.
                </p>
              </div>
            </div>

            {/* Emergency Support */}
            <div className="flex items-start gap-4 md:border-l md:border-slate-200 md:pl-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-primary">
                <IconPhone size={30} stroke={1.3} />
              </div>

              <div>
                <h3 className=" font-medium text-slate-800">
                  Emergency support
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                  For immediate emergencies, contact{" "}
                  <a
                    href="tel:999"
                    className="text-primary underline underline-offset-2"
                  >
                    999
                  </a>
                  .
                </p>
              </div>
            </div>

            {/* Contact */}
            <div className="flex items-start gap-4 md:border-l md:border-slate-200 md:pl-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-primary">
                <IconMail size={30} stroke={1.3} />
              </div>

              <div>
                <h3 className=" font-medium text-slate-800">
                  Get in touch
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                  Have a question?{" "}
                  <Link
                    href="/contact"
                    className="text-primary underline underline-offset-2"
                  >
                    Contact us
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container">
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5"
            >
              <Image
                src="/images/logo/logo-orginal.png" alt="Logo" width={60} height={60} className="rounded-full" />
            </Link>


            <p className="mt-5 max-w-xs text-[11px] leading-6 text-slate-400">
              Helping people find emergency services,
              community support, and assistance when they
              need it most.
            </p>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400">
              <IconMapPin size={30} stroke={1.4} />
              Bangladesh
            </div>
          </div>

          {/* Dynamic Menus */}
          {footerMenus.map((menu) => (
            <div key={menu.title}>
              <h3 className="text-[16px] font-semibold text-slate-800">
                {menu.title}
              </h3>

              <div className="mt-5 space-y-3">
                {menu.items.map((item) => (
                  <FooterLink
                    key={item.href}
                    href={item.href}
                  >
                    {item.label}
                  </FooterLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="flex flex-col gap-5 border-t border-slate-100 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-slate-400">
            © {new Date().getFullYear()} HPBD. All
            rights reserved.
          </p>

          {/* Dynamic Social Links */}
          <div className="flex items-center gap-4 text-slate-400">
            {socialLinks.map((social) => {
              const Icon = social.icon;

              return (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="transition hover:text-primary"
                >
                  <Icon size={30} stroke={1.5} />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }) {
  return (
    <Link
      href={href}
      className="block text-[14px] text-slate-400 transition hover:text-primary"
    >
      {children}
    </Link>
  );
}