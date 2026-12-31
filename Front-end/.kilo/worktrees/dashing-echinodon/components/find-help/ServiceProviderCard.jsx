import Link from "next/link";
import {
  IconMapPin,
  IconPhone,
  IconCheck,
  IconBuildingCommunity,
  IconHeartHandshake,
  IconDroplet,
} from "@tabler/icons-react";

export default function ServiceProviderCard({
  provider,
}) {
  const isOrganization =
    provider.type === "organization";

  return (
    <article className="border border-slate-200 bg-white p-5 transition hover:border-primary/40 hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center bg-primary/10 text-primary">
            {isOrganization ? (
              <IconBuildingCommunity size={22} />
            ) : provider.type === "blood" ? (
              <IconDroplet size={22} />
            ) : (
              <IconHeartHandshake size={22} />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-slate-900">
                {provider.name}
              </h3>

              {provider.verified && (
                <IconCheck
                  size={16}
                  className="text-primary"
                />
              )}
            </div>

            <p className="mt-1 capitalize text-slate-400">
              {provider.type}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-slate-500">
        <IconMapPin size={17} />
        {provider.location}
      </div>

      <div className="mt-5">
        {isOrganization ? (
          <Link
            href={`/organizations/${provider.organizationId}`}
            className="flex h-11 w-full items-center justify-center border border-primary font-medium text-primary transition hover:bg-primary/5"
          >
            View Organization
          </Link>
        ) : (
          <a
            href={`tel:${provider.phone}`}
            className="flex h-11 w-full items-center justify-center gap-2 bg-primary font-medium text-white transition hover:bg-primary/90"
          >
            <IconPhone size={17} />
            Contact
          </a>
        )}
      </div>
    </article>
  );
}