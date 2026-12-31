import ServiceProviderCard from "./ServiceProviderCard";

export default function ServiceProviderGrid({
  providers,
  searched,
  isLoading = false,
  categoryName = "",
}) {
  if (!searched) {
    return null;
  }

  return (
    <section className="border-t border-slate-100 py-12">
      <div className="container">
        <div className="mb-7">
          <p className="text-primary">
            {categoryName || "Service providers"}
          </p>

          <h2 className="mt-1 text-2xl font-normal text-slate-900">
            {categoryName ? `${categoryName} providers` : "All service providers"}
          </h2>

          <p className="mt-2 text-slate-500">
            {providers.length} service providers found.
          </p>
        </div>

        {isLoading ? (
          <div className="border border-slate-200 py-16 text-center text-slate-500">Loading service providers…</div>
        ) : providers.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider) => (
              <ServiceProviderCard
                key={provider.id}
                provider={provider}
              />
            ))}
          </div>
        ) : (
          <div className="border border-slate-200 py-16 text-center">
            <h3 className="text-xl font-medium text-slate-800">
              No service provider found
            </h3>

            <p className="mt-2 text-slate-500">
              No provider profiles are available yet. Try another location or check back later.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
