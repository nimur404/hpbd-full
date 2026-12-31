"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBuildingCommunity,
  IconCamera,
  IconCheck,
  IconFileCertificate,
  IconHeartHandshake,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShieldCheck,
  IconStethoscope,
  IconDroplet,
  IconAmbulance,
  IconFlame,
  IconUsers,
  IconTools,
} from "@tabler/icons-react";

const organizationTypes = [
  {
    id: "hospital",
    label: "Hospital / Clinic",
    icon: IconStethoscope,
  },
  {
    id: "blood-bank",
    label: "Blood Bank",
    icon: IconDroplet,
  },
  {
    id: "ambulance",
    label: "Ambulance / Transport",
    icon: IconAmbulance,
  },
  {
    id: "rescue",
    label: "Rescue Organization",
    icon: IconFlame,
  },
  {
    id: "ngo",
    label: "NGO / Community Organization",
    icon: IconUsers,
  },
  {
    id: "other",
    label: "Other Organization",
    icon: IconTools,
  },
];

const services = [
  "Emergency Assistance",
  "Medical Support",
  "Blood Donation",
  "Ambulance",
  "Disaster Rescue",
  "Community Support",
];

export default function OrganizationSetupPage() {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    organizationName: "",
    organizationType: "",
    phone: "",
    email: "",
    location: "",
    website: "",
    description: "",
    services: [],
    registrationNumber: "",
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleService = (service) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((item) => item !== service)
        : [...prev.services, service],
    }));
  };

  const nextStep = () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }

    console.log("Organization profile:", formData);

    // TODO:
    // Send formData to your backend API
    // router.push("/organization/dashboard");
  };

  const previousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50">
      <div className="container py-12 sm:py-16">
        {/* Header */}
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
            <IconBuildingCommunity size={28} stroke={1.5} />
          </div>

          <p className="mt-6 font-medium uppercase tracking-[0.18em] text-primary">
            Organization Setup
          </p>

          <h1 className="mt-3 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">
            Set up your organization
          </h1>

          <p className="mt-4 leading-7 text-slate-500">
            Add your organization details so people can discover your services
            and get the help they need.
          </p>
        </div>

        {/* Progress */}
        <div className="mx-auto mt-10 max-w-xl">
          <div className="flex items-center justify-between">
            <StepIndicator
              number="01"
              label="Organization Details"
              active={step === 1}
              completed={step > 1}
            />

            <div
              className={`mx-4 h-px flex-1 ${
                step > 1 ? "bg-primary" : "bg-slate-200"
              }`}
            />

            <StepIndicator
              number="02"
              label="Services & Verification"
              active={step === 2}
              completed={false}
            />
          </div>
        </div>

        {/* Form */}
        <div className="mx-auto mt-10 max-w-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {step === 1 ? (
            <OrganizationDetails
              formData={formData}
              updateField={updateField}
            />
          ) : (
            <OrganizationServices
              formData={formData}
              updateField={updateField}
              toggleService={toggleService}
            />
          )}

          {/* Actions */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            {step === 1 ? (
              <Link
                href="/"
                className="text-slate-500 transition hover:text-slate-900"
              >
                Skip for now
              </Link>
            ) : (
              <button
                type="button"
                onClick={previousStep}
                className="inline-flex h-11 items-center gap-2 border border-slate-200 px-5 font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                <IconArrowLeft size={18} stroke={1.8} />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={nextStep}
              className="inline-flex h-11 items-center gap-2 bg-primary px-6 font-medium text-white transition hover:bg-primary/90"
            >
              {step === 1 ? "Continue" : "Submit for Verification"}

              {step === 1 ? (
                <IconArrowRight size={18} stroke={1.8} />
              ) : (
                <IconCheck size={18} stroke={1.8} />
              )}
            </button>
          </div>

          <p className="mt-5 text-center leading-6 text-slate-400">
            You can update your organization information later from your
            dashboard.
          </p>
        </div>
      </div>
    </main>
  );
}

/* --------------------------------
   Step Indicator
-------------------------------- */

function StepIndicator({
  number,
  label,
  active,
  completed,
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center ${
          active || completed
            ? "bg-primary text-white"
            : "border border-slate-200 bg-white text-slate-400"
        }`}
      >
        {completed ? (
          <IconCheck size={17} stroke={2} />
        ) : (
          <span>{number}</span>
        )}
      </div>

      <div className="hidden sm:block">
        <p
          className={`font-medium ${
            active ? "text-slate-900" : "text-slate-400"
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

/* --------------------------------
   Step 1
-------------------------------- */

function OrganizationDetails({
  formData,
  updateField,
}) {
  return (
    <div>
      <div>
        <h2 className="text-2xl font-normal tracking-tight text-slate-900">
          Organization details
        </h2>

        <p className="mt-2 leading-6 text-slate-500">
          Provide the basic information people will see when they find your
          organization.
        </p>
      </div>

      {/* Logo */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          Organization logo
        </label>

        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center border border-slate-200 bg-slate-50 text-slate-400">
            <IconBuildingCommunity
              size={28}
              stroke={1.5}
            />
          </div>

          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 border border-slate-200 px-4 font-medium text-slate-600 transition hover:border-primary hover:text-primary"
          >
            <IconCamera size={17} stroke={1.7} />
            Upload logo
          </button>
        </div>
      </div>

      {/* Organization Name */}
      <FormField
        label="Organization name"
        icon={IconBuildingCommunity}
        required
      >
        <input
          type="text"
          value={formData.organizationName}
          onChange={(e) =>
            updateField(
              "organizationName",
              e.target.value
            )
          }
          placeholder="Enter organization name"
          className="form-input"
        />
      </FormField>

      {/* Organization Type */}
      <div className="mt-6">
        <label className="font-medium text-slate-700">
          Organization type
          <span className="ml-1 text-primary">*</span>
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {organizationTypes.map((type) => {
            const Icon = type.icon;
            const selected =
              formData.organizationType === type.id;

            return (
              <button
                key={type.id}
                type="button"
                onClick={() =>
                  updateField(
                    "organizationType",
                    type.id
                  )
                }
                className={`flex items-center gap-3 border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 text-slate-600 hover:border-primary"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                    selected
                      ? "bg-primary/10"
                      : "bg-slate-50"
                  }`}
                >
                  <Icon size={20} stroke={1.5} />
                </div>

                <span className="flex-1">
                  {type.label}
                </span>

                {selected && (
                  <IconCheck size={18} stroke={2} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Phone */}
      <FormField
        label="Contact phone"
        icon={IconPhone}
        required
      >
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) =>
            updateField("phone", e.target.value)
          }
          placeholder="+880 1XXXXXXXXX"
          className="form-input"
        />
      </FormField>

      {/* Email */}
      <FormField
        label="Organization email"
        icon={IconMail}
        required
      >
        <input
          type="email"
          value={formData.email}
          onChange={(e) =>
            updateField("email", e.target.value)
          }
          placeholder="contact@organization.org"
          className="form-input"
        />
      </FormField>

      {/* Location */}
      <FormField
        label="Organization location"
        icon={IconMapPin}
        required
      >
        <div className="relative">
          <input
            type="text"
            value={formData.location}
            onChange={(e) =>
              updateField(
                "location",
                e.target.value
              )
            }
            placeholder="Select organization location"
            className="form-input pr-24"
          />

          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-primary"
          >
            Use map
          </button>
        </div>
      </FormField>

      {/* Website */}
      <FormField
        label="Website"
        icon={IconBuildingCommunity}
      >
        <input
          type="url"
          value={formData.website}
          onChange={(e) =>
            updateField(
              "website",
              e.target.value
            )
          }
          placeholder="https://example.org"
          className="form-input"
        />
      </FormField>

      {/* Description */}
      <div className="mt-6">
        <label className="font-medium text-slate-700">
          About your organization
        </label>

        <textarea
          value={formData.description}
          onChange={(e) =>
            updateField(
              "description",
              e.target.value
            )
          }
          placeholder="Tell people about your organization and the support you provide."
          rows={4}
          className="mt-2 w-full resize-none border border-slate-200 bg-white px-4 py-3 leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary"
        />
      </div>
    </div>
  );
}

/* --------------------------------
   Step 2
-------------------------------- */

function OrganizationServices({
  formData,
  updateField,
  toggleService,
}) {
  return (
    <div>
      <div>
        <h2 className="text-2xl font-normal tracking-tight text-slate-900">
          Services & verification
        </h2>

        <p className="mt-2 leading-6 text-slate-500">
          Tell us what your organization provides and add verification
          information.
        </p>
      </div>

      {/* Services */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          Services you provide
        </label>

        <div className="mt-3 space-y-3">
          {services.map((service) => {
            const selected =
              formData.services.includes(service);

            return (
              <button
                key={service}
                type="button"
                onClick={() =>
                  toggleService(service)
                }
                className={`flex w-full items-center gap-3 border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 text-slate-600 hover:border-primary"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center ${
                    selected
                      ? "bg-primary/10"
                      : "bg-slate-50"
                  }`}
                >
                  <IconHeartHandshake
                    size={20}
                    stroke={1.5}
                  />
                </div>

                <span className="flex-1">
                  {service}
                </span>

                {selected && (
                  <IconCheck size={18} stroke={2} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Registration */}
      <div className="mt-8">
        <label className="flex items-center gap-2 font-medium text-slate-700">
          <IconFileCertificate
            size={18}
            stroke={1.6}
          />
          Registration / License number
        </label>

        <input
          type="text"
          value={formData.registrationNumber}
          onChange={(e) =>
            updateField(
              "registrationNumber",
              e.target.value
            )
          }
          placeholder="Enter registration or license number"
          className="form-input"
        />

        <p className="mt-2 leading-6 text-slate-400">
          This information may be used to verify your organization.
        </p>
      </div>

      {/* Verification Upload */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          Verification document
        </label>

        <button
          type="button"
          className="mt-3 flex w-full flex-col items-center justify-center border border-dashed border-slate-300 px-6 py-8 text-center transition hover:border-primary hover:bg-primary/5"
        >
          <IconFileCertificate
            size={30}
            stroke={1.4}
            className="text-primary"
          />

          <span className="mt-3 font-medium text-slate-700">
            Upload verification document
          </span>

          <span className="mt-1 leading-6 text-slate-400">
            Registration certificate, license, or other official document
          </span>
        </button>
      </div>

      {/* Verification Notice */}
      <div className="mt-8 flex gap-4 border-l-2 border-primary bg-primary/5 px-4 py-4">
        <IconShieldCheck
          size={22}
          stroke={1.6}
          className="mt-0.5 shrink-0 text-primary"
        />

        <div>
          <h3 className="font-medium text-slate-900">
            Organization verification
          </h3>

          <p className="mt-1 leading-6 text-slate-500">
            Your organization profile may require admin verification before
            receiving a verified badge or appearing as a verified service
            provider.
          </p>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------
   Form Field
-------------------------------- */

function FormField({
  label,
  icon: Icon,
  required,
  children,
}) {
  return (
    <div className="mt-6">
      <label className="flex items-center gap-2 font-medium text-slate-700">
        <Icon size={17} stroke={1.6} />

        {label}

        {required && (
          <span className="text-primary">*</span>
        )}
      </label>

      {children}
    </div>
  );
}