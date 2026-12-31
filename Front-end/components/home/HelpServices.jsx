"use client";

import React from "react";
import {
  IconBuildingCommunity,
  IconBuildingHospital,
  IconAmbulance,
  IconStethoscope,
  IconDroplet,
  IconPill,
  IconCar,
  IconUsers,
  IconFlame,
} from "@tabler/icons-react";
import Link from "next/link";
import { useGetServiceCategoriesQuery } from "@/redux/features/auth/authApi";

const iconByName = {
  medical: IconBuildingHospital,
  blood: IconDroplet,
  doctor: IconStethoscope,
  pharmacy: IconPill,
  ambulance: IconAmbulance,
  rescue: IconFlame,
  community: IconUsers,
  other: IconBuildingCommunity,
};

export default function HelpServices() {
  const { data: response, isLoading } = useGetServiceCategoriesQuery();
  const categories = response?.data ?? response ?? [];
  return (
    <section id="help" className="bg-white ">
      <div className="container">
      

        {/* Services */}
        <div className="mx-auto pb-10 grid grid-cols-2 sm:grid-cols-3 gap-5">
          {isLoading ? <p className="col-span-full text-center text-slate-500">Loading services…</p> : categories.map((service) => {
            const Icon = iconByName[service.icon] ?? IconBuildingCommunity;

            return (
              <Link 
                key={service.id}
                href={`/help/${encodeURIComponent(service.id)}`}
                className="group relative flex bg-primary/5 py-10 rounded-lg cursor-pointer flex-col items-center text-center"
              >
                {/* Icon */}
                <div className="flex h-12 items-center justify-center text-primary transition-transform duration-200 group-hover:-translate-y-1">
                  <Icon
                    size={60}
                    stroke={1.3}
                  />
                </div>

                {/* Title */}
                <span className="mt-4 max-w-[180px] text-[16px] font-normal leading-5 text-slate-500 transition-colors group-hover:text-primary">
                  {service.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
