"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconBuildingCommunity, IconBriefcase, IconHeartHandshake, IconMapPin, IconSearch } from "@tabler/icons-react";
import { useSearchSiteQuery } from "@/redux/features/auth/authApi";

const quickTerms = ["Police", "Hospital", "Fire Service", "Ambulance", "Blood Bank"];
const typeLabels = { "paid-service": "Service provider", volunteer: "Volunteer", organization: "Organization", station: "Emergency station" };

export default function Hero() {
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (search.trim().length < 2) { setSubmitted(""); return undefined; }
    const timer = setTimeout(() => setSubmitted(search.trim()), 280);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: response, isFetching, isError } = useSearchSiteQuery({ q: submitted }, { skip: submitted.length < 2 });
  const result = response?.data ?? response;
  const results = result?.results ?? [];

  function submit(event) {
    event.preventDefault();
    setSubmitted(search.trim());
    setExpanded(true);
  }

  function chooseQuickTerm(term) {
    setSearch(term);
    setSubmitted(term);
    setExpanded(true);
  }

  return (
    <section className="bg-white">
      <div className="container">
        <div className="flex min-h-[40vh] flex-col items-center justify-center py-14 text-center">
          <p className="mb-5 text-[14px] font-medium tracking-[1px] text-primary">Help People | Find Help Quickly</p>
          <h1 className="max-w-3xl text-2xl font-normal leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[52px]">How can we help you <span className="text-primary">today?</span></h1>
          <p className="mt-0 max-w-xl text-sm leading-7 text-slate-500">Find nearby emergency services, request help, or connect with someone who can help you.</p>

          <div className="relative mt-2 w-full max-w-2xl text-left">
            <form onSubmit={submit} role="search" className="flex h-14 items-center border border-slate-200 bg-white shadow-sm transition focus-within:border-primary">
              <IconSearch size={19} stroke={1.5} className="ml-5 shrink-0 text-slate-400" />
              <input type="search" value={search} onFocus={() => setExpanded(true)} onKeyDown={(event) => { if (event.key === "Escape") setExpanded(false); }} onChange={(event) => { setSearch(event.target.value); setExpanded(true); }} placeholder="Search services, volunteers, or organizations..." aria-label="Search services, volunteers, or organizations" className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400" />
              <button type="submit" className="mr-1.5 flex h-11 shrink-0 items-center gap-2 bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary/90">Search<IconArrowRight size={15} stroke={1.8} /></button>
            </form>

            {expanded && submitted.length >= 2 && <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><p className="text-sm font-semibold text-slate-800">Search results</p><p className="mt-0.5 text-xs text-slate-500">Services, volunteers, and organizations for “{submitted}”</p></div><button type="button" onClick={() => setExpanded(false)} className="text-xs font-medium text-slate-500 hover:text-primary">Close</button></div>
              {isFetching ? <div className="px-4 py-8 text-center text-sm text-slate-500">Searching…</div> : isError ? <div className="px-4 py-8 text-center text-sm text-red-600">Search is temporarily unavailable. Please try again.</div> : results.length ? <ul className="max-h-[min(55vh,440px)] divide-y divide-slate-100 overflow-y-auto">{results.map((item) => <li key={`${item.type}-${item.id}`}><Link href={item.href} onClick={() => setExpanded(false)} className="flex gap-3 px-4 py-3.5 transition hover:bg-slate-50"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">{item.type === "organization" ? <IconBuildingCommunity size={18} /> : item.type === "volunteer" ? <IconHeartHandshake size={18} /> : <IconBriefcase size={18} />}</span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="truncate text-sm font-semibold text-slate-800">{item.name}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium capitalize text-slate-500">{typeLabels[item.type]}</span></span><span className="mt-1 flex items-center gap-1 text-xs text-slate-500"><IconMapPin size={13} />{item.location || "Location not listed"}</span>{item.categories?.length > 0 && <span className="mt-1 block truncate text-xs text-primary">{item.categories.map((category) => category.name).join(" · ")}</span>}<span className="mt-1 line-clamp-1 block text-xs text-slate-400">{item.description}</span></span><IconArrowRight size={16} className="mt-2 shrink-0 text-slate-300" /></Link></li>)}</ul> : <div className="px-4 py-8 text-center"><p className="text-sm font-medium text-slate-700">No matches found</p><p className="mt-1 text-xs text-slate-500">Try a service name, skill, or location.</p></div>}
              {!isFetching && results.length > 0 && <div className="border-t border-slate-100 px-4 py-2 text-right text-[11px] text-slate-400">{result?.total ?? results.length} matches, ranked by relevance</div>}
            </div>}
          </div>

          <button type="button" className="mt-5 flex items-center gap-2 text-xs text-slate-500 transition hover:text-primary"><IconMapPin size={15} stroke={1.5} className="text-primary" /><span>Find services near my location</span></button>

          {/* <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3"><span className="text-[14px] text-slate-400">Quick help:</span>{quickTerms.map((term) => <button key={term} type="button" onClick={() => chooseQuickTerm(term)} className="cursor-pointer text-[14px] text-slate-500 underline decoration-slate-200 underline-offset-4 transition hover:text-primary hover:decoration-primary">{term}</button>)}</div> */}
        </div>
      </div>
    </section>
  );
}
