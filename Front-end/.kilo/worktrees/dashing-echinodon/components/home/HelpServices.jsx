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

const services = [
  {
    title: "Police Stations",
    icon: IconBuildingCommunity,
    isNew: true,
    
  },
  {
    title: "Fire & Rescue",
    icon: IconFlame ,
  },
  {
    title: "Hospitals & Ambulances",
    icon: IconAmbulance,
  },
  {
    title: "Blood Banks & Blood Donors",
    icon: IconDroplet,
  },
  {
    title: "Doctors & Clinics",
    icon: IconStethoscope,
  },
  {
    title: "Pharmacies",
    icon: IconPill,
  },
  {
    title: "Emergency Transport",
    icon: IconCar,
  },
  {
    title: "Disaster Protection & Rescue",
    icon: IconBuildingHospital,
  },
  {
    title: "Volunteers & Community Assistance",
    icon: IconUsers,
  },
];

export default function HelpServices() {
  return (
    <section id="help" className="bg-white py-10 sm:py-20">
      <div className="container">
        {/* Section Header */}
        <div className=" text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
            Help Services
          </p>

          <h2 className="mt-3 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">
            Find the help you need
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            Quickly connect with emergency services and community
            support available near you.
          </p>
        </div>

        {/* Services */}
        <div className="mx-auto mt-16 grid grid-cols-2 sm:grid-cols-3 gap-5">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <Link 
                key={service.title}
                href={`/help/${service.title.toLowerCase().replace(/ /g, '-')}`}
                className="group relative flex bg-primary/5 py-10 rounded-lg cursor-pointer flex-col items-center text-center"
              >
                {
                  service?.isNew && (
                    <span className="absolute top-2 right-2 inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-medium text-white">
                      New
                    </span>
                  )
                }
                {/* Icon */}
                <div className="flex h-12 items-center justify-center text-primary transition-transform duration-200 group-hover:-translate-y-1">
                  <Icon
                    size={60}
                    stroke={1.3}
                  />
                </div>

                {/* Title */}
                <span className="mt-4 max-w-[180px] text-[16px] font-normal leading-5 text-slate-500 transition-colors group-hover:text-primary">
                  {service.title}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}