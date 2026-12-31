"use client";

import { BLOOD_GROUPS } from "@/lib/bloodGroups";

export default function BloodGroupSelector({ value = [], onChange }) {
  const toggle = (group) => onChange(value.includes(group) ? value.filter((item) => item !== group) : [...value, group]);
  return <fieldset className="mt-6"><legend className="text-sm font-medium text-slate-700">Blood groups <span className="text-primary">*</span></legend><p className="mt-1 text-sm text-slate-500">Select one or more groups. You can update these later from your profile.</p><div className="mt-3 flex flex-wrap gap-2">{BLOOD_GROUPS.map((group) => <button key={group} type="button" aria-pressed={value.includes(group)} onClick={() => toggle(group)} className={`min-w-14 border px-4 py-2 font-medium transition ${value.includes(group) ? "border-primary bg-primary text-white" : "border-slate-200 text-slate-600 hover:border-primary"}`}>{group}</button>)}</div></fieldset>;
}
