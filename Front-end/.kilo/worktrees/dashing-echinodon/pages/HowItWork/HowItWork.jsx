"use client";

import Link from "next/link";
import {
  IconArrowRight,
  IconMapPin,
  IconSearch,
  IconMessageCircle,
  IconPhoneCall,
  IconHeartHandshake,
  IconPlus,
  IconSend,
  IconUsers,
  IconShieldCheck,
  IconCheck,
  IconAlertTriangle,
} from "@tabler/icons-react";

const findHelpSteps = [
  {
    id: 1,
    title: "Tell us what you need",
    description:
      "Choose the type of assistance you need, such as medical care, blood, transport, rescue, or community support.",
    icon: IconSearch,
  },
  {
    id: 2,
    title: "Share your location",
    description:
      "Use your location to discover nearby services, volunteers, organizations, and people who can help.",
    icon: IconMapPin,
  },
  {
    id: 3,
    title: "Connect with help",
    description:
      "Review available options and contact the right person, organization, or emergency service.",
    icon: IconMessageCircle,
  },
  {
    id: 4,
    title: "Get assistance",
    description:
      "Communicate directly, get directions, or request assistance from nearby helpers.",
    icon: IconPhoneCall,
  },
];

const postHelpSteps = [
  {
    id: 1,
    title: "Choose how you can help",
    description:
      "Share the type of support you can provide, whether it is volunteering, transport, medical support, blood donation, or other assistance.",
    icon: IconHeartHandshake,
  },
  {
    id: 2,
    title: "Post your availability",
    description:
      "Tell the community where and when you are available to provide help.",
    icon: IconPlus,
  },
  {
    id: 3,
    title: "Receive requests",
    description:
      "People nearby can discover your available support and send you a request for assistance.",
    icon: IconSend,
  },
  {
    id: 4,
    title: "Connect and help",
    description:
      "Communicate with the person who needs help and provide assistance when you can.",
    icon: IconUsers,
  },
];

const principles = [
  {
    title: "Location-based",
    description:
      "Find relevant services and people based on your location.",
    icon: IconMapPin,
  },
  {
    title: "Community-driven",
    description:
      "Connect people who need help with people who are ready to help.",
    icon: IconUsers,
  },
  {
    title: "Safety first",
    description:
      "Use verified information and follow safe communication practices.",
    icon: IconShieldCheck,
  },
];

export default function HowItWorksPage() {
  return (
    <main>
      {/* Hero */}
      <section className="border-b border-slate-100">
        <div className="container py-20 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 font-medium uppercase tracking-[0.18em] text-primary">
              How HelpConnect Works
            </p>

            <h1 className="text-4xl font-normal tracking-tight text-slate-900 sm:text-5xl">
              Help when you need it.
              <br />
              Support when you can.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl leading-7 text-slate-500">
              HelpConnect connects people who need assistance with nearby
              emergency services, volunteers, organizations, and community
              members who can help.
            </p>
          </div>
        </div>
      </section>

      {/* Main Actions */}
      <section>
        <div className="container py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-normal tracking-tight text-slate-900">
              What do you want to do?
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              Whether you need assistance or want to support someone, start
              with the option that matches your situation.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Find Help */}
            <div className="group border border-slate-200 bg-white p-8 transition hover:border-primary sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
                <IconSearch size={28} stroke={1.5} />
              </div>

              <p className="mt-8 font-medium uppercase tracking-[0.15em] text-primary">
                I Need Help
              </p>

              <h3 className="mt-3 text-3xl font-normal tracking-tight text-slate-900">
                Find Help
              </h3>

              <p className="mt-5 max-w-xl leading-7 text-slate-500">
                Need assistance? Tell us what you need and discover nearby
                emergency services, hospitals, volunteers, organizations,
                blood donors, transport, and community support.
              </p>

              <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
                <FeatureItem text="Find nearby emergency services" />
                <FeatureItem text="Connect with volunteers and organizations" />
                <FeatureItem text="Request community assistance" />
                <FeatureItem text="Get directions and contact information" />
              </div>

              <Link
                href="/find-help"
                className="mt-8 inline-flex h-11 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
              >
                Find Help
                <IconArrowRight size={18} stroke={1.8} />
              </Link>
            </div>

            {/* Post Help */}
            <div className="group border border-slate-200 bg-white p-8 transition hover:border-primary sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
                <IconHeartHandshake size={28} stroke={1.5} />
              </div>

              <p className="mt-8 font-medium uppercase tracking-[0.15em] text-primary">
                I Can Help
              </p>

              <h3 className="mt-3 text-3xl font-normal tracking-tight text-slate-900">
                Post Help
              </h3>

              <p className="mt-5 max-w-xl leading-7 text-slate-500">
                Have time, skills, resources, or support to offer? Share what
                you can provide and connect with people in your community who
                need assistance.
              </p>

              <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
                <FeatureItem text="Offer your skills or resources" />
                <FeatureItem text="Set your availability and location" />
                <FeatureItem text="Receive nearby help requests" />
                <FeatureItem text="Connect directly with people in need" />
              </div>

              <Link
                href="/post-help"
                className="mt-8 inline-flex h-11 items-center gap-2 border border-slate-300 px-6 font-medium text-slate-700 transition hover:border-primary hover:text-primary"
              >
                Post Help
                <IconArrowRight size={18} stroke={1.8} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Find Help Process */}
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="container py-16 sm:py-20">
          <SectionHeader
            eyebrow="Find Help"
            title="Getting help is simple"
            description="A few simple steps can connect you with the right assistance."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {findHelpSteps.map((step) => (
              <StepCard key={step.id} step={step} />
            ))}
          </div>
        </div>
      </section>

      {/* Post Help Process */}
      <section>
        <div className="container py-16 sm:py-20">
          <SectionHeader
            eyebrow="Post Help"
            title="Turn your support into action"
            description="If you can help someone, HelpConnect makes it easier to connect with people who need you."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {postHelpSteps.map((step) => (
              <StepCard key={step.id} step={step} />
            ))}
          </div>
        </div>
      </section>

      {/* How Matching Works */}
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="container py-16 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="font-medium uppercase tracking-[0.18em] text-primary">
                Smart Connection
              </p>

              <h2 className="mt-4 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">
                Find the right help, closer to you.
              </h2>

              <p className="mt-5 leading-7 text-slate-500">
                HelpConnect uses your selected service and location to help
                surface relevant emergency services, organizations,
                volunteers, and community support.
              </p>

              <div className="mt-8 space-y-4">
                <MatchingPoint
                  title="Choose a service"
                  description="Select the type of help you need or want to provide."
                />

                <MatchingPoint
                  title="Use your location"
                  description="Discover relevant options around your selected area."
                />

                <MatchingPoint
                  title="Connect directly"
                  description="Call, message, request assistance, or get directions."
                />
              </div>
            </div>

            <div className="border border-slate-200 bg-white p-8 sm:p-10">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                <div className="flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
                  <IconMapPin size={24} stroke={1.5} />
                </div>

                <div>
                  <h3 className="font-medium text-slate-900">
                    Nearby Assistance
                  </h3>

                  <p className="mt-1 text-slate-500">
                    Based on your selected location
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <ServicePreview
                  icon={IconShieldCheck}
                  title="Emergency Services"
                  description="Police, fire and rescue"
                />

                <ServicePreview
                  icon={IconHeartHandshake}
                  title="Community Volunteers"
                  description="People ready to help"
                />

                <ServicePreview
                  icon={IconUsers}
                  title="Organizations"
                  description="Verified community support"
                />
              </div>

              <Link
                href="/find-help"
                className="mt-6 flex h-11 items-center justify-center gap-2 border border-primary text-primary transition hover:bg-primary hover:text-white"
              >
                Explore Nearby Help
                <IconArrowRight size={18} stroke={1.8} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section>
        <div className="container py-16 sm:py-20">
          <SectionHeader
            eyebrow="Our Approach"
            title="Built around people and community"
            description="HelpConnect is designed to make finding and offering assistance simple."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {principles.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="border border-slate-200 p-7"
                >
                  <div className="flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
                    <Icon size={24} stroke={1.5} />
                  </div>

                  <h3 className="mt-6 text-xl font-medium text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency Notice */}
      <section className="border-t border-slate-100">
        <div className="container py-12">
          <div className="flex flex-col gap-6 border border-primary/20 bg-primary/5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary/10 text-primary">
                <IconAlertTriangle size={23} stroke={1.6} />
              </div>

              <div>
                <h3 className="font-medium text-slate-900">
                  Is this an immediate emergency?
                </h3>

                <p className="mt-2 leading-6 text-slate-500">
                  For immediate danger or urgent emergency assistance, contact
                  official emergency services directly.
                </p>
              </div>
            </div>

            <a
              href="tel:999"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
            >
              <IconPhoneCall size={18} stroke={1.8} />
              Call 999
            </a>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section>
        <div className="container pb-20 pt-8 sm:pb-24">
          <div className="border border-slate-200 px-6 py-12 text-center sm:px-10">
            <h2 className="text-3xl font-normal tracking-tight text-slate-900">
              Ready to make a difference?
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">
              Find the help you need or offer your support to someone in your
              community.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/help"
                className="inline-flex h-11 items-center justify-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
              >
                Find Help
                <IconSearch size={18} stroke={1.8} />
              </Link>

              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 border border-slate-300 px-6 font-medium text-slate-700 transition hover:border-primary hover:text-primary"
              >
                Post Help
                <IconHeartHandshake size={18} stroke={1.8} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-medium uppercase tracking-[0.18em] text-primary">
        {eyebrow}
      </p>

      <h2 className="mt-4 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function FeatureItem({ text }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <IconCheck size={13} stroke={2} />
      </div>

      <p className="text-slate-600">{text}</p>
    </div>
  );
}

function StepCard({ step }) {
  const Icon = step.icon;

  return (
    <div className="relative border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center bg-primary/10 text-primary">
          <Icon size={22} stroke={1.5} />
        </div>

        <span className="font-medium text-slate-300">
          0{step.id}
        </span>
      </div>

      <h3 className="mt-6 text-xl font-medium text-slate-900">
        {step.title}
      </h3>

      <p className="mt-3 leading-7 text-slate-500">
        {step.description}
      </p>
    </div>
  );
}

function MatchingPoint({ title, description }) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
        <IconCheck size={14} stroke={2} />
      </div>

      <div>
        <h3 className="font-medium text-slate-900">{title}</h3>

        <p className="mt-1 leading-6 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function ServicePreview({ icon: Icon, title, description }) {
  return (
    <div className="flex items-center gap-4 py-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-slate-50 text-primary">
        <Icon size={21} stroke={1.5} />
      </div>

      <div>
        <h3 className="font-medium text-slate-900">{title}</h3>

        <p className="mt-1 text-slate-500">{description}</p>
      </div>
    </div>
  );
}