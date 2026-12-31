"use client";

import {
  IconX,
  IconPhone,
  IconMapPin,
  IconDroplet,
  IconCheck,
} from "@tabler/icons-react";
import MessagePersonButton from "@/components/messaging/MessagePersonButton";

export default function ContactDonorModal({
  donor,
  onClose,
}) {
  if (!donor) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-5 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 transition hover:text-slate-700"
        >
          <IconX size={20} />
        </button>

        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
            {donor.avatar}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-medium text-slate-900">
                {donor.name}
              </h2>

              {donor.verified && (
                <IconCheck
                  size={17}
                  className="text-primary"
                />
              )}
            </div>

            <p className="mt-1 text-slate-500">
              Blood Donor
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 border-y border-slate-100 py-5">
          <div className="flex items-center gap-3">
            <IconDroplet
              size={19}
              className="text-primary"
            />

            <div>
              <p className="text-slate-400">
                Blood Group
              </p>
              <p className="font-medium text-slate-800">
                {donor.bloodGroup}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <IconMapPin
              size={19}
              className="text-primary"
            />

            <div>
              <p className="text-slate-400">
                Location
              </p>
              <p className="font-medium text-slate-800">
                {donor.location}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <a
            href={`tel:${donor.phone}`}
            className="flex h-12 w-full items-center justify-center gap-2 bg-primary font-medium text-white transition hover:bg-primary/90"
          >
            <IconPhone size={18} />
            Call Donor
          </a>

          <MessagePersonButton
            person={donor}
            personType="donor"
            context={`Blood donation · ${donor.bloodGroup}`}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 border border-primary font-medium text-primary transition hover:bg-primary/5"
          />

          <p className="mt-4 text-center text-slate-400">
            Please contact the donor only for genuine blood
            donation needs.
          </p>
        </div>
      </div>
    </div>
  );
}
