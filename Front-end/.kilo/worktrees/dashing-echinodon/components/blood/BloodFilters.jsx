import { IconAdjustmentsHorizontal } from "@tabler/icons-react";

export default function BloodFilters({
  selectedGroup,
  setSelectedGroup,
  availableOnly,
  setAvailableOnly,
  bloodGroups,
}) {
  return (
    <section className="border-b border-slate-100 bg-slate-50">
      <div className="container py-6">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <IconAdjustmentsHorizontal
              size={19}
              stroke={1.7}
              className="text-primary"
            />

            <span className="font-medium text-slate-800">
              Filter donors
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {bloodGroups.map((group) => {
              const active = selectedGroup === group;

              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className={`border px-4 py-2 transition ${
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-slate-600">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />

            Show only donors available now
          </label>
        </div>
      </div>
    </section>
  );
}