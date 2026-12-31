"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { IconBell, IconBellCheck } from "@tabler/icons-react";
import { useGetNotificationPublicKeyQuery, useRemovePushSubscriptionMutation, useSavePushSubscriptionMutation } from "@/redux/features/auth/authApi";

function decodeVapidKey(value) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

export default function EnableMessagePush() {
  const { data: response } = useGetNotificationPublicKeyQuery();
  const [saveSubscription, { isLoading }] = useSavePushSubscriptionMutation();
  const [removeSubscription, { isLoading: isRemoving }] = useRemovePushSubscriptionMutation();
  const [enabled, setEnabled] = useState(false);
  const publicKey = response?.data?.publicKey;

  useEffect(() => {
    if (!publicKey || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration("/").then((registration) => registration?.pushManager.getSubscription()).then((subscription) => setEnabled(Boolean(subscription))).catch(() => {});
  }, [publicKey]);

  if (!publicKey || !(typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window)) return null;

  async function toggleNotifications() {
    try {
      if (enabled) {
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = await registration?.pushManager.getSubscription();
        if (subscription) {
          await removeSubscription(subscription.toJSON()).unwrap();
          await subscription.unsubscribe();
        }
        setEnabled(false);
        toast.success("Message notifications are disabled.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { toast.info("Allow notifications in your browser to receive message alerts."); return; }
      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.getSubscription() ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeVapidKey(publicKey) });
      await saveSubscription(subscription.toJSON()).unwrap();
      setEnabled(true);
      toast.success("Message notifications are enabled.");
    } catch (error) { toast.error(error?.data?.error?.message ?? "Could not enable message notifications."); }
  }

  return <button type="button" onClick={toggleNotifications} disabled={isLoading || isRemoving} className="inline-flex h-10 items-center gap-2 border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-70" title={enabled ? "Disable message push notifications" : "Enable push notifications"}>{enabled ? <IconBellCheck size={16} /> : <IconBell size={16} />}{enabled ? "Notifications on · Turn off" : isLoading ? "Enabling…" : isRemoving ? "Disabling…" : "Enable notifications"}</button>;
}
