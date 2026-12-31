import { IconAdjustmentsHorizontal, IconSearch, IconUsers } from "@tabler/icons-react";

export default function VolunteersHero({
  search,
  setSearch,
  onFilter,
}) {
  return (
    <section className="flex min-h-[20vh] items-center border-b border-slate-100">
      <div className="container w-full py-16">
        {/* <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
            <IconUsers size={25} stroke={1.7} />
          </div>

          <p className="mt-6 font-medium text-primary">
            HelpConnect Volunteers
          </p>

          <h1 className="mt-3 text-4xl font-normal tracking-tight text-slate-900 md:text-5xl">
            People ready to help
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-500">
            Connect with trusted volunteers in your area
            who are ready to provide assistance when you
            need it.
          </p>
        </div> */}

        <div className="mx-auto mt-10 max-w-3xl">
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
             <IconAdjustmentsHorizontal stroke={2} /> Filters
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}