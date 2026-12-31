export const EMPTY_BANGLADESH_LOCATION = { division: "", district: "", upazila: "" };

export function formatBangladeshLocation(location = EMPTY_BANGLADESH_LOCATION) {
  return [location.upazila, location.district, location.division].filter(Boolean).join(", ");
}
