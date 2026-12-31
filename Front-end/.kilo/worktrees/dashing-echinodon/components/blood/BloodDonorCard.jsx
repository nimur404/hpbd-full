import {
  IconMapPin,
  IconPhone,
  IconCheck,
  IconDroplet,
  IconCalendar,
  IconHeart,
} from "@tabler/icons-react";

export default function BloodDonorCard({
  donor,
  onContact,
}) {
  return (
    <article className="border border-slate-200 bg-white p-5 transition hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
            {donor.avatar}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-900">
                {donor.name}
              </h3>

              {donor.verified && (
                <span className="flex items-center gap-1 text-primary">
                  <IconCheck size={15} stroke={2} />
                </span>
              )}
            </div>

            <div className="mt-1 flex items-center gap-1 text-slate-500">
              <IconMapPin size={15} stroke={1.7} />
              {donor.location}
            </div>
          </div>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-primary/5 font-bold text-primary">
          {donor.bloodGroup}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">
        <div>
          <p className="text-slate-400">Distance</p>
          <p className="mt-1 font-medium text-slate-700">
            {donor.distance}
          </p>
        </div>

        <div>
          <p className="text-slate-400">Age</p>
          <p className="mt-1 font-medium text-slate-700">
            {donor.age} years
          </p>
        </div>

        <div className="flex items-start gap-2">
          <IconCalendar
            size={17}
            stroke={1.7}
            className="mt-0.5 text-slate-400"
          />

          <div>
            <p className="text-slate-400">Last Donation</p>
            <p className="mt-1 font-medium text-slate-700">
              {donor.lastDonation}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <IconHeart
            size={17}
            stroke={1.7}
            className="mt-0.5 text-slate-400"
          />

          <div>
            <p className="text-slate-400">Donations</p>
            <p className="mt-1 font-medium text-slate-700">
              {donor.totalDonations} times
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              donor.available ? "bg-primary" : "bg-slate-300"
            }`}
          />

          <span
            className={
              donor.available
                ? "text-primary"
                : "text-slate-400"
            }
          >
            {donor.available ? "Available now" : "Currently unavailable"}
          </span>
        </div>

        <span className="flex items-center gap-1 text-slate-500">
          <IconDroplet size={16} />
          {donor.donationType}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onContact(donor)}
        disabled={!donor.available}
        className={`mt-5 flex h-11 w-full items-center justify-center gap-2 font-medium transition ${
          donor.available
            ? "bg-primary text-white hover:bg-primary/90"
            : "cursor-not-allowed bg-slate-100 text-slate-400"
        }`}
      >
        <IconPhone size={17} />
        {donor.available ? "Contact Donor" : "Unavailable"}
      </button>
    </article>
  );
}