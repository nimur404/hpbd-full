import Link from "next/link";
import {
  IconMapPin,
  IconPhone,
  IconCheck,
  IconBuildingCommunity,
  IconHeartHandshake,
  IconDroplet,
} from "@tabler/icons-react";
import MessagePersonButton from "@/components/messaging/MessagePersonButton";

export default function ServiceProviderCard({
  provider,
}) {
  const isOrganization =
    provider.type === "organization";
  const isPaidService = provider.type === "paid-service";
  const isStation = provider.type === "fire-station" || provider.type === "police-station";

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

            <p className="mt-1 text-slate-400">
              {isPaidService ? "Paid service provider" : provider.type === "fire-station" ? "Fire station" : provider.type === "police-station" ? "Police station" : provider.type}
            </p>
          </div>
        </div>
        {(isPaidService || provider.type === "volunteer") && provider.isAvailable === false && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">Currently unavailable</span>}
      </div>

      <div className="mt-5 flex items-center gap-2 text-slate-500">
        <IconMapPin size={17} />
        {provider.location}
      </div>
      {(isPaidService || provider.type === "volunteer") && <div className="mt-4"><p className="text-sm leading-6 text-slate-600">{provider.description}</p><div className="mt-3 flex flex-wrap gap-2">{provider.services?.map((service) => <span key={service} className="bg-primary/5 px-2.5 py-1 text-xs text-primary">{service}</span>)}</div>{provider.pricingDetails && <p className="mt-3 text-sm font-medium text-slate-700">{provider.pricingDetails}</p>}</div>}
      {provider.bloodGroups?.length > 0 && <div className="mt-3 flex flex-wrap gap-2" aria-label="Blood groups"><span className="self-center text-xs text-slate-500">Blood groups:</span>{provider.bloodGroups.map((group) => <span key={group} className="bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">{group}</span>)}</div>}

      <div className="mt-5">
        {isOrganization ? (
          <Link
            href={`/organizations/${provider.organizationId}`}
            className="flex h-11 w-full items-center justify-center border border-primary font-medium text-primary transition hover:bg-primary/5"
          >
            View Organization
          </Link>
        ) : isStation ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <a href={`tel:${provider.phone}`} className="flex h-11 items-center justify-center gap-2 bg-primary font-medium text-white transition hover:bg-primary/90"><IconPhone size={17} />Call station</a>
            {provider.alternatePhone ? <a href={`tel:${provider.alternatePhone}`} className="flex h-11 gap-2 items-center justify-center border border-primary font-medium text-primary transition hover:bg-primary/5"><IconPhone size={17} />Alternate number</a> : <span className="flex h-11 items-center justify-center border border-slate-200 text-sm text-slate-500">Contact listed</span>}
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <a
              href={`tel:${provider.phone}`}
              className="flex h-11 items-center justify-center gap-2 bg-primary font-medium text-white transition hover:bg-primary/90"
            >
              <IconPhone size={17} /> Call
            </a>
            <MessagePersonButton
              person={provider}
              personType={provider.type === "blood" ? "blood" : isPaidService ? "paid-service" : "volunteer"}
              context={isPaidService ? "Paid service inquiry" : provider.type === "blood" ? "Blood donation request" : "Help request"}
              className="flex h-11 items-center justify-center gap-2 border border-primary font-medium text-primary transition hover:bg-primary/5"
            />
          </div>
        )}
      </div>
    </article>
  );
}
