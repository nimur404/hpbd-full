"use client";

import { useEffect, useState } from "react";
import {
  IconAlertTriangle,
  IconPhoneCall,
  IconX,
} from "@tabler/icons-react";

export default function EmergencyAlert() {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];

    const lastShownDate = localStorage.getItem(
      "helpconnect_emergency_alert"
    );

    if (lastShownDate !== today) {
      setShowModal(true);
    }
  }, []);

  const closeModal = () => {
    const today = new Date().toISOString().split("T")[0];

    localStorage.setItem(
      "helpconnect_emergency_alert",
      today
    );

    setShowModal(false);
  };

  const callEmergency = () => {
    // Save today's date
    const today = new Date().toISOString().split("T")[0];

    localStorage.setItem(
      "helpconnect_emergency_alert",
      today
    );

    // Call emergency service
    window.location.href = "tel:999";
  };

  // Don't render anything when modal is closed
  if (!showModal) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-5 backdrop-blur-[2px]"
      // IMPORTANT:
      // No onClick here, so clicking outside does NOT close the modal
    >
      <div
        className="relative w-full max-w-md bg-white p-7 shadow-2xl sm:p-8"
        // Prevent any accidental click behavior
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeModal}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center text-slate-400 transition hover:text-slate-700"
          aria-label="Close emergency alert"
        >
          <IconX size={19} stroke={1.7} />
        </button>

        {/* Icon */}
        <div className="flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
          <IconAlertTriangle
            size={25}
            stroke={1.7}
          />
        </div>

        {/* Content */}
        <div className="mt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            Emergency Notice
          </p>

          <h2 className="mt-2 text-2xl font-normal tracking-tight text-slate-900">
            Are you in an emergency?
            <br />
            <span className="text-primary">Call 999</span>
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            If you or someone around you is in immediate danger
            or needs urgent assistance, please contact emergency
            services directly.
          </p>

          {/* 999 Notice */}
          <div className="mt-5 border-l-2 border-primary bg-slate-50 px-4 py-3">
            <p className="text-sm font-medium text-slate-800">
              Need immediate emergency assistance?
            </p>

            <a
              href="tel:999"
              className="mt-1 block text-xs leading-5 text-slate-500"
            >
              Call{" "}
              <strong className="text-primary">
                999
              </strong>{" "}
              for emergency services in Bangladesh.
            </a>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {/* Call 999 */}
          <button
            type="button"
            onClick={callEmergency}
            className="flex h-11 flex-1 items-center justify-center gap-2 bg-primary px-5 text-xs font-semibold text-white transition hover:bg-primary/90"
          >
            <IconPhoneCall
              size={17}
              stroke={1.8}
            />

            Call 999
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={closeModal}
            className="h-11 flex-1 border border-slate-200 px-5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            I'm Safe
          </button>
        </div>

        {/* Footer */}
        <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">
          For immediate danger, please contact official
          emergency services.
        </p>
      </div>
    </div>
  );
}