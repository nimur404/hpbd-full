import {
  IconMapPin,
  IconChevronDown,
} from "@tabler/icons-react";

export default function LocationSelector({
  division,
  district,
  upazila,
  divisions,
  districts,
  upazilas,
  onDivisionChange,
  onDistrictChange,
  onUpazilaChange,
}) {
  return (
    <section className="mt-10">
      <div className="flex items-center gap-2">
        <IconMapPin
          size={19}
          className="text-primary"
        />

        <h2 className="font-medium text-slate-800">
          Choose your location
        </h2>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <LocationSelect
          label="Division"
          value={division}
          options={divisions}
          placeholder="Select division"
          onChange={onDivisionChange}
        />

        <LocationSelect
          label="District"
          value={district}
          options={districts}
          placeholder="Select district"
          disabled={!division}
          onChange={onDistrictChange}
        />

        <LocationSelect
          label="Upazila"
          value={upazila}
          options={upazilas}
          placeholder="Select upazila"
          disabled={!district}
          onChange={onUpazilaChange}
        />
      </div>
    </section>
  );
}

function LocationSelect({
  label,
  value,
  options,
  placeholder,
  disabled,
  onChange,
}) {
  return (
    <div>
      <label className="text-slate-500">
        {label}
      </label>

      <div className="relative mt-2">
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full appearance-none border border-slate-200 bg-white px-4 pr-10 text-slate-700 outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        >
          <option value="">
            {placeholder}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <IconChevronDown
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}