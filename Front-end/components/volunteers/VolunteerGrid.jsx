import { IconUsers } from "@tabler/icons-react";
import VolunteerCard from "./VolunteerCard";

export default function VolunteerGrid({
  volunteers,
  onContact,
}) {
  return (
    <section>
      <div className="container py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-medium text-primary">
              Volunteer directory
            </p>

            <h2 className="mt-2 text-2xl font-normal text-slate-900">
              Available volunteers
            </h2>
          </div>

          <p className="text-slate-500">
            {volunteers.length} volunteers found
          </p>
        </div>

        {volunteers.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {volunteers.map((volunteer) => (
              <VolunteerCard
                key={volunteer.id}
                volunteer={volunteer}
                onContact={onContact}
              />
            ))}
          </div>
        ) : (
          <div className="border border-slate-200 py-20 text-center">
            <IconUsers
              size={40}
              stroke={1.4}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-5 text-xl text-slate-800">
              No volunteers found
            </h3>

            <p className="mt-2 text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}