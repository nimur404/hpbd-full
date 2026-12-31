import {
  IconDroplet,
  IconSearch,
  IconMapPin,
} from "@tabler/icons-react";

export default function BloodHero({
  search,
  setSearch,
  onFilterClick,
}) {
  return (
    <section className="flex min-h-[20vh] items-center border-b border-slate-100">
      <div className="container w-full">
        <div className="mx-auto max-w-3xl text-center">
          {/* <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <IconDroplet size={28} stroke={1.7} />
          </div>

          <p className="mt-6 font-medium text-primary">
            Blood Donor Network
          </p>

          <h1 className="mt-3 text-4xl font-normal tracking-tight text-slate-900 md:text-5xl">
            Find a blood donor
            <span className="text-primary"> nearby.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-500">
            Find available and verified blood donors near you.
            Search by blood group, location, and availability.
          </p> */}

          <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <IconSearch
                size={19}
                stroke={1.7}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search donor, location..."
                className="h-12 w-full border border-slate-200 bg-white pl-11 pr-4 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary"
              />
            </div>

            <button
              type="button"
              onClick={onFilterClick}
              className="flex h-12 items-center justify-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
            >
              <IconMapPin size={18} />
              Find Donors
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}