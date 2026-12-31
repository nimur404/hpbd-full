"use client";

import { IconPhoneCall, IconVideo } from "@tabler/icons-react";

export default function CallLaunchButtons({ conversationId, otherName, disabled = false }) {
  function start(mediaType) {
    window.dispatchEvent(new CustomEvent("call:start", { detail: { conversationId, mediaType, otherName } }));
  }

  return <>
    <button type="button" onClick={() => start("audio")} disabled={disabled} aria-label="Start audio call" title="Start audio call" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"><IconPhoneCall size={19} /></button>
    <button type="button" onClick={() => start("video")} disabled={disabled} aria-label="Start video call" title="Start video call" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><IconVideo size={19} /></button>
  </>;
}
