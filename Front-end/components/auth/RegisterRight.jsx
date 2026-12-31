"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";

import {
  IconArrowRight,
  IconBuildingCommunity,
  IconBriefcase,
  IconEye,
  IconEyeOff,
  IconHeartHandshake,
  IconLock,
  IconMail,
  IconPhone,
  IconShieldCheck,
  IconUser,
} from "@tabler/icons-react";
import { useRegisterMutation } from "@/redux/features/auth/authApi";
import { loggedUser } from "@/redux/features/auth/authSlice";
import BangladeshLocationPicker from "@/components/common/BangladeshLocationPicker";
import { EMPTY_BANGLADESH_LOCATION } from "@/lib/bangladeshLocation";

export default function RegisterRight() {
  const [userType, setUserType] = useState("user");
  const dispatch = useDispatch();
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();
  const [error, setError] = useState("");
  const [location, setLocation] = useState(EMPTY_BANGLADESH_LOCATION);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Language toggle only.
  // Translation functionality can be added later.
  const [language, setLanguage] = useState("EN");

  useEffect(() => {
    const requestedRole = new URLSearchParams(window.location.search).get("role");
    if (["volunteer", "organization", "paid-service"].includes(requestedRole)) setUserType(requestedRole);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get("password") ?? "");
    if (password !== fields.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }
    if (!fields.get("terms")) {
      setError("Please accept the terms to create an account.");
      return;
    }
    try {
      const response = await register({
        name: fields.get("name"),
        email: fields.get("email"),
        phone: fields.get("phone"),
        ...location,
        password,
        role: userType === "volunteer" ? "VOLUNTEER" : userType === "organization" ? "ORGANIZATION" : userType === "paid-service" ? "PAID_SERVICE" : "USER",
      }).unwrap();
      const session = response.data ?? response;
      dispatch(loggedUser({ token: session.token, user: session.user }));
      const cookie = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: session.token }),
      });
      if (!cookie.ok) throw new Error("Could not establish your secure browser session.");
      router.replace(userType === "volunteer" ? "/auth/volunteer" : userType === "organization" ? "/auth/organization" : userType === "paid-service" ? "/auth/paid-service" : "/dashboard");
    } catch (requestError) {
      setError(requestError?.data?.error?.message ?? requestError?.message ?? "Account creation failed. Please try again.");
    }
  };

  const toggleLanguage = () => {
    setLanguage((current) => (current === "EN" ? "BN" : "EN"));
  };

  return (
    <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
      <div className="w-full max-w-2xl">
        {/* Mobile Logo */}
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <IconHeartHandshake size={23} />
          </div>

          <div>
            <h1 className="font-bold text-slate-900">
              Help<span className="text-primary">Connect</span>
            </h1>

            <p className="text-xs text-slate-500">
              Emergency & Community Support
            </p>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-primary">
              Get Started
            </span>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 text-xs font-medium shadow-sm transition hover:border-slate-300"
              aria-label="Toggle language"
            >
              <span
                className={`rounded-full px-2.5 py-1 transition ${language === "EN"
                  ? "bg-primary text-white"
                  : "text-slate-500"
                  }`}
              >
                EN
              </span>

              <span
                className={`rounded-full px-2.5 py-1 transition ${language === "BN"
                  ? "bg-primary text-white"
                  : "text-slate-500"
                  }`}
              >
                বাংলা
              </span>
            </button>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Create your account
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Join HelpConnect and make emergency assistance easier for everyone.
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full name
            </label>

            <div className="relative">
              <IconUser
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>

          {/* Email + Phone */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email
              </label>

              <div className="relative">
                <IconMail
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone number
              </label>

              <div className="relative">
                <IconPhone
                  size={19}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+880 1XXXXXXXXX"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 block text-sm font-medium text-slate-700">Your location</p>
            <BangladeshLocationPicker value={location} onChange={setLocation} />
          </div>

          {/* Account Type */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Account type
            </label>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                {
                  value: "user",
                  label: "User",
                  icon: IconUser,
                },
                {
                  value: "volunteer",
                  label: "Volunteer",
                  icon: IconHeartHandshake,
                },
                {
                  value: "organization",
                  label: "Organization",
                  icon: IconBuildingCommunity,
                },
                {
                  value: "paid-service",
                  label: "Paid Service",
                  icon: IconBriefcase,
                },
              ].map((item) => {
                const Icon = item.icon;
                const active = userType === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setUserType(item.value)}
                    className={`flex h-20 flex-col text-sm items-center justify-center gap-1.5 rounded-xl border font-medium transition ${active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
                      }`}
                  >
                    <Icon size={20} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <div className="relative">
              <IconLock
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                minLength={10}
                maxLength={72}
                required
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <IconEyeOff size={19} />
                ) : (
                  <IconEye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm password
            </label>

            <div className="relative">
              <IconLock
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                required
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? (
                  <IconEyeOff size={19} />
                ) : (
                  <IconEye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* Terms */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="terms"
              required
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />

            <span className="text-xs leading-5 text-slate-500">
              I agree to the{" "}
              <a
                href="/terms"
                className="font-medium text-slate-700 hover:text-primary"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="font-medium text-slate-700 hover:text-primary"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>

          {/* Submit */}
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{Array.isArray(error) ? error.join(", ") : error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-sm transition hover:bg-primary/80 focus:outline-none focus:ring-4 focus:ring-primary/20"
          >
            {isLoading ? "Creating account…" : "Create account"}

            <IconArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </button>
        </form>

        {/* Login */}
        <p className="mt-7 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <a
            href="/auth/login"
            className="font-semibold text-primary hover:text-primary/80"
          >
            Sign in
          </a>
        </p>

        {/* Security */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <IconShieldCheck size={16} />
          Your information is securely protected
        </div>
      </div>
    </section>
  );
}
