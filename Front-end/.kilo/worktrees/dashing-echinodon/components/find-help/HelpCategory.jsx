import React from "react";

export default function HelpCategory({
  categories,
  selectedCategory,
  onSelect,
}) {
  return (
    <section>
      <h2 className="font-medium text-slate-800">
        What help do you need?
      </h2>

      <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {categories.map((category) => {
          const Icon = category.icon;
          const active = selectedCategory === category.value;

          return (
            <button
              key={category.value}
              type="button"
              onClick={() => onSelect(category.value)}
              className={`flex items-center gap-4 border p-4 text-left transition ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-slate-200 text-slate-600 hover:border-primary/40 hover:text-primary"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center ${
                  active
                    ? "bg-primary text-white"
                    : "bg-slate-50 text-slate-500"
                }`}
              >
                <Icon size={21} stroke={1.7} />
              </div>

              <span className="font-medium">
                {category.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}