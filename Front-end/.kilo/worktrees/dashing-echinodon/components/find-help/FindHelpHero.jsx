import { IconSearch } from "@tabler/icons-react";

export default function FindHelpHero({
  search,
  setSearch,
}) {
  return (
    <section className="border-b border-slate-100">
      <div className="container py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-medium text-primary">
            Find Help
          </p>

          <h1 className="mt-3 text-4xl font-normal tracking-tight text-slate-900 md:text-5xl">
            Find the help you need,
            <span className="text-primary"> nearby.</span>
          </h1>

          <p className="mt-5 leading-7 text-slate-500">
            Find volunteers, organizations, hospitals,
            blood donors and emergency services near you.
          </p>

          <div className="relative mx-auto mt-8 max-w-2xl">
            <IconSearch
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service provider..."
              className="h-12 w-full border border-slate-200 bg-white pl-11 pr-4 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary"
            />
          </div>
        </div>
      </div>
    </section>
  );
}