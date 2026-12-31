"use client";

import { useMemo, useState } from "react";
import BloodHero from "@/components/blood/BloodHero";
import BloodFilters from "@/components/blood/BloodFilters";
import BloodDonorGrid from "@/components/blood/BloodDonorGrid";
import ContactDonorModal from "@/components/blood/ContactDonorModal";
import BecomeDonor from "@/components/blood/BecomeDonor";
import { useGetVolunteersQuery } from "@/redux/features/auth/authApi";

export const bloodGroups = ["All Blood Groups", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function BloodPage() {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("All Blood Groups");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const { data: volunteerResponse, isLoading, isError } = useGetVolunteersQuery({ category: "blood-banks-&-blood-donors" });
  const profiles = volunteerResponse?.data ?? volunteerResponse ?? [];
  const donors = Array.isArray(profiles) ? profiles.map((profile) => ({
    ...profile,
    id: profile.userId ?? profile.id,
    bloodGroup: (profile.bloodGroups ?? []).join(", "),
    avatar: profile.name?.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
  })) : [];

  const filteredDonors = useMemo(() => donors.filter((donor) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [donor.name, donor.location, donor.bio, ...(donor.bloodGroups ?? [])].some((value) => value?.toLowerCase().includes(query));
    const matchesGroup = selectedGroup === "All Blood Groups" || donor.bloodGroups?.includes(selectedGroup);
    return matchesSearch && matchesGroup && (!availableOnly || donor.available);
  }), [donors, search, selectedGroup, availableOnly]);

  return <>
    <BloodHero search={search} setSearch={setSearch} onFilterClick={() => document.getElementById("blood-filters")?.scrollIntoView({ behavior: "smooth" })} />
    <div id="blood-filters"><BloodFilters selectedGroup={selectedGroup} setSelectedGroup={setSelectedGroup} availableOnly={availableOnly} setAvailableOnly={setAvailableOnly} bloodGroups={bloodGroups} /></div>
    {isError ? <div role="alert" className="container py-16 text-center text-slate-600">Could not load blood donor profiles. Please try again later.</div> : <BloodDonorGrid donors={filteredDonors} isLoading={isLoading} onContact={setSelectedDonor} />}
    <BecomeDonor />
    <ContactDonorModal donor={selectedDonor} onClose={() => setSelectedDonor(null)} />
  </>;
}
