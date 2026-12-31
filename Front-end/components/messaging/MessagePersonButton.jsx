"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { IconMessageCircle } from "@tabler/icons-react";
import { useCreateConversationMutation } from "@/redux/features/auth/authApi";

export default function MessagePersonButton({ person, personType, context, className = "" }) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useSelector((state) => state.auth?.token);
  const [createConversation, { isLoading }] = useCreateConversationMutation();
  const [opening, setOpening] = useState(false);

  async function openMessage() {
    if (!token) {
      router.push(`/auth/login?next=${encodeURIComponent(pathname || "/messages")}`);
      return;
    }
    const recipientId = person?.userId ?? person?.user?.id ?? person?.id;
    if (!recipientId) { toast.error("This account cannot receive messages yet."); return; }
    setOpening(true);
    try {
      const conversation = await createConversation({ recipientId, context }).unwrap();
      const id = conversation?.data?.id ?? conversation?.id;
      if (id) router.push(`/messages/${encodeURIComponent(id)}`);
      else throw new Error("Conversation could not be opened");
    } catch (error) {
      toast.error(error?.data?.error?.message ?? error.message ?? "Could not open this conversation.");
    } finally { setOpening(false); }
  }

  const subject = personType === "donor" || personType === "blood" ? "donor" : personType === "paid-service" ? "provider" : personType === "organization" ? "organization" : personType === "user" ? "member" : "volunteer";
  return <button type="button" onClick={openMessage} disabled={opening || isLoading} className={className}><IconMessageCircle size={18} />{opening || isLoading ? "Opening…" : `Message ${subject}`}</button>;
}
