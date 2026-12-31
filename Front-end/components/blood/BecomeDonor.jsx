import {
  IconDroplet,
  IconHeartHandshake,
} from "@tabler/icons-react";
import Link from "next/link";

export default function BecomeDonor() {
  return (
    <section className="border-t border-slate-100 py-16">
      <div className="container">
        <div className="flex flex-col items-center justify-between gap-7 border border-slate-200 p-8 text-center md:flex-row md:text-left">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-primary/10 text-primary">
              <IconHeartHandshake size={24} />
            </div>

            <div>
              <h2 className="text-2xl font-normal text-slate-900">
                Become a blood donor
              </h2>

              <p className="mt-2 text-slate-500">
                Your donation could help save someone's life.
              </p>
            </div>
          </div>

          <Link
            href="/auth/register"
            className="flex h-11 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
          >
            <IconDroplet size={18} />
            Register as Donor
          </Link>
        </div>
      </div>
    </section>
  );
}