import OrganizationDetailsPage from "@/components/page-sections/organizations/OrganizationDetailsPage";

export default async function OrganizationDetailsRoute({ params }) {
  const { id } = await params;
  return <OrganizationDetailsPage id={id} />;
}
