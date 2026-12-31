"use client";

import { useMemo, useState } from "react";

import FindHelpHero from "@/components/find-help/FindHelpHero";
import HelpCategory from "@/components/find-help/HelpCategory";
import LocationSelector from "@/components/find-help/LocationSelector";
import FindHelpSearch from "@/components/find-help/FindHelpSearch";
import ServiceProviderGrid from "@/components/find-help/ServiceProviderGrid";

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

export const helpCategories = [
  {
    value: "police",
    label: "Police Stations",
    icon: IconBuildingCommunity,
  },
  {
    value: "fire-rescue",
    label: "Fire & Rescue",
    icon: IconFlame,
  },
  {
    value: "hospital",
    label: "Hospitals & Ambulances",
    icon: IconAmbulance,
  },
  {
    value: "doctor",
    label: "Doctors & Clinics",
    icon: IconStethoscope,
  },
  {
    value: "blood",
    label: "Blood Banks & Donors",
    icon: IconDroplet,
  },
  {
    value: "pharmacy",
    label: "Pharmacies",
    icon: IconPill,
  },
  {
    value: "transport",
    label: "Emergency Transport",
    icon: IconCar,
  },
  {
    value: "disaster",
    label: "Disaster Rescue",
    icon: IconLifebuoy,
  },
  {
    value: "volunteer",
    label: "Volunteers",
    icon: IconHeartHandshake,
  },
  {
    value: "organization",
    label: "Organizations",
    icon: IconBuildingHospital,
  },
];
export const divisions = [
  { value: "dhaka", label: "Dhaka" },
  { value: "chattogram", label: "Chattogram" },
  { value: "rajshahi", label: "Rajshahi" },
  { value: "khulna", label: "Khulna" },
  { value: "barishal", label: "Barishal" },
  { value: "sylhet", label: "Sylhet" },
  { value: "rangpur", label: "Rangpur" },
  { value: "mymensingh", label: "Mymensingh" },
];

export const districts = {
  dhaka: [
    { value: "dhaka", label: "Dhaka" },
    { value: "gazipur", label: "Gazipur" },
    { value: "narayanganj", label: "Narayanganj" },
    { value: "tangail", label: "Tangail" },
  ],

  chattogram: [
    { value: "chattogram", label: "Chattogram" },
    { value: "cox-bazar", label: "Cox's Bazar" },
    { value: "cumilla", label: "Cumilla" },
    { value: "feni", label: "Feni" },
  ],

  rajshahi: [
    { value: "rajshahi", label: "Rajshahi" },
    { value: "natore", label: "Natore" },
    { value: "naogaon", label: "Naogaon" },
    { value: "pabna", label: "Pabna" },
  ],
};

export const upazilas = {
  dhaka: [
    { value: "savar", label: "Savar" },
    { value: "dhamrai", label: "Dhamrai" },
    { value: "keraniganj", label: "Keraniganj" },
  ],

  gazipur: [
    { value: "gazipur-sadar", label: "Gazipur Sadar" },
    { value: "kapasia", label: "Kapasia" },
    { value: "kaliganj", label: "Kaliganj" },
  ],

  narayanganj: [
    { value: "narayanganj-sadar", label: "Narayanganj Sadar" },
    { value: "rupganj", label: "Rupganj" },
    { value: "sonargaon", label: "Sonargaon" },
  ],

  chattogram: [
    { value: "patiya", label: "Patiya" },
    { value: "sitakunda", label: "Sitakunda" },
    { value: "hathazari", label: "Hathazari" },
  ],
};

const serviceProviders = [
  {
    id: 1,
    name: "Rahim Ahmed",
    type: "volunteer",
    category: "volunteer",
    phone: "+8801712345678",
    location: "Uttara, Dhaka",
    division: "dhaka",
    district: "dhaka",
    upazila: "savar",
    verified: true,
  },
  {
    id: 2,
    name: "Dhaka Blood Bank",
    type: "blood",
    category: "blood",
    phone: "+8801812345678",
    location: "Dhaka",
    division: "dhaka",
    district: "dhaka",
    upazila: "savar",
    verified: true,
  },
  {
    id: 3,
    name: "Hope Care Organization",
    type: "organization",
    category: "organization",
    phone: "+8801912345678",
    location: "Gazipur",
    division: "dhaka",
    district: "gazipur",
    upazila: "gazipur-sadar",
    organizationId: 101,
    verified: true,
  },
];

export default function FindHelpPage() {
  const [category, setCategory] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [search, setSearch] = useState("");
  const [searched, setSearched] = useState(false);

  const districtOptions = districts[division] || [];
  const upazilaOptions = upazilas[district] || [];

  const providers = useMemo(() => {
    if (!searched) {
      return [];
    }

    return serviceProviders.filter((provider) => {
      const matchesCategory =
        !category ||
        provider.category === category;

      const matchesDivision =
        !division ||
        provider.division === division;

      const matchesDistrict =
        !district ||
        provider.district === district;

      const matchesUpazila =
        !upazila ||
        provider.upazila === upazila;

      const matchesSearch =
        !search ||
        provider.name
          .toLowerCase()
          .includes(search.toLowerCase());

      return (
        matchesCategory &&
        matchesDivision &&
        matchesDistrict &&
        matchesUpazila &&
        matchesSearch
      );
    });
  }, [
    category,
    division,
    district,
    upazila,
    search,
    searched,
  ]);

  const handleDivisionChange = (value) => {
    setDivision(value);
    setDistrict("");
    setUpazila("");
  };

  const handleDistrictChange = (value) => {
    setDistrict(value);
    setUpazila("");
  };

  return (
    <>
      <FindHelpHero
        search={search}
        setSearch={setSearch}
      />

      <section className="py-10">
        <div className="container">
          <div className="border border-slate-200 p-6 md:p-8">
            <HelpCategory
              categories={helpCategories}
              selectedCategory={category}
              onSelect={setCategory}
            />

            <LocationSelector
              division={division}
              district={district}
              upazila={upazila}
              divisions={divisions}
              districts={districtOptions}
              upazilas={upazilaOptions}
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
      />
    </>
  );
}