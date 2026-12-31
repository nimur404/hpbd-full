"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import MessageThread from "@/components/messages/MessageThread";
import OrganizationCommunity from "@/components/page-sections/organizations/OrganizationCommunity";
import { useGetConversationQuery, useGetOrganizationCommunityQuery } from "@/redux/features/auth/authApi";

export default function MessageRouteResolver({ id }) {
  const router = useRouter();
  const token = useSelector((state) => state.auth?.token);
  const communityQuery = useGetOrganizationCommunityQuery(id, { skip: !token || !id });
  const conversationQuery = useGetConversationQuery(id, { skip: !token || !id });
  const community = communityQuery.data?.data ?? communityQuery.data;
  const conversation = conversationQuery.data?.data ?? conversationQuery.data;

  useEffect(() => {
    if (!token) router.replace(`/auth/login?next=${encodeURIComponent(`/messages/${id}`)}`);
  }, [token, router, id]);

  if (!token) return <main className="px-5 py-20 text-center text-slate-500">Opening sign in…</main>;
  if (community?.organizationId || Array.isArray(community?.tickets)) {
    return <OrganizationCommunity organizationId={id} organizationName={community.organizationName ?? "Organization community"} onClose={() => router.push("/messages")} />;
  }
  if (conversation) return <MessageThread conversationId={id} />;
  if (communityQuery.isLoading || conversationQuery.isLoading || communityQuery.isUninitialized || conversationQuery.isUninitialized) {
    return <main className="px-5 py-20 text-center text-slate-500">Loading messages…</main>;
  }
  return <main className="px-5 py-20 text-center"><h1 className="text-xl font-medium text-slate-800">This chat could not be found</h1><button type="button" onClick={() => router.replace("/messages")} className="mt-4 font-medium text-primary">Back to messages</button></main>;
}
