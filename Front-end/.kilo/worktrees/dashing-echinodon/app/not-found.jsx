'use client';
import ROUTES from "@/config/routes";
import Link from "next/link";
import {
  IconArrowLeft,
  IconHeartHandshake,
  IconHome,
  IconSearch,
} from "@tabler/icons-react";

export default function NotFound() {
  return (
    <main className="min-h-[calc(100vh-80px)] bg-white">
      <div className="container flex min-h-[calc(100vh-80px)] items-center justify-center">
        <div className="w-full max-w-2xl text-center">
          {/* Icon */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center bg-primary/10 text-primary">
            <IconHeartHandshake size={32} stroke={1.6} />
          </div>

          {/* 404 */}
          <p className="mt-8 text-8xl font-semibold tracking-tight text-primary sm:text-9xl">
            404
          </p>

          {/* Content */}
          <div className="mt-5">
            <h1 className="text-3xl font-medium tracking-tight text-slate-900 sm:text-4xl">
              Page not found
            </h1>

            <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-500">
              Sorry, we couldn't find the page you're looking for. It may
              have been moved, removed, or the link may be incorrect.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={ROUTES.home}
              className="flex h-11 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
            >
              <IconHome size={18} stroke={1.8} />
              Go Home
            </Link>

            <Link
              href="/help"
              className="flex h-11 items-center gap-2 border border-slate-200 px-6 font-medium text-slate-600 transition hover:border-primary hover:text-primary"
            >
              <IconSearch size={18} stroke={1.8} />
              Find Help
            </Link>
          </div>

          {/* Back */}
          <button
            type="button"
            onClick={() => window.history.back()}
            className="mt-6 inline-flex items-center gap-2 text-slate-400 transition hover:text-primary"
          >
            <IconArrowLeft size={17} stroke={1.8} />
            Go back
          </button>

          {/* Bottom message */}
          <div className="mt-12 border-t border-slate-100 pt-6">
            <p className="text-slate-400">
              Need urgent help? Call{" "}
              <a
                href="tel:999"
                className="font-semibold text-primary hover:underline"
              >
                999
              </a>{" "}
              for emergency services.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}