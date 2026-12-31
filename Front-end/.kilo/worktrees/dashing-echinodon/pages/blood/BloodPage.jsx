"use client";

import { useMemo, useState } from "react";


export const bloodDonors = [
  {
    id: 1,
    name: "Rahim Ahmed",
    bloodGroup: "A+",
    location: "Uttara, Dhaka",
    distance: "1.2 km",
    phone: "+8801712345678",
    available: true,
    verified: true,
    gender: "Male",
    age: 28,
    lastDonation: "3 months ago",
    totalDonations: 8,
    donationType: "Whole Blood",
    avatar: "RA",
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    bloodGroup: "O+",
    location: "Mirpur, Dhaka",
    distance: "3.5 km",
    phone: "+8801812345678",
    available: true,
    verified: true,
    gender: "Female",
    age: 25,
    lastDonation: "4 months ago",
    totalDonations: 5,
    donationType: "Whole Blood",
    avatar: "NJ",
  },
  {
    id: 3,
    name: "Sakib Hasan",
    bloodGroup: "B+",
    location: "Dhanmondi, Dhaka",
    distance: "5.1 km",
    phone: "+8801912345678",
    available: false,
    verified: true,
    gender: "Male",
    age: 30,
    lastDonation: "1 month ago",
    totalDonations: 12,
    donationType: "Whole Blood",
    avatar: "SH",
  },
  {
    id: 4,
    name: "Tania Rahman",
    bloodGroup: "AB+",
    location: "Banani, Dhaka",
    distance: "6.2 km",
    phone: "+8801612345678",
    available: true,
    verified: false,
    gender: "Female",
    age: 27,
    lastDonation: "6 months ago",
    totalDonations: 4,
    donationType: "Whole Blood",
    avatar: "TR",
  },
  {
    id: 5,
    name: "Imran Hossain",
    bloodGroup: "O-",
    location: "Mohammadpur, Dhaka",
    distance: "7.4 km",
    phone: "+8801512345678",
    available: true,
    verified: true,
    gender: "Male",
    age: 32,
    lastDonation: "5 months ago",
    totalDonations: 15,
    donationType: "Whole Blood",
    avatar: "IH",
  },
  {
    id: 6,
    name: "Farhana Akter",
    bloodGroup: "B-",
    location: "Khilgaon, Dhaka",
    distance: "8.1 km",
    phone: "+8801312345678",
    available: true,
    verified: true,
    gender: "Female",
    age: 26,
    lastDonation: "2 months ago",
    totalDonations: 7,
    donationType: "Whole Blood",
    avatar: "FA",
  },
];

export const bloodGroups = [
  "All Blood Groups",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

import BloodHero from "@/components/blood/BloodHero";
import BloodFilters from "@/components/blood/BloodFilters";
import BloodDonorGrid from "@/components/blood/BloodDonorGrid";
import ContactDonorModal from "@/components/blood/ContactDonorModal";
import BecomeDonor from "@/components/blood/BecomeDonor";

 

export default function BloodPage() {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] =
    useState("All Blood Groups");
  const [availableOnly, setAvailableOnly] =
    useState(false);

  const [selectedDonor, setSelectedDonor] =
    useState(null);

  const filteredDonors = useMemo(() => {
    return bloodDonors.filter((donor) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        donor.name.toLowerCase().includes(searchValue) ||
        donor.location.toLowerCase().includes(searchValue) ||
        donor.bloodGroup
          .toLowerCase()
          .includes(searchValue);

      const matchesGroup =
        selectedGroup === "All Blood Groups" ||
        donor.bloodGroup === selectedGroup;

      const matchesAvailability =
        !availableOnly || donor.available;

      return (
        matchesSearch &&
        matchesGroup &&
        matchesAvailability
      );
    });
  }, [search, selectedGroup, availableOnly]);

  return (
    <>
      <BloodHero
        search={search}
        setSearch={setSearch}
        onFilterClick={() =>
          document
            .getElementById("blood-filters")
            ?.scrollIntoView({
              behavior: "smooth",
            })
        }
      />

      <div id="blood-filters">
        <BloodFilters
          selectedGroup={selectedGroup}
          setSelectedGroup={setSelectedGroup}
          availableOnly={availableOnly}
          setAvailableOnly={setAvailableOnly}
          bloodGroups={bloodGroups}
        />
      </div>

      <BloodDonorGrid
        donors={filteredDonors}
        onContact={setSelectedDonor}
      />

      <BecomeDonor />

      <ContactDonorModal
        donor={selectedDonor}
        onClose={() => setSelectedDonor(null)}
      />
    </>
  );
}