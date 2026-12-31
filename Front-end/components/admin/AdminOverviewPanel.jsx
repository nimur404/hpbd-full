"use client";

import { IconBriefcase, IconBuildingCommunity, IconCategory2, IconHeartHandshake, IconMessageCircle, IconUsers } from "@tabler/icons-react";
import { useGetAdminOverviewQuery } from "@/redux/features/auth/authApi";

const cards = [
  ["Total users", "users", IconUsers, "bg-sky-50 text-sky-600"],
  ["Volunteers", "volunteers", IconHeartHandshake, "bg-emerald-50 text-emerald-600"],
  ["Organizations", "organizations", IconBuildingCommunity, "bg-violet-50 text-violet-600"],
  ["Paid providers", "paidServiceProviders", IconBriefcase, "bg-amber-50 text-amber-600"],
  ["Help posts", "posts", IconMessageCircle, "bg-rose-50 text-rose-600"],
  ["Active categories", "activeCategories", IconCategory2, "bg-primary/10 text-primary"],
];

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

const roleColors = {
  Admin: "bg-purple-100 text-purple-700",
  Organization: "bg-blue-100 text-blue-700",
  User: "bg-emerald-100 text-emerald-700",
  Volunteer: "bg-amber-100 text-amber-700",
};

export default function AdminOverviewPanel() {
  const { data: response, isLoading, isError } = useGetAdminOverviewQuery();
  const overview = response?.data ?? response;
  const totals = overview?.totals ?? {};
  const roles = overview?.usersByRole ?? {};
  const roleRows = [["Community users", roles.USER ?? 0], ["Volunteers", roles.VOLUNTEER ?? 0], ["Organizations", roles.ORGANIZATION ?? 0], ["Paid service providers", roles.PAID_SERVICE ?? 0], ["Administrators", roles.ADMIN ?? 0]];

  return <section id="overview" className="mb-7 scroll-mt-24">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-medium text-slate-400">Workspace</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Platform overview</h2><p className="mt-1 text-sm text-slate-500">A live summary of members, providers, categories, and community activity.</p></div>{!isLoading && !isError && <p className="text-xs text-slate-400">{totals.organizationFollowers ?? 0} organization follows · {totals.archivedCategories ?? 0} archived categories</p>}</div>
    {isLoading ? <div className="grid min-h-36 place-items-center rounded-xl border border-slate-200 bg-white text-sm text-slate-500">Loading platform summary…</div> : isError ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load the platform overview.</div> : <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label, key, Icon, color]) => <article key={key} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.025)]"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${color}`}><Icon size={19} stroke={1.8} /></span><div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-0.5 text-2xl font-semibold leading-none text-slate-900">{totals[key] ?? 0}</p></div></article>)}</div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <article className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Members by role
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Account distribution
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
              {totals.users ?? 0} total
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 mt-5">
            {roleRows.map(([label, count], index) => {
              const colors = [
                "bg-sky-50 text-sky-600",
                "bg-emerald-50 text-emerald-600",
                "bg-violet-50 text-violet-600",
                "bg-amber-50 text-amber-600",
                "bg-rose-50 text-rose-600",
                "bg-teal-50 text-teal-600",
              ];

              return (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colors[index % colors.length]
                      }`}
                  >
                    <IconUsers size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs text-slate-500">{label}</p>
                    <p className="text-xl font-semibold leading-tight text-slate-900">
                      {count}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-semibold text-slate-900">Recent activity</h3><p className="mt-1 text-xs text-slate-500">Latest accounts and organization help posts</p><div className="mt-4 grid gap-5 sm:grid-cols-2"><div><p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">New members</p>{overview.recentUsers?.length ? <ul className="space-y-1">{overview.recentUsers.map((member) => <li key={member.id} className="flex min-w-0 justify-between gap-2 text-xs p-1 bg-gray-100 rounded"><span className="min-w-0 truncate font-medium text-slate-700">{member.name}<span className="ml-1 font-normal text-slate-400">· {member.role.toLowerCase().replaceAll("_", " ")}</span></span><time className="shrink-0 text-slate-400">{formatDate(member.createdAt)}</time></li>)}</ul> : <p className="text-xs text-slate-400">No members yet.</p>}</div><div><p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Help posts</p>{overview.recentPosts?.length ? <ul className="space-y-2.5">{overview.recentPosts.map((post) => <li key={post.id} className="min-w-0 text-xs bg-gray-100 p-1 rounded"><p className="truncate font-medium text-slate-700">{post.title}</p><p className="mt-0.5 truncate text-slate-400">{post.organization?.name} · {formatDate(post.createdAt)}</p></li>)}</ul> : <p className="text-xs text-slate-400">No posts yet.</p>}</div></div></article>
      </div>
    </>}
  </section>;
}
