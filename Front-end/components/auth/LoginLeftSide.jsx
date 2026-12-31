import {
  IconHeartHandshake,
  IconShieldCheck,
  IconMapPin,
  IconUsers,
  IconPhoneCall,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";

export default function LoginLeftSide() {
  return (
    <section className="relative hidden overflow-hidden bg-slate-950 lg:flex">
      {/* Background decoration */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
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

        {/* Main content */}
        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-sm font-medium text-primary">
              Safe & Trusted Community
            </span>
          </div>

          <h2 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
            Welcome back to{" "}
            <span className="text-primary">HelpConnect</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-400">
            Connect with people who need help and those who are ready to help.
            Together, we can build a safer and more supportive community.
          </p>

          {/* Features */}
          <div className="mt-10 space-y-5">
            <Feature
              icon={IconMapPin}
              title="Find Help Nearby"
              description="Discover emergency services and community support around you."
            />

            <Feature
              icon={IconUsers}
              title="Connect With Volunteers"
              description="Get connected with verified volunteers and organizations."
            />

            <Feature
              icon={IconShieldCheck}
              title="Safe & Verified"
              description="Trusted services and verified community members."
            />

            <Feature
              icon={IconPhoneCall}
              title="Emergency Support"
              description="Quick access to emergency services when you need them."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <IconShieldCheck size={17} />
          <span>Your safety and privacy matter to us.</span>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 text-primary">
        <Icon size={21} stroke={1.8} />
      </div>

      <div>
        <h3 className="font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}