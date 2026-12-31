"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useGetOrganizationsQuery } from "@/redux/features/auth/authApi";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { EMPTY_BANGLADESH_LOCATION } from "@/lib/bangladeshLocation";
import { bloodGroupFromSearch } from "@/lib/bloodGroups";
import {
  IconAdjustmentsHorizontal,
  IconBuildingCommunity,
  IconMapPin,
  IconMapSearch,
  IconSearch,
} from "@tabler/icons-react";

export default function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const bloodGroup = bloodGroupFromSearch(search);
  const [location, setLocation] = useState(EMPTY_BANGLADESH_LOCATION);
  const [showFilters, setShowFilters] = useState(false);
  const { data: response, isLoading, isError } = useGetOrganizationsQuery({
    ...(location.division ? { division: location.division } : {}),
    ...(location.district ? { district: location.district } : {}),
    ...(location.upazila ? { upazila: location.upazila } : {}),
    ...(bloodGroup ? { bloodGroup } : {}),
  });
  const rawOrganizations = response?.data ?? response ?? [];
  const organizations = Array.isArray(rawOrganizations) ? rawOrganizations.map((organization) => ({
    ...organization,
    verified: false,
    followerCount: organization._count?.followers ?? 0,
    postCount: organization._count?.posts ?? 0,
  })) : [];

  const filteredOrganizations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return organizations.filter((organization) => {
      const matchesSearch =
        !query ||
        organization.name.toLowerCase().includes(query) ||
        organization.location.toLowerCase().includes(query) ||
        organization.type.toLowerCase().includes(query) ||
        organization.services.some((service) => service.toLowerCase().includes(query)) || (organization.bloodGroups ?? []).some((group) => group.toLowerCase().includes(query));
      return matchesSearch;
    });
  }, [organizations, search]);

  return (
    <main className="bg-white">
      <section className=" ">
        <div className="container">
          <div className="mx-auto max-w-3xl">
            <div className="flex h-14 items-center border border-slate-200 px-4 transition focus-within:border-primary">
              <IconSearch size={20} stroke={1.7} className="shrink-0 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search organizations, services, or location..."
                aria-label="Search organizations"
                className="ml-3 h-full w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowFilters((shown) => !shown)}
                aria-expanded={showFilters}
                className="ml-3 flex shrink-0 items-center gap-1 font-medium text-slate-500 transition hover:text-primary"
              >
                <IconMapSearch size={19} stroke={2} /> Filters
              </button>
            </div>
          </div>
        </div>
      </section>

      {showFilters && (
        <section className="container pt-6" aria-label="Organization filters">
          <div className="mx-auto max-w-3xl border border-slate-200 p-5">
            <p className="mb-3 font-medium text-slate-800">Filter by location</p>
            <BangladeshLocationPicker required={false} value={location} onChange={setLocation} />
          </div>
        </section>
      )}

      <section>
        <div className="container py-12 sm:py-14">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-medium text-primary">Organization directory</p>
              <h2 className="mt-2 text-2xl font-normal text-slate-900">Community services</h2>
            </div>
            <p className="text-slate-500" aria-live="polite">
              {isLoading ? "Loading organizations…" : isError ? "Could not load organizations" : null}
              {!isLoading && !isError && <>{filteredOrganizations.length} {filteredOrganizations.length === 1 ? "organization" : "organizations"} found</>}
            </p>
          </div>

          {isLoading ? <div className="border border-slate-200 py-16 text-center text-slate-500">Loading organization directory…</div> : isError ? <div role="alert" className="border border-red-200 bg-red-50 py-12 text-center text-red-700">The organization directory is temporarily unavailable.</div> : filteredOrganizations.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredOrganizations.map((organization) => (
                <OrganizationCard key={organization.id} organization={organization} />
              ))}
            </div>
          ) : (
            <div className="border border-slate-200 px-5 py-16 text-center">
              <IconBuildingCommunity size={40} stroke={1.4} className="mx-auto text-slate-300" />
              <h3 className="mt-5 text-xl text-slate-800">No organizations found</h3>
              <p className="mt-2 text-slate-500">Try a different search or update your filters.</p>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="container py-12 sm:py-16">
          <div className="flex flex-col items-start justify-between gap-6 border border-slate-200 bg-white p-7 sm:p-10 md:flex-row md:items-center">
            <div>
              <p className="font-medium text-primary">Make your services easier to find</p>
              <h2 className="mt-2 text-2xl font-normal text-slate-900">Register your organization</h2>
              <p className="mt-3 max-w-xl leading-7 text-slate-500">
                Add your organization to HelpConnect so people in your community can discover the support you offer.
              </p>
            </div>
            <a
              href="/auth/register?role=organization"
              className="inline-flex shrink-0 items-center justify-center bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary/90"
            >
              Register organization
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

function OrganizationCard({ organization }) {
  const createdAt = new Date(organization.createdAt).getTime();
  const ageMs = Date.now() - createdAt;
  const isNew = Number.isFinite(createdAt) && ageMs >= 0 && ageMs < 48 * 60 * 60 * 1000;

  return (
    <article className="flex h-full flex-col border border-slate-200 bg-white p-6 transition hover:border-primary/40 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
          <IconBuildingCommunity size={27} stroke={1.6} />
        </div>
        <div className="flex items-center gap-2">
          {isNew && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">New</span>}
        </div>
      </div>
      <p className="mt-5 text-sm font-medium text-primary">{organization.type}</p>
      <h3 className="mt-1 text-xl font-medium text-slate-900">{organization.name}</h3>
      <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
        <IconMapPin size={17} stroke={1.7} />
        <span>{organization.location}</span>
      </div>
      <p className="mt-4 leading-6 text-slate-500">{organization.description}</p>
      <p className="mt-3 text-sm text-slate-500">{organization.followerCount} followers · {organization.postCount} posts</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {organization.services.map((service) => (
          <span key={service} className="border border-slate-200 px-3 py-1.5 text-sm text-slate-600">
            {service}
          </span>
        ))}
      </div>
      <div className="mt-auto border-t border-slate-100 pt-5">
        <Link
          href={`/organizations/${organization.id}`}
          className="flex h-11 w-full items-center justify-center gap-2 bg-primary font-medium text-white transition hover:bg-primary/90"
        >
          View organization & help board
        </Link>
      </div>
    </article>
  );
}

