export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function isBloodCategory(category) {
  return category?.icon === "blood" || /blood/i.test(`${category?.name ?? ""} ${category?.slug ?? ""}`);
}

export function bloodGroupFromSearch(value) {
  const match = value?.match(/(?:^|\W)(AB|A|B|O)[+-](?=$|\W)/i);
  return match?.[0].trim().toUpperCase();
}
