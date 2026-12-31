export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export function normalizeBloodGroups(values?: string[]) {
  return [...new Set((values ?? []).map((value) => value.trim().toUpperCase()).filter((value): value is (typeof BLOOD_GROUPS)[number] => BLOOD_GROUPS.includes(value as (typeof BLOOD_GROUPS)[number])))];
}

export function hasBloodCategory(values: string[]) {
  return values.some((value) => /blood/i.test(value));
}
