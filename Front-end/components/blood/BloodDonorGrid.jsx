import BloodDonorCard from "./BloodDonorCard";

export default function BloodDonorGrid({
  donors,
  isLoading,
  onContact,
}) {
  if (isLoading) return <div className="container py-20 text-center text-slate-500">Loading blood donor profiles…</div>;
  if (!donors.length) {
    return (
      <div className="container py-20 text-center">
        <h3 className="text-xl font-medium text-slate-800">
          No donors found
        </h3>

        <p className="mt-2 text-slate-500">
          Try another blood group, location, or search term.
        </p>
      </div>
    );
  }

  return (
    <section className="py-12">
      <div className="container">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <p className="text-primary">
              Blood Donors
            </p>

            <h2 className="mt-1 text-2xl font-normal text-slate-900">
              Available donors near you
            </h2>
          </div>

          <p className="text-slate-500">
            {donors.length} donors found
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => (
            <BloodDonorCard
              key={donor.id}
              donor={donor}
              onContact={onContact}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
