"use client";

import { useMemo, useState } from "react";

import LocationSelector from "@/components/find-help/LocationSelector";
import FindHelpSearch from "@/components/find-help/FindHelpSearch";
import ServiceProviderGrid from "@/components/find-help/ServiceProviderGrid";
import Link from "next/link";
import { IconMapPin } from "@tabler/icons-react";
import { useGetOrganizationPostsByCategoryQuery, useGetPaidServicesQuery, useGetServiceCategoriesQuery, useGetServiceStationsQuery, useGetVolunteersQuery } from "@/redux/features/auth/authApi";
import { bloodGroupFromSearch } from "@/lib/bloodGroups";

import {
  IconBuildingCommunity,
  IconFlame,
  IconAmbulance,
  IconStethoscope,
  IconDroplet,
  IconPill,
  IconCar,
  IconLifebuoy,
  IconHeartHandshake,
  IconBuildingHospital,
} from "@tabler/icons-react";

const iconByName = { medical: IconBuildingHospital, blood: IconDroplet, doctor: IconStethoscope, pharmacy: IconPill, ambulance: IconAmbulance, rescue: IconLifebuoy, community: IconBuildingCommunity, other: IconFlame };

export default function FindHelpPage({ initialCategory = "" }) {
  const category = initialCategory;
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [search, setSearch] = useState("");
  const [searched, setSearched] = useState(Boolean(initialCategory));
  const { data: categoryResponse } = useGetServiceCategoriesQuery();
  const activeCategories = categoryResponse?.data ?? categoryResponse ?? [];
  const currentCategory = Array.isArray(activeCategories) ? activeCategories.find((item) => item.id === category || item.slug === category) : null;
  const isStationCategory = /fire station|police station/i.test(currentCategory?.name ?? "");
  const categoryTitle = currentCategory?.name ?? category.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const CategoryIcon = iconByName[currentCategory?.icon] ?? IconBuildingCommunity;

  const locationFilter = {
    ...(division ? { division } : {}),
    ...(district ? { district } : {}),
    ...(upazila ? { upazila } : {}),
  };
  const bloodGroup = bloodGroupFromSearch(search);
  const { data: paidServiceResponse, isLoading: paidServicesLoading } = useGetPaidServicesQuery({
    ...(category ? { category: currentCategory?.id ?? category } : {}),
    ...locationFilter,
    ...(bloodGroup ? { bloodGroup } : {}),
  }, { skip: !searched });
  const { data: volunteerResponse, isLoading: volunteersLoading } = useGetVolunteersQuery({
    ...(category ? { category: currentCategory?.id ?? category } : {}),
    ...locationFilter,
    ...(bloodGroup ? { bloodGroup } : {}),
  }, { skip: !searched });
  const { data: organizationPostsResponse, isLoading: organizationPostsLoading } = useGetOrganizationPostsByCategoryQuery({
    category: currentCategory?.id ?? category,
    ...locationFilter,
  }, { skip: !searched || !category });
  const { data: stationResponse, isLoading: stationsLoading } = useGetServiceStationsQuery({ categoryId: currentCategory?.id ?? category, ...locationFilter, ...(search.trim() ? { search: search.trim() } : {}) }, { skip: !searched || !isStationCategory });
  const paidServiceProfiles = paidServiceResponse?.data ?? paidServiceResponse ?? [];
  const paidServiceProviders = Array.isArray(paidServiceProfiles) ? paidServiceProfiles.map((profile) => ({
    id: profile.userId ?? profile.id,
    name: profile.name,
    type: "paid-service",
    category: profile.services?.[0],
    services: profile.categories?.map((category) => category.name) ?? profile.services,
    serviceSlugs: profile.services ?? [],
    phone: profile.phone,
    location: profile.location,
    description: profile.description,
    pricingDetails: profile.pricingDetails,
    isAvailable: profile.isAvailable,
    bloodGroups: profile.bloodGroups ?? [],
    verified: false,
  })) : [];
  const volunteerProfiles = volunteerResponse?.data ?? volunteerResponse ?? [];
  const organizationPosts = organizationPostsResponse?.data ?? organizationPostsResponse ?? [];
  const volunteerProviders = Array.isArray(volunteerProfiles) ? volunteerProfiles.map((profile) => ({
    id: profile.userId ?? profile.id,
    name: profile.name,
    type: "volunteer",
    services: profile.categories?.map((service) => service.name) ?? profile.skills ?? [],
    phone: profile.phone,
    location: profile.location,
    description: profile.bio,
    isAvailable: profile.available,
    verified: profile.verified,
    bloodGroups: profile.bloodGroups ?? [],
  })) : [];
  const stationRecords = stationResponse?.data ?? stationResponse ?? [];
  const stationProviders = Array.isArray(stationRecords) ? stationRecords.map((station) => ({
    id: station.id,
    name: station.name,
    type: /fire station/i.test(station.category?.name ?? currentCategory?.name ?? "") ? "fire-station" : "police-station",
    phone: station.phone,
    alternatePhone: station.alternatePhone,
    location: [station.upazila, station.district, station.division].filter(Boolean).join(", "),
    description: station.category?.name ?? currentCategory?.name,
    isAvailable: true,
    verified: true,
  })) : [];

  const providers = useMemo(() => {
    if (!searched) {
      return [];
    }

    return [...paidServiceProviders, ...volunteerProviders, ...stationProviders].filter((provider) => !search || [provider.name, provider.description, provider.phone, provider.alternatePhone, provider.location, ...(provider.bloodGroups ?? [])].some((value) => value?.toLowerCase().includes(search.toLowerCase())));
  }, [
    category,
    search,
    searched,
    paidServiceProviders,
    volunteerProviders,
    stationProviders,
  ]);

  const handleDivisionChange = setDivision;
  const handleDistrictChange = setDistrict;

  return (
    <>
      {/* <FindHelpHero
        search={search}
        setSearch={setSearch}
        title={categoryTitle}
        description={currentCategory?.description || `Browse ${categoryTitle.toLowerCase()} and find a service provider near you.`}
      /> */}

      <section className="py-10">
        <div className="container">
          <div className="border border-slate-200 p-6 md:p-8">
            <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><CategoryIcon size={25} stroke={1.7} /></span>
              <div className="min-w-0"><p className="text-xs font-medium uppercase tracking-wide text-primary">Selected service category</p><h2 className="mt-1 text-lg font-semibold text-slate-900">{categoryTitle}</h2>{currentCategory?.description && <p className="mt-1 text-sm text-slate-500">{currentCategory.description}</p>}</div>
            </div>

            <LocationSelector
              division={division}
              district={district}
              upazila={upazila}
              onDivisionChange={handleDivisionChange}
              onDistrictChange={handleDistrictChange}
              onUpazilaChange={setUpazila}
            />

            <FindHelpSearch
              search={search}
              setSearch={setSearch}
              onSearch={() => setSearched(true)}
            />
          </div>
        </div>
      </section>

      <ServiceProviderGrid
        providers={providers}
        searched={searched}
        isLoading={paidServicesLoading || volunteersLoading || stationsLoading}
        categoryName={categoryTitle}
      />
      {searched && <section className="border-t border-slate-100 py-12"><div className="container"><div className="mb-7"><p className="text-primary">Community board</p><h2 className="mt-1 text-2xl font-normal text-slate-900">{categoryTitle} help posts</h2><p className="mt-2 text-slate-500">Offers and requests posted by organizations in this category.</p></div>{organizationPostsLoading ? <div className="border border-slate-200 py-14 text-center text-slate-500">Loading community posts…</div> : Array.isArray(organizationPosts) && organizationPosts.length ? <div className="grid gap-5 md:grid-cols-2">{organizationPosts.filter((post) => !search || `${post.title} ${post.description} ${post.organization?.name}`.toLowerCase().includes(search.toLowerCase())).map((post) => <OrganizationHelpPost key={post.id} post={post} />)}</div> : <div className="border border-slate-200 py-12 text-center text-slate-500">No organization help posts in this category yet.</div>}</div></section>}
    </>
  );
}

function OrganizationHelpPost({ post }) {
  const offered = post.type === "OFFER";
  return <article className="border border-slate-200 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><span className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium ${offered ? "bg-primary/10 text-primary" : "bg-amber-50 text-amber-700"}`}><IconHeartHandshake size={17} />{offered ? "Help offered" : "Help requested"}</span><span className="text-xs text-slate-400">{new Date(post.createdAt).toLocaleDateString()}</span></div><h3 className="mt-4 text-lg font-medium text-slate-900">{post.title}</h3><p className="mt-3 whitespace-pre-wrap leading-6 text-slate-600">{post.description}</p><div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><div><p className="flex items-center gap-2 text-sm font-medium text-slate-800"><IconBuildingCommunity size={17} className="text-primary" />{post.organization?.name ?? "Organization"}</p><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><IconMapPin size={16} />{post.area || post.organization?.location || "Location not specified"}</p></div>{post.organization?.id && <Link href={`/organizations/${post.organization.id}`} className="inline-flex h-10 items-center border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/5">View organization</Link>}</div>{post.contact && <p className="mt-3 text-sm text-slate-500">Contact: {post.contact}</p>}</article>;
}
