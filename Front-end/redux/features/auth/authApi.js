import { baseApi } from "../../baseApi/baseApi";

const BDAPIS_BASE_URL = "https://bdapis.com/api/v1.2";

async function requestBangladeshLocation(path, signal) {
  try {
    const response = await fetch(`${BDAPIS_BASE_URL}${path}`, { signal });
    const body = await response.json();
    if (!response.ok) return { error: { status: response.status, data: body } };
    if (body?.status?.code !== 200 || !Array.isArray(body.data)) {
      return { error: { status: "CUSTOM_ERROR", error: "BDAPIS returned an invalid location response" } };
    }
    return { data: body };
  } catch (error) {
    return { error: { status: "FETCH_ERROR", error: error?.message ?? "Could not reach BDAPIS" } };
  }
}

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBangladeshDivisions: builder.query({ queryFn: (_arg, { signal }) => requestBangladeshLocation("/divisions", signal), providesTags: ["Location"] }),
    getBangladeshDivision: builder.query({ queryFn: (division, { signal }) => requestBangladeshLocation(`/division/${encodeURIComponent(division)}`, signal), providesTags: (_result, _error, division) => [{ type: "Location", id: division }] }),
    login: builder.mutation({
      query: (data) => ({ url: "/auth/login", method: "POST", body: data }),
    }),
    register: builder.mutation({
      query: (data) => ({ url: "/auth/register", method: "POST", body: data }),
    }),
    logout: builder.mutation({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
    getCurrentUser: builder.query({
      query: () => "/auth/me",
      providesTags: ["User"],
    }),
    changePassword: builder.mutation({
      query: (data) => ({ url: "/auth/change-password", method: "POST", body: data }),
    }),
    getDashboard: builder.query({
      query: () => "/dashboard",
      providesTags: ["Dashboard"],
    }),
    searchSite: builder.query({ query: ({ q }) => ({ url: "/search", params: { q } }), providesTags: ["SiteSearch"] }),
    getConversations: builder.query({ query: () => "/messages/conversations", providesTags: ["Messages"] }),
    getConversation: builder.query({ query: (id) => `/messages/conversations/${id}`, providesTags: (_result, _error, id) => [{ type: "Messages", id }] }),
    createConversation: builder.mutation({ query: (body) => ({ url: "/messages/conversations", method: "POST", body }), invalidatesTags: ["Messages"] }),
    getNotificationPublicKey: builder.query({ query: () => "/notifications/public-key" }),
    savePushSubscription: builder.mutation({ query: (body) => ({ url: "/notifications/subscriptions", method: "POST", body }), invalidatesTags: ["PushSubscriptions"] }),
    removePushSubscription: builder.mutation({ query: (body) => ({ url: "/notifications/subscriptions", method: "DELETE", body }), invalidatesTags: ["PushSubscriptions"] }),
    getAdminOverview: builder.query({ query: () => "/admin/overview", providesTags: ["AdminOverview"] }),
    getAdminUsers: builder.query({ query: (params = {}) => ({ url: "/admin/users", params }), providesTags: ["AdminUsers"] }),
    getMyProfile: builder.query({
      query: () => "/users/me",
      providesTags: ["User"],
    }),
    updateMyProfile: builder.mutation({
      query: (data) => ({ url: "/users/me", method: "PATCH", body: data }),
      invalidatesTags: ["User", "Dashboard"],
    }),
    getMyVolunteerProfile: builder.query({
      query: () => "/volunteers/me",
      providesTags: ["Volunteer"],
    }),
    saveVolunteerProfile: builder.mutation({
      query: (data) => ({ url: "/volunteers/me/profile", method: "PUT", body: data }),
      invalidatesTags: ["Volunteer", "Dashboard"],
    }),
    getVolunteers: builder.query({
      query: (params = {}) => ({ url: "/volunteers", params }),
      providesTags: ["Volunteer"],
    }),
    getMyOrganizationProfile: builder.query({ query: () => "/organizations/me", providesTags: ["Organization"] }),
    saveOrganizationProfile: builder.mutation({
      query: (data) => ({ url: "/organizations/me/profile", method: "PUT", body: data }),
      invalidatesTags: ["Organization", "Dashboard"],
    }),
    getOrganizations: builder.query({ query: (params = {}) => ({ url: "/organizations", params }), providesTags: ["Organization"] }),
    getMyPaidServiceProfile: builder.query({ query: () => "/paid-services/me", providesTags: ["PaidService"] }),
    savePaidServiceProfile: builder.mutation({ query: (body) => ({ url: "/paid-services/me/profile", method: "PUT", body }), invalidatesTags: ["PaidService", "Dashboard"] }),
    getPaidServices: builder.query({ query: (params = {}) => ({ url: "/paid-services", params }), providesTags: ["PaidService"] }),
    getServiceCategories: builder.query({ query: () => "/service-categories", providesTags: ["ServiceCategory"] }),
    getAdminServiceCategories: builder.query({ query: () => "/service-categories/admin", providesTags: ["ServiceCategory"] }),
    createServiceCategory: builder.mutation({ query: (body) => ({ url: "/service-categories", method: "POST", body }), invalidatesTags: ["ServiceCategory", "AdminOverview"] }),
    updateServiceCategory: builder.mutation({ query: ({ id, ...body }) => ({ url: `/service-categories/${id}`, method: "PATCH", body }), invalidatesTags: ["ServiceCategory", "AdminOverview"] }),
    archiveServiceCategory: builder.mutation({ query: (id) => ({ url: `/service-categories/${id}`, method: "DELETE" }), invalidatesTags: ["ServiceCategory", "AdminOverview"] }),
    getServiceStations: builder.query({ query: (params = {}) => ({ url: "/service-stations", params }), providesTags: ["ServiceStation"] }),
    createServiceStation: builder.mutation({ query: (body) => ({ url: "/service-stations/admin", method: "POST", body }), invalidatesTags: ["ServiceStation"] }),
    createServiceStationsBulk: builder.mutation({ query: (entries) => ({ url: "/service-stations/admin/bulk", method: "POST", body: { entries } }), invalidatesTags: ["ServiceStation"] }),
    deleteServiceStation: builder.mutation({ query: (id) => ({ url: `/service-stations/admin/${id}`, method: "DELETE" }), invalidatesTags: ["ServiceStation"] }),
    getOrganizationById: builder.query({ query: (id) => `/organizations/${id}`, providesTags: (_result, _error, id) => [{ type: "Organization", id }] }),
    getOrganizationPosts: builder.query({ query: (id) => `/organizations/${id}/posts`, providesTags: (_result, _error, id) => [{ type: "Organization", id: `${id}-posts` }] }),
    getOrganizationPostsByCategory: builder.query({ query: (params = {}) => ({ url: "/organizations/posts", params }), providesTags: ["Organization"] }),
    getOrganizationFollowStatus: builder.query({ query: (id) => `/organizations/${id}/following`, providesTags: (_result, _error, id) => [{ type: "Organization", id: `${id}-follow` }] }),
    followOrganization: builder.mutation({ query: (id) => ({ url: `/organizations/${id}/follow`, method: "POST" }), invalidatesTags: (_result, _error, id) => ["Organization", "Dashboard", { type: "Organization", id: `${id}-follow` }] }),
    unfollowOrganization: builder.mutation({ query: (id) => ({ url: `/organizations/${id}/follow`, method: "DELETE" }), invalidatesTags: (_result, _error, id) => ["Organization", "Dashboard", { type: "Organization", id: `${id}-follow` }] }),
    createOrganizationPost: builder.mutation({ query: ({ id, ...body }) => ({ url: `/organizations/${id}/posts`, method: "POST", body }), invalidatesTags: (_result, _error, { id }) => ["AdminOverview", { type: "Organization", id: `${id}-posts` }, { type: "Organization", id }] }),
    getOrganizationCommunity: builder.query({ query: (id) => `/organizations/${id}/community`, providesTags: (_result, _error, id) => [{ type: "OrganizationCommunity", id }] }),
    getMyOrganizationCommunities: builder.query({ query: () => "/organizations/community/mine", providesTags: ["OrganizationCommunity"] }),
    getOrganizationCommunityMembership: builder.query({ query: (id) => `/organizations/${id}/community/me`, providesTags: (_result, _error, id) => [{ type: "OrganizationCommunity", id: `${id}-membership` }] }),
    getOrganizationCommunityMembers: builder.query({ query: (id) => `/organizations/${id}/community/members`, providesTags: (_result, _error, id) => [{ type: "OrganizationCommunity", id: `${id}-members` }] }),
    joinOrganizationCommunity: builder.mutation({ query: (id) => ({ url: `/organizations/${id}/community/join`, method: "POST" }), invalidatesTags: (_result, _error, id) => [{ type: "OrganizationCommunity", id }, { type: "OrganizationCommunity", id: `${id}-membership` }, { type: "OrganizationCommunity", id: `${id}-members` }] }),
    leaveOrganizationCommunity: builder.mutation({ query: (id) => ({ url: `/organizations/${id}/community/leave`, method: "DELETE" }), invalidatesTags: (_result, _error, id) => [{ type: "OrganizationCommunity", id }, { type: "OrganizationCommunity", id: `${id}-membership` }, { type: "OrganizationCommunity", id: `${id}-members` }] }),
    createOrganizationHelpTicket: builder.mutation({ query: ({ id, ...body }) => ({ url: `/organizations/${id}/community/tickets`, method: "POST", body }), invalidatesTags: (_result, _error, { id }) => [{ type: "OrganizationCommunity", id }] }),
    updateOrganizationHelpTicketStatus: builder.mutation({ query: ({ organizationId, ticketId, status }) => ({ url: `/organizations/${organizationId}/community/tickets/${ticketId}/status`, method: "PATCH", body: { status } }), invalidatesTags: (_result, _error, { organizationId }) => [{ type: "OrganizationCommunity", id: organizationId }] }),
    helpOrganizationTicket: builder.mutation({ query: ({ organizationId, ticketId }) => ({ url: `/organizations/${organizationId}/community/tickets/${ticketId}/help`, method: "POST" }), invalidatesTags: (_result, _error, { organizationId }) => [{ type: "OrganizationCommunity", id: organizationId }] }),
    stopHelpingOrganizationTicket: builder.mutation({ query: ({ organizationId, ticketId }) => ({ url: `/organizations/${organizationId}/community/tickets/${ticketId}/help`, method: "DELETE" }), invalidatesTags: (_result, _error, { organizationId }) => [{ type: "OrganizationCommunity", id: organizationId }] }),
  }),
});

export const {
  useLoginMutation,
  useGetBangladeshDivisionsQuery,
  useGetBangladeshDivisionQuery,
  useRegisterMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
  useChangePasswordMutation,
  useGetDashboardQuery,
  useSearchSiteQuery,
  useGetConversationsQuery,
  useGetConversationQuery,
  useCreateConversationMutation,
  useGetNotificationPublicKeyQuery,
  useSavePushSubscriptionMutation,
  useRemovePushSubscriptionMutation,
  useGetAdminOverviewQuery,
  useGetAdminUsersQuery,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useGetMyVolunteerProfileQuery,
  useSaveVolunteerProfileMutation,
  useGetVolunteersQuery,
  useGetMyOrganizationProfileQuery,
  useSaveOrganizationProfileMutation,
  useGetOrganizationsQuery,
  useGetOrganizationByIdQuery,
  useGetOrganizationPostsQuery,
  useGetOrganizationPostsByCategoryQuery,
  useGetOrganizationFollowStatusQuery,
  useFollowOrganizationMutation,
  useUnfollowOrganizationMutation,
  useCreateOrganizationPostMutation,
  useGetOrganizationCommunityQuery,
  useGetMyOrganizationCommunitiesQuery,
  useGetOrganizationCommunityMembershipQuery,
  useGetOrganizationCommunityMembersQuery,
  useJoinOrganizationCommunityMutation,
  useLeaveOrganizationCommunityMutation,
  useCreateOrganizationHelpTicketMutation,
  useUpdateOrganizationHelpTicketStatusMutation,
  useHelpOrganizationTicketMutation,
  useStopHelpingOrganizationTicketMutation,
  useGetMyPaidServiceProfileQuery,
  useSavePaidServiceProfileMutation,
  useGetPaidServicesQuery,
  useGetServiceCategoriesQuery,
  useGetAdminServiceCategoriesQuery,
  useCreateServiceCategoryMutation,
  useUpdateServiceCategoryMutation,
  useArchiveServiceCategoryMutation,
  useGetServiceStationsQuery,
  useCreateServiceStationMutation,
  useCreateServiceStationsBulkMutation,
  useDeleteServiceStationMutation,
} = authApi;

