"use client";

import { IconMapPin } from "@tabler/icons-react";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";

export default function LocationSelector({ division, district, upazila, onDivisionChange, onDistrictChange, onUpazilaChange }) {
  return <section className="mt-8">
    <div className="mb-4 flex items-center gap-2"><IconMapPin size={19} className="text-primary" /><h2 className="font-medium text-slate-800">Choose your location</h2></div>
    <BangladeshLocationPicker required={false} value={{ division, district, upazila }} onChange={(value) => {
      onDivisionChange(value.division);
      onDistrictChange(value.district);
      onUpazilaChange(value.upazila);
    }} />
  </section>;
}
