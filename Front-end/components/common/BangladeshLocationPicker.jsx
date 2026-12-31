"use client";

import { useGetBangladeshDivisionQuery, useGetBangladeshDivisionsQuery } from "@/redux/features/auth/authApi";

export default function BangladeshLocationPicker({ value, onChange, required = true, className = "" }) {
  const { data: divisionsResponse, isLoading: divisionsLoading, isError: divisionsError } = useGetBangladeshDivisionsQuery();
  const divisions = divisionsResponse?.data ?? divisionsResponse ?? [];
  const { data: districtsResponse, isLoading: districtsLoading, isError: districtsError } = useGetBangladeshDivisionQuery(value?.division, { skip: !value?.division });
  const districts = districtsResponse?.data ?? districtsResponse ?? [];
  const currentDistrict = districts.find((item) => item.district === value?.district);
  const upazilas = currentDistrict?.upazilla ?? [];

  const update = (field, selected) => {
    if (field === "division") onChange({ division: selected, district: "", upazila: "" });
    else if (field === "district") onChange({ ...value, district: selected, upazila: "" });
    else onChange({ ...value, upazila: selected });
  };

  return <div className={`grid gap-4 sm:grid-cols-3 ${className}`}>
    <LocationSelect label="Division" value={value?.division ?? ""} required={required} disabled={divisionsLoading || divisionsError} onChange={(selected) => update("division", selected)}>
      <option value="">{divisionsLoading ? "Loading divisions…" : "Select division"}</option>
      {divisions.map((item) => <option key={item.division} value={item.division}>{item.division}{item.divisionbn ? ` (${item.divisionbn})` : ""}</option>)}
    </LocationSelect>
    <LocationSelect label="District" value={value?.district ?? ""} required={required} disabled={!value?.division || districtsLoading || districtsError} onChange={(selected) => update("district", selected)}>
      <option value="">{districtsLoading ? "Loading districts…" : "Select district"}</option>
      {districts.map((item) => <option key={item.district} value={item.district}>{item.district}</option>)}
    </LocationSelect>
    <LocationSelect label="Upazila" value={value?.upazila ?? ""} required={required} disabled={!value?.district} onChange={(selected) => update("upazila", selected)}>
      <option value="">Select upazila</option>
      {upazilas.map((name) => <option key={name} value={name}>{name}</option>)}
    </LocationSelect>
    {(divisionsError || districtsError) && <p role="alert" className="text-sm text-red-600 sm:col-span-3">Bangladesh location data could not load. Please retry in a moment.</p>}
  </div>;
}

function LocationSelect({ label, value, required, disabled, onChange, children }) {
  return <label className="block text-sm font-medium text-slate-700">{label}{required && <span className="ml-1 text-primary">*</span>}<select required={required} disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} className="form-input mt-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400">{children}</select></label>;
}
