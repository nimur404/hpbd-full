"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IconArrowLeft,
  IconCheck,
  IconShieldCheck,
} from "@tabler/icons-react";

export default function VerifyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "your email";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(60);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;

    setOtp(newOtp);
    setError("");

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedData = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedData) return;

    const newOtp = [...otp];

    pastedData.split("").forEach((digit, index) => {
      newOtp[index] = digit;
    });

    setOtp(newOtp);

    const nextIndex = Math.min(pastedData.length, 5);
    inputsRef.current[nextIndex]?.focus();
  };

  const handleVerify = async (event) => {
    event.preventDefault();

    const code = otp.join("");

    if (code.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Replace with your API
      // const response = await fetch("/api/auth/verify", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email, otp: code }),
      // });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // After successful verification
      router.push("/auth/login");
    } catch (error) {
      setError("Invalid or expired verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;

    setError("");
    setTimer(60);

    // Replace with your resend OTP API
    // await fetch("/api/auth/resend-otp", {
    //   method: "POST",
    //   body: JSON.stringify({ email }),
    // });
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="container flex min-h-screen items-center justify-center py-12">
        <div className="w-full max-w-md">
          {/* Back */}
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-10 flex items-center gap-2 text-slate-500 transition hover:text-slate-900"
          >
            <IconArrowLeft size={18} stroke={1.7} />
            Back
          </button>

          {/* Icon */}
          <div className="mb-7 flex h-14 w-14 items-center justify-center bg-primary/10 text-primary">
            <IconShieldCheck size={28} stroke={1.7} />
          </div>

          {/* Heading */}
          <div>
            <p className="mb-2 font-medium text-primary">
              Verify your account
            </p>

            <h1 className="text-3xl font-normal tracking-tight text-slate-900">
              Enter your verification code
            </h1>

            <p className="mt-4 leading-7 text-slate-500">
              We sent a 6-digit verification code to{" "}
              <span className="font-medium text-slate-800">
                {email}
              </span>
              .
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleVerify} className="mt-9">
            <div
              className="flex gap-2 sm:gap-3"
              onPaste={handlePaste}
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputsRef.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(event) =>
                    handleChange(event.target.value, index)
                  }
                  onKeyDown={(event) =>
                    handleKeyDown(event, index)
                  }
                  className="h-14 w-full border border-slate-200 bg-white text-center text-xl text-slate-900 outline-none transition focus:border-primary"
                  aria-label={`OTP digit ${index + 1}`}
                />
              ))}
            </div>

            {error && (
              <p className="mt-4 text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 flex h-12 w-full items-center justify-center gap-2 bg-primary px-5 font-medium text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Verifying..."
              ) : (
                <>
                  <IconCheck size={18} stroke={1.8} />
                  Verify Account
                </>
              )}
            </button>
          </form>

          {/* Resend */}
          <div className="mt-7 text-center">
            <p className="text-slate-500">
              Didn't receive the code?
            </p>

            <button
              type="button"
              onClick={handleResend}
              disabled={timer > 0}
              className="mt-2 font-medium text-primary disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {timer > 0
                ? `Resend code in ${timer}s`
                : "Resend verification code"}
            </button>
          </div>

          {/* Security note */}
          <div className="mt-10 border border-slate-100 bg-slate-50 p-4">
            <div className="flex gap-3">
              <IconShieldCheck
                size={20}
                stroke={1.7}
                className="mt-0.5 shrink-0 text-primary"
              />

              <p className="leading-6 text-slate-500">
                Never share your verification code with anyone.
                HelpConnect will never ask for your OTP.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}