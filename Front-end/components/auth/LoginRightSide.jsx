"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import {
  IconHeartHandshake,
  IconEye,
  IconEyeOff,
  IconMail,
  IconLock,
  IconShieldCheck,
  IconArrowRight,
} from "@tabler/icons-react";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import { loggedUser } from "@/redux/features/auth/authSlice";

export default function LoginRightSide() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("EN");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const response = await login({
        email: fields.get("email"),
        password: fields.get("password"),
      }).unwrap();
      const session = response.data ?? response;
      dispatch(loggedUser({ token: session.token, user: session.user }));
      const cookie = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: session.token }),
      });
      if (!cookie.ok) throw new Error("Could not establish your secure browser session.");
      router.replace("/dashboard");
    } catch (requestError) {
      setError(requestError?.data?.error?.message ?? requestError?.message ?? "Sign in failed. Please try again.");
    }
  };

  return (
    <section className="flex min-h-screen items-center justify-center bg-white px-5 py-10 sm:px-8 lg:px-12 xl:px-20">
      <div className="w-full max-w-md">
        {/* Mobile Logo */}
        <div className="mb-10 flex items-center justify-between lg:hidden">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <IconHeartHandshake
                size={23}
                stroke={2}
                className="text-white"
              />
            </div>

            <span className="text-lg font-bold text-slate-900">
              HelpConnect
            </span>
          </Link>

          <LanguageToggle
            language={language}
            setLanguage={setLanguage}
          />
        </div>

        {/* Desktop Language */}
        <div className="mb-10 hidden justify-end lg:flex">
          <LanguageToggle
            language={language}
            setLanguage={setLanguage}
          />
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
            Sign in to your HelpConnect account to continue.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>

            <div className="relative">
              <IconMail
                size={20}
                stroke={1.8}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-sm font-medium text-primary transition hover:text-primary/80"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <IconLock
                size={20}
                stroke={1.8}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="password"
                name="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              >
                {showPassword ? (
                  <IconEyeOff size={20} stroke={1.8} />
                ) : (
                  <IconEye size={20} stroke={1.8} />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-slate-300 text-primary accent-primary focus:outline-none focus:ring-primary"
              />

              <span className="text-sm text-slate-600">
                Remember me
              </span>
            </label>
          </div>

          {/* Submit */}
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90 hover:shadow-primary/30 focus:outline-none focus:ring-4 focus:ring-primary/20"
          >
            {isLoading ? "Signing in…" : "Sign in"}

            <IconArrowRight
              size={18}
              stroke={2}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </form>

        {/* Register */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              href="/auth/register"
              className="font-semibold text-primary transition hover:text-primary/80"
            >
              Create an account
            </Link>
          </p>
        </div>

        {/* Security */}
        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
          <IconShieldCheck size={16} stroke={1.8} />

          <span>Your information is securely protected.</span>
        </div>

        {/* Terms */}
        <p className="mt-4 text-center text-xs leading-5 text-slate-400">
          By signing in, you agree to our{" "}
          <Link
            href="/terms"
            className="text-slate-600 underline underline-offset-2 hover:text-primary"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-slate-600 underline underline-offset-2 hover:text-primary"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

function LanguageToggle({ language, setLanguage }) {
  return (
    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
      <button
        type="button"
        onClick={() => setLanguage("EN")}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
          language === "EN"
            ? "bg-primary text-white shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => setLanguage("BN")}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
          language === "BN"
            ? "bg-primary text-white shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
