"use client";

export const volunteers = [
  {
    id: 1,
    name: "Rahim Ahmed",
    location: "Dhaka",
    distance: "1.2 km",
    skills: ["First Aid", "Medical Assistance"],
    availability: "Available now",
    available: true,
    verified: true,
    experience: "3 years",
    avatar: "RA",
    phone: "+8801712345678",
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    location: "Uttara, Dhaka",
    distance: "2.4 km",
    skills: ["Blood Donation", "Community Support"],
    availability: "Available now",
    available: true,
    verified: true,
    experience: "2 years",
    avatar: "NJ",
    phone: "+8801812456789",
  },
  {
    id: 3,
    name: "Tanvir Hasan",
    location: "Mirpur, Dhaka",
    distance: "3.1 km",
    skills: ["Emergency Transport", "First Aid"],
    availability: "Available today",
    available: true,
    verified: true,
    experience: "4 years",
    avatar: "TH",
    phone: "+8801912567890",
  },
  {
    id: 4,
    name: "Sadia Rahman",
    location: "Mohammadpur, Dhaka",
    distance: "4.2 km",
    skills: ["Medical Assistance", "Community Support"],
    availability: "Available today",
    available: true,
    verified: true,
    experience: "2 years",
    avatar: "SR",
    phone: "+8801612678901",
  },
  {
    id: 5,
    name: "Fahim Karim",
    location: "Banani, Dhaka",
    distance: "5.6 km",
    skills: ["Disaster Rescue", "Emergency Transport"],
    availability: "Available weekends",
    available: false,
    verified: true,
    experience: "5 years",
    avatar: "FK",
    phone: "+8801512789012",
  },
  {
    id: 6,
    name: "Mim Akter",
    location: "Badda, Dhaka",
    distance: "6.3 km",
    skills: ["Blood Donation", "First Aid"],
    availability: "Available now",
    available: true,
    verified: true,
    experience: "1 year",
    avatar: "MA",
    phone: "+8801312890123",
  },
];

export const skillOptions = [
  "All skills",
  "First Aid",
  "Medical Assistance",
  "Blood Donation",
  "Emergency Transport",
  "Disaster Rescue",
  "Community Support",
];

import { useMemo, useState } from "react";


import VolunteersHero from "@/components/volunteers/VolunteersHero";
import VolunteerFilters from "@/components/volunteers/VolunteerFilters";
import VolunteerGrid from "@/components/volunteers/VolunteerGrid";
import ContactVolunteerModal from "@/components/volunteers/ContactVolunteerModal";
import BecomeVolunteer from "@/components/volunteers/BecomeVolunteer";
import { useGetServiceCategoriesQuery, useGetVolunteersQuery } from "@/redux/features/auth/authApi";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { EMPTY_BANGLADESH_LOCATION } from "@/lib/bangladeshLocation";
import { bloodGroupFromSearch } from "@/lib/bloodGroups";

export default function VolunteersPage() {
  const [location, setLocation] = useState(EMPTY_BANGLADESH_LOCATION);
  const [search, setSearch] = useState("");
  const bloodGroup = bloodGroupFromSearch(search);
  const { data: volunteerResponse, isLoading, isError } = useGetVolunteersQuery({
    ...(location.division ? { division: location.division } : {}),
    ...(location.district ? { district: location.district } : {}),
    ...(location.upazila ? { upazila: location.upazila } : {}),
    ...(bloodGroup ? { bloodGroup } : {}),
  });
  const { data: categoryResponse } = useGetServiceCategoriesQuery();
  const categoryData = categoryResponse?.data ?? categoryResponse;
  const categories = Array.isArray(categoryData) ? categoryData : [];
  const [selectedSkill, setSelectedSkill] =
    useState("All skills");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] =
    useState(null);

  const volunteers = useMemo(() => (volunteerResponse?.data ?? []).map((profile) => ({
    ...profile,
    id: profile.userId ?? profile.id,
    avatar: profile.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    distance: profile.radiusKm ? `${profile.radiusKm} km service radius` : "",
    experience: "Not specified",
  })), [volunteerResponse]);

  const filteredVolunteers = useMemo(() => {
    return volunteers.filter((volunteer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        volunteer.name.toLowerCase().includes(searchValue) ||
        volunteer.location.toLowerCase().includes(searchValue) ||
        volunteer.skills.some((skill) =>
          skill.toLowerCase().includes(searchValue)
        ) || (volunteer.bloodGroups ?? []).some((group) => group.toLowerCase().includes(searchValue));

      const matchesSkill =
        selectedSkill === "All skills" ||
        volunteer.skills.includes(selectedSkill);

      const matchesAvailability =
        !availableOnly || volunteer.available;

      return (
        matchesSearch &&
        matchesSkill &&
        matchesAvailability
      );
    });
  }, [volunteers, search, selectedSkill, availableOnly]);

  return (
    <main className="bg-white">
      <VolunteersHero
        search={search}
        setSearch={setSearch}
        onFilter={() =>
          setShowFilters((previous) => !previous)
        }
      />

      {
        showFilters &&
        <section section className="container  py-6"><div className="mx-auto max-w-3xl border border-gray-100 p-2"><p className="mb-3 text-sm font-semibold text-slate-700">Narrow volunteers by location</p><BangladeshLocationPicker required={false} value={location} onChange={setLocation} /></div></section>
      }


      {
        isLoading ? (
          <div className="container py-10 text-center text-slate-500">Loading volunteers…</div>
        ) : isError ? (
          <div role="alert" className="container py-16 text-center text-slate-600">Could not load volunteers from the server. Please try again later.</div>
        ) : (
          <VolunteerGrid volunteers={filteredVolunteers} onContact={setSelectedVolunteer} />
        )
      }

      <BecomeVolunteer />

      <ContactVolunteerModal
        volunteer={selectedVolunteer}
        onClose={() => setSelectedVolunteer(null)}
      />
    </main >
  );
}
