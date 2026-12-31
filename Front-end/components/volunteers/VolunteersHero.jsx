import { IconAdjustmentsHorizontal, IconMapSearch, IconSearch, IconUsers } from "@tabler/icons-react";

export default function VolunteersHero({
  search,
  setSearch,
  onFilter,
}) {
  return (
    <section className="flex items-center ">
      <div className="container w-full">
      
        <div className="mx-auto max-w-3xl">
          <div className="flex h-14 items-center border border-slate-200 px-4 transition focus-within:border-primary">
            <IconSearch
              size={20}
              stroke={1.7}
              className="shrink-0 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search volunteers, skills or location..."
              className="ml-3 h-full w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={onFilter}
              className="ml-3 font-medium text-slate-500 transition hover:text-primary flex items-center gap-1"
            >
             <IconMapSearch stroke={2} /> Filters
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}