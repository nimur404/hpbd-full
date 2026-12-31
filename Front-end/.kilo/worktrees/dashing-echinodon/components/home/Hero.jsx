import React from "react";
import {
  IconSearch,
  IconMapPin,
  IconArrowRight,
} from "@tabler/icons-react";

export default function Hero() {
  return (
    <section className="bg-white">
      <div className="container">
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          {/* Small Label */}
          <p className="mb-5 text-[14px] font-medium  tracking-[0.1em] text-primary">
            Help People | Find Help Quickly
          </p>

          {/* Heading */}
          <h1 className="max-w-3xl text-4xl font-normal leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[52px]">
            How can we help you{" "}
            <span className="text-primary">today?</span>
          </h1>

          {/* Description */}
          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500">
            Find nearby emergency services, request help, or connect
            with someone who can help you.
          </p>

          {/* Search */}
          <div className="mt-9 w-full max-w-2xl">
            <div className="flex h-14 items-center border border-slate-200 bg-white shadow-sm transition focus-within:border-primary">
              <IconSearch
                size={19}
                stroke={1.5}
                className="ml-5 shrink-0 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search for emergency services, doctors, hospitals..."
                className="h-full flex-1 bg-transparent px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              <button
                type="button"
                className="mr-1.5 flex h-11 items-center gap-2 bg-primary px-5 text-[16px] font-semibold text-white transition hover:bg-primary/90"
              >
                Search
                <IconArrowRight size={15} stroke={1.8} />
              </button>
            </div>
          </div>

          {/* Location */}
          <button
            type="button"
            className="mt-5 flex items-center gap-2 text-xs text-slate-500 transition hover:text-primary"
          >
            <IconMapPin
              size={15}
              stroke={1.5}
              className="text-primary"
            />

            <span>Find services near my location</span>
          </button>

          {/* Quick Help */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <span className="text-[14px] text-slate-400">
              Quick help:
            </span>

            <QuickLink>Police</QuickLink>
            <QuickLink>Hospital</QuickLink>
            <QuickLink>Fire Service</QuickLink>
            <QuickLink>Ambulance</QuickLink>
            <QuickLink>Blood Bank</QuickLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuickLink({ children }) {
  return (
    <button
      type="button"
      className="text-[14px] cursor-pointer text-slate-500 underline decoration-slate-200 underline-offset-4 transition hover:text-primary hover:decoration-primary"
    >
      {children}
    </button>
  );
}