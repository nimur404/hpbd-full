import { IconArrowRight } from "@tabler/icons-react";

export default function BecomeVolunteer() {
  return (
    <section className="border-t border-slate-100">
      <div className="container py-16">
        <div className="flex flex-col items-start justify-between gap-6 border border-slate-200 bg-slate-50 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="font-medium text-primary">
              Give back to your community
            </p>

            <h2 className="mt-2 text-2xl font-normal text-slate-900">
              Become a HelpConnect volunteer
            </h2>

            <p className="mt-3 max-w-xl leading-7 text-slate-500">
              Use your skills and time to help people nearby
              who need emergency or community assistance.
            </p>
          </div>

          <a
            href="/auth/register?role=volunteer"
            className="flex shrink-0 items-center gap-2 bg-primary px-6 py-3 font-medium text-white hover:bg-primary/90"
          >
            Become a Volunteer
            <IconArrowRight size={18} stroke={1.8} />
          </a>
        </div>
      </div>
    </section>
  );
}