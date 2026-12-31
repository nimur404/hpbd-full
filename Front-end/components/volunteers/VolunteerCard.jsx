import {
  IconMapPin,
  IconPhone,
  IconShieldCheck,
} from "@tabler/icons-react";

export default function VolunteerCard({
  volunteer,
  onContact,
}) {
  return (
    <article className="border border-slate-200 bg-white p-6 transition hover:border-primary/40 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 font-medium text-primary">
          {volunteer.avatar}
        </div>

        {volunteer.verified && (
          <div className="flex items-center gap-1 text-primary">
            <IconShieldCheck size={18} stroke={1.8} />
            <span>Verified</span>
          </div>
        )}
      </div>

      <h3 className="mt-5 text-xl font-medium text-slate-900">
        {volunteer.name}
      </h3>

      <div className="mt-2 flex items-center gap-2 text-slate-500">
        <IconMapPin size={17} stroke={1.7} />
        <span>
          {volunteer.location} · {volunteer.distance}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            volunteer.available
              ? "bg-primary"
              : "bg-slate-300"
          }`}
        />

        <span
          className={
            volunteer.available
              ? "text-primary"
              : "text-slate-500"
          }
        >
          {volunteer.availability}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {volunteer.skills.map((skill) => (
          <span
            key={skill}
            className="border border-slate-200 px-3 py-1.5 text-slate-600"
          >
            {skill}
          </span>
        ))}
      </div>
      {volunteer.bloodGroups?.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm text-slate-500">Blood groups:</span>{volunteer.bloodGroups.map((group) => <span key={group} className="bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">{group}</span>)}</div>}

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex justify-between text-slate-500">
          <span>Experience</span>

          <span className="font-medium text-slate-700">
            {volunteer.experience}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onContact(volunteer)}
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 border border-primary text-primary transition hover:bg-primary hover:text-white"
      >
        <IconPhone size={17} stroke={1.8} />
        Contact Volunteer
      </button>
    </article>
  );
}
