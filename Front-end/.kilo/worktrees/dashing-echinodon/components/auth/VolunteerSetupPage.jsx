"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconMapPin,
  IconPhone,
  IconUser,
  IconHeartHandshake,
  IconStethoscope,
  IconDroplet,
  IconCar,
  IconFirstAidKit,
  IconTools,
  IconUsers,
  IconCamera,
} from "@tabler/icons-react";

const helpCategories = [
  {
    id: "medical",
    label: "Medical Assistance",
    icon: IconStethoscope,
  },
  {
    id: "blood",
    label: "Blood Donation",
    icon: IconDroplet,
  },
  {
    id: "transport",
    label: "Emergency Transport",
    icon: IconCar,
  },
  {
    id: "first-aid",
    label: "First Aid",
    icon: IconFirstAidKit,
  },
  {
    id: "community",
    label: "Community Support",
    icon: IconUsers,
  },
  {
    id: "other",
    label: "Other Assistance",
    icon: IconTools,
  },
];

const availabilityOptions = [
  "Anytime",
  "Morning",
  "Afternoon",
  "Evening",
  "Weekends",
];

export default function VolunteerSetupPage() {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    location: "",
    bio: "",
    categories: [],
    availability: "",
    radius: "5",
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleCategory = (category) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category],
    }));
  };

  const nextStep = () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }

    console.log("Volunteer profile:", formData);

    // TODO:
    // Send formData to your backend API
    // router.push("/dashboard");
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
            <IconHeartHandshake size={28} stroke={1.5} />
          </div>

          <p className="mt-6 font-medium uppercase tracking-[0.18em] text-primary">
            Volunteer Setup
          </p>

          <h1 className="mt-3 text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl">
            Complete your volunteer profile
          </h1>

          <p className="mt-4 leading-7 text-slate-500">
            Tell us a little about yourself so we can connect you with people
            who need your help.
          </p>
        </div>

        {/* Progress */}
        <div className="mx-auto mt-10 max-w-xl">
          <div className="flex items-center justify-between">
            <StepIndicator
              number="01"
              label="Basic Information"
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
              label="Volunteer Preferences"
              active={step === 2}
              completed={false}
            />
          </div>
        </div>

        {/* Form */}
        <div className="mx-auto mt-10 max-w-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {step === 1 ? (
            <BasicInformation
              formData={formData}
              updateField={updateField}
            />
          ) : (
            <VolunteerPreferences
              formData={formData}
              updateField={updateField}
              toggleCategory={toggleCategory}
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
              {step === 1 ? "Continue" : "Complete Profile"}

              {step === 1 ? (
                <IconArrowRight size={18} stroke={1.8} />
              ) : (
                <IconCheck size={18} stroke={1.8} />
              )}
            </button>
          </div>

          <p className="mt-5 text-center leading-6 text-slate-400">
            You can update your volunteer information later from your
            dashboard.
          </p>
        </div>
      </div>
    </main>
  );
}

function StepIndicator({ number, label, active, completed }) {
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

function BasicInformation({ formData, updateField }) {
  return (
    <div>
      <div>
        <h2 className="text-2xl font-normal tracking-tight text-slate-900">
          Tell us about yourself
        </h2>

        <p className="mt-2 leading-6 text-slate-500">
          These details help people identify and contact you when you respond
          to a help request.
        </p>
      </div>

      {/* Profile Photo */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          Profile photo
        </label>

        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <IconUser size={28} stroke={1.5} />
          </div>

          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 border border-slate-200 px-4 font-medium text-slate-600 transition hover:border-primary hover:text-primary"
          >
            <IconCamera size={17} stroke={1.7} />
            Upload photo
          </button>
        </div>
      </div>

      {/* Full Name */}
      <FormField
        label="Full name"
        icon={IconUser}
        required
      >
        <input
          type="text"
          value={formData.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          placeholder="Enter your full name"
          className="form-input"
        />
      </FormField>

      {/* Phone */}
      <FormField
        label="Phone number"
        icon={IconPhone}
        required
      >
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="+880 1XXXXXXXXX"
          className="form-input"
        />
      </FormField>

      {/* Location */}
      <FormField
        label="Your location"
        icon={IconMapPin}
        required
      >
        <div className="relative">
          <input
            type="text"
            value={formData.location}
            onChange={(e) => updateField("location", e.target.value)}
            placeholder="Select your area"
            className="form-input pr-24"
          />

          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-primary"
          >
            Use my location
          </button>
        </div>
      </FormField>

      {/* Bio */}
      <div className="mt-6">
        <label className="font-medium text-slate-700">
          About you
        </label>

        <textarea
          value={formData.bio}
          onChange={(e) => updateField("bio", e.target.value)}
          placeholder="Tell people a little about yourself and how you would like to help."
          rows={4}
          className="mt-2 w-full resize-none border border-slate-200 bg-white px-4 py-3 leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary"
        />
      </div>
    </div>
  );
}

function VolunteerPreferences({
  formData,
  updateField,
  toggleCategory,
}) {
  return (
    <div>
      <div>
        <h2 className="text-2xl font-normal tracking-tight text-slate-900">
          How can you help?
        </h2>

        <p className="mt-2 leading-6 text-slate-500">
          Select the types of assistance you are comfortable providing.
        </p>
      </div>

      {/* Categories */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          Assistance categories
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {helpCategories.map((category) => {
            const Icon = category.icon;
            const selected = formData.categories.includes(category.id);

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleCategory(category.id)}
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

                <span className="flex-1">{category.label}</span>

                {selected && (
                  <IconCheck size={18} stroke={2} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          When are you available?
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {availabilityOptions.map((option) => {
            const selected = formData.availability === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() => updateField("availability", option)}
                className={`border px-4 py-3 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 text-slate-600 hover:border-primary"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Radius */}
      <div className="mt-8">
        <label className="font-medium text-slate-700">
          How far can you travel?
        </label>

        <div className="mt-3 flex flex-wrap gap-3">
          {["2", "5", "10", "20"].map((radius) => {
            const selected = formData.radius === radius;

            return (
              <button
                key={radius}
                type="button"
                onClick={() => updateField("radius", radius)}
                className={`border px-5 py-3 transition ${
                  selected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 text-slate-600 hover:border-primary"
                }`}
              >
                {radius} km
              </button>
            );
          })}
        </div>
      </div>

      {/* Info */}
      <div className="mt-8 border-l-2 border-primary bg-primary/5 px-4 py-4">
        <p className="leading-6 text-slate-600">
          Your preferences help us show you relevant requests from people
          nearby. You can change them anytime from your volunteer dashboard.
        </p>
      </div>
    </div>
  );
}

function FormField({ label, icon: Icon, required, children }) {
  return (
    <div className="mt-6">
      <label className="flex items-center gap-2 font-medium text-slate-700">
        <Icon size={17} stroke={1.6} />
        {label}

        {required && <span className="text-primary">*</span>}
      </label>

      {children}
    </div>
  );
}