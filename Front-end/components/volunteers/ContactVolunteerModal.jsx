"use client";

import {
  IconMapPin,
  IconPhone,
  IconShieldCheck,
  IconX,
} from "@tabler/icons-react";
import MessagePersonButton from "@/components/messaging/MessagePersonButton";

export default function ContactVolunteerModal({
  volunteer,
  onClose,
}) {
  if (!volunteer) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/40 px-5 backdrop-blur-[2px]">
      <div className="relative w-full max-w-md bg-white p-7 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-700"
        >
          <IconX size={20} stroke={1.7} />
        </button>

        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-medium text-primary">
          {volunteer.avatar}
        </div>

        <div className="mt-6 flex items-center gap-2">
          <h2 className="text-2xl font-normal text-slate-900">
            {volunteer.name}
          </h2>

          {volunteer.verified && (
            <IconShieldCheck
              size={19}
              stroke={1.8}
              className="text-primary"
            />
          )}
        </div>

        <div className="mt-3 flex items-center gap-2 text-slate-500">
          <IconMapPin size={17} stroke={1.7} />
          {volunteer.location}
        </div>

        <div className="mt-6 border-l-2 border-primary bg-slate-50 px-4 py-4">
          <p className="font-medium text-slate-800">
            Contact information
          </p>

          <p className="mt-2 text-slate-500">
            You can contact this volunteer directly for
            assistance.
          </p>
        </div>

        <a
          href={`tel:${volunteer.phone}`}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 bg-primary font-medium text-white hover:bg-primary/90"
        >
          <IconPhone size={18} stroke={1.8} />
          Call Volunteer
        </a>

        <MessagePersonButton
          person={volunteer}
          personType="volunteer"
          context={`Volunteer help · ${volunteer.skills.join(", ")}`}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 border border-primary font-medium text-primary transition hover:bg-primary/5"
        />

        <button
          type="button"
          onClick={onClose}
          className="mt-3 h-12 w-full border border-slate-200 font-medium text-slate-600"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
