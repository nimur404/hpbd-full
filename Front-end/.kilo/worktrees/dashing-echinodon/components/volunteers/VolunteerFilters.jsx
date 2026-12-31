import { useState } from "react";

export const skillOptions = [
  "All skills",
  "First Aid",
  "Medical Assistance",
  "Blood Donation",
  "Emergency Transport",
  "Disaster Rescue",
  "Community Support",
];

export default function VolunteerFilters({
  selectedSkill,
  setSelectedSkill,
  availableOnly,
  setAvailableOnly,
  show,
}) {
  if (!show) return null;

  return (
    <div className="container">
      <div className="mx-auto max-w-3xl border border-slate-200 p-5">
        <p className="font-medium text-slate-800">
          Filter by skill
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {skillOptions?.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSelectedSkill(skill)}
              className={`border px-3 py-2 transition ${
                selectedSkill === skill
                  ? "border-primary bg-primary text-white"
                  : "border-slate-200 text-slate-600 hover:border-primary hover:text-primary"
              }`}
            >
              {skill}
            </button>
          ))}
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(event) =>
              setAvailableOnly(event.target.checked)
            }
            className="h-4 w-4 accent-primary"
          />

          <span className="text-slate-600">
            Available volunteers only
          </span>
        </label>
      </div>
    </div>
  );
}