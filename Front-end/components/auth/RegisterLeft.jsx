import {
  IconCheck,
  IconHeartHandshake,
  IconShieldCheck,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";

export default function RegisterLeft() {
  return (
    <section className="relative hidden overflow-hidden bg-slate-950 lg:flex">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_35%)]" />

      <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5"
          >
            <Image
              src="/images/logo/logo-orginal.png" alt="Logo" width={100} height={100} className="rounded-full" />
          </Link>
        </div>

        {/* Content */}
        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-sm text-primary">
            <IconShieldCheck size={16} />
            Safe & Trusted Community
          </div>

          <h2 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
            Help is closer
            <br />
            than you think.
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-400">
            Connect with nearby emergency services, volunteers, doctors,
            blood donors, organizations and community support when you need it
            most.
          </p>

          {/* Features */}
          <div className="mt-10 space-y-5">
            {[
              "Find nearby emergency services",
              "Connect with verified volunteers",
              "Request blood, transport and medical help",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <IconCheck size={15} />
                </div>

                <span className="text-sm text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-500">
          Together we can make emergency support faster and easier.
        </p>
      </div>
    </section>
  );
}