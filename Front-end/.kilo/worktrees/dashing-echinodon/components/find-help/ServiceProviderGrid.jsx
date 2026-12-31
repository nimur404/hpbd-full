import ServiceProviderCard from "./ServiceProviderCard";

export default function ServiceProviderGrid({
  providers,
  searched,
}) {
  if (!searched) {
    return null;
  }

  return (
    <section className="border-t border-slate-100 py-12">
      <div className="container">
        <div className="mb-7">
          <p className="text-primary">
            Search Results
          </p>

          <h2 className="mt-1 text-2xl font-normal text-slate-900">
            Available help near you
          </h2>

          <p className="mt-2 text-slate-500">
            {providers.length} service providers found.
          </p>
        </div>

        {providers.length ? (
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
              Try another category or location.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}