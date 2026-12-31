import { IconSearch } from "@tabler/icons-react";

export default function FindHelpSearch({
  search,
  setSearch,
  onSearch,
}) {
  return (
    <div className="mt-8 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <IconSearch
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search service provider..."
          className="h-12 w-full border border-slate-200 pl-11 pr-4 outline-none transition focus:border-primary"
        />
      </div>

      <button
        type="button"
        onClick={onSearch}
        className="h-12 bg-primary px-8 font-medium text-white transition hover:bg-primary/90"
      >
        Find Help
      </button>
    </div>
  );
}