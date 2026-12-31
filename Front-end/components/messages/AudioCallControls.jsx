"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconMicrophone, IconMicrophoneOff, IconPhoneCall, IconPhoneOff, IconVideo, IconVideoOff, IconScreenShare, IconScreenShareOff, IconMaximize, IconMinimize } from "@tabler/icons-react";

const rtcConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const endReasons = {
  NO_ANSWER: "No answer. The call ended.",
  DECLINED: "The call was declined.",
  DISCONNECTED: "The other person disconnected.",
};

function getNetworkLevel({ bitrate = 0, loss = 0, rtt = 0, jitter = 0 }) {
  if (!bitrate && !loss && !rtt && !jitter) return 0;
  if (loss > 0.1 || rtt > 500 || jitter > 0.15 || (bitrate > 0 && bitrate < 80_000)) return 1;
  if (loss > 0.05 || rtt > 300 || jitter > 0.08 || (bitrate > 0 && bitrate < 180_000)) return 2;
  if (loss > 0.02 || rtt > 180 || jitter > 0.04 || (bitrate > 0 && bitrate < 350_000)) return 3;
  return 4;
}

function NetworkBars({ level, label }) {
  const color = level === 1 ? "bg-red-500" : level <= 3 ? "bg-amber-400" : "bg-emerald-500";
  return <span role="img" aria-label={`${label} network ${level ? `${level} of 4 bars` : "measuring"}`} title={`${label} network quality${level ? `: ${level} of 4` : ": measuring"}`} className="inline-flex h-4 items-end gap-[2px]" >
    {[1, 2, 3, 4].map((bar) => <span key={bar} className={`w-[3px] rounded-sm ${bar <= level ? color : "bg-slate-300"}`} style={{ height: `${bar * 3 + 2}px` }} />)}
  </span>;
}

export default function AudioCallControls({ socket, conversationId, otherName }) {
  const [callState, setCallState] = useState("idle");
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [callError, setCallError] = useState("");
  const [notice, setNotice] = useState("");
  const [incomingCaller, setIncomingCaller] = useState("");
  const [activeOtherName, setActiveOtherName] = useState("");
  const [ringtoneBlocked, setRingtoneBlocked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [networkQuality, setNetworkQuality] = useState({ local: 0, remote: 0 });
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const displayStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localVideoRef = useRef(null);
  const callRef = useRef(null);
  const localCandidatesRef = useRef([]);
  const remoteCandidatesRef = useRef([]);
  const signalReadyRef = useRef(false);
  const mediaRequestRef = useRef(0);
  const ringtoneRef = useRef(null);
  const previousStatsRef = useRef(new Map());

  const stopRingtone = useCallback(() => {
    const ringtone = ringtoneRef.current;
    if (!ringtone) return;
    ringtoneRef.current = null;
    window.clearInterval(ringtone.timer);
    if (ringtone.context.state !== "closed") void ringtone.context.close().catch(() => undefined);
  }, []);

  const startRingtone = useCallback(async () => {
    stopRingtone();
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) {
      setRingtoneBlocked(true);
      return;
    }
    const context = new Context();
    const ringtone = { context, timer: null };
    ringtoneRef.current = ringtone;
    try {
      await context.resume();
    } catch {
      // Browsers may require a user gesture before they allow incoming audio.
    }
    if (ringtoneRef.current !== ringtone) return;
    if (context.state !== "running") {
      setRingtoneBlocked(true);
      return;
    }
    setRingtoneBlocked(false);

    const notes = [
      { frequency: 587.33, offset: 0, duration: 0.16 },
      { frequency: 739.99, offset: 0.2, duration: 0.16 },
      { frequency: 880, offset: 0.4, duration: 0.2 },
      { frequency: 739.99, offset: 0.72, duration: 0.16 },
      { frequency: 880, offset: 0.92, duration: 0.16 },
      { frequency: 1174.66, offset: 1.12, duration: 0.28 },
    ];
    const playRing = () => {
      if (ringtoneRef.current !== ringtone || context.state !== "running") return;
      const startAt = context.currentTime + 0.03;
      for (const { frequency, offset, duration } of notes) {
        const noteStart = startAt + offset;
        const noteEnd = noteStart + duration;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.075, noteStart + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteEnd + 0.02);
      }
    };
    playRing();
    ringtone.timer = window.setInterval(playRing, 2800);
  }, [stopRingtone]);

  const releaseMedia = useCallback(() => {
    peerRef.current?.close();
    peerRef.current = null;
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    displayStreamRef.current?.getTracks().forEach((track) => track.stop());
    displayStreamRef.current = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    localCandidatesRef.current = [];
    remoteCandidatesRef.current = [];
    signalReadyRef.current = false;
    callRef.current = null;
    setMuted(false);
    setCameraOff(false);
    setSharingScreen(false);
    setExpanded(false);
    setActiveOtherName("");
  }, []);

  useEffect(() => {
    const stream = localStreamRef.current;
    if (callState !== "idle" && localVideoRef.current && stream?.getVideoTracks().length) {
      localVideoRef.current.srcObject = stream;
      void localVideoRef.current.play().catch(() => undefined);
    }
  }, [callState]);

  useEffect(() => {
    if (callState !== "connected") {
      previousStatsRef.current.clear();
      setNetworkQuality({ local: 0, remote: 0 });
      return undefined;
    }
    let active = true;
    const sample = async () => {
      const peer = peerRef.current;
      if (!peer) return;
      try {
        const stats = await peer.getStats();
        if (!active) return;
        const now = Date.now();
        let localBitrate = 0;
        let remoteBitrate = 0;
        let remoteLoss = 0;
        let localLoss = 0;
        let rtt = 0;
        let jitter = 0;
        stats.forEach((report) => {
          if (report.type === "outbound-rtp" && !report.isRemote && report.bytesSent != null) {
            const previous = previousStatsRef.current.get(report.id);
            if (previous && report.bytesSent >= previous.bytes) localBitrate = Math.max(localBitrate, ((report.bytesSent - previous.bytes) * 8 * 1000) / Math.max(now - previous.at, 1));
            previousStatsRef.current.set(report.id, { bytes: report.bytesSent, at: now });
          }
          if (report.type === "inbound-rtp" && !report.isRemote && report.bytesReceived != null) {
            const previous = previousStatsRef.current.get(report.id);
            if (previous && report.bytesReceived >= previous.bytes) remoteBitrate = Math.max(remoteBitrate, ((report.bytesReceived - previous.bytes) * 8 * 1000) / Math.max(now - previous.at, 1));
            previousStatsRef.current.set(report.id, { bytes: report.bytesReceived, at: now });
            if (report.kind === "audio" || report.kind === "video") {
              const received = report.packetsReceived ?? 0;
              const lost = report.packetsLost ?? 0;
              remoteLoss = Math.max(remoteLoss, lost > 0 ? lost / Math.max(received + lost, 1) : 0);
              jitter = Math.max(jitter, report.jitter ?? 0);
            }
          }
          if (report.type === "remote-inbound-rtp" && report.roundTripTime != null) {
            rtt = Math.max(rtt, report.roundTripTime * 1000);
            localLoss = Math.max(localLoss, report.fractionLost ?? 0);
          }
          if (report.type === "candidate-pair" && report.state === "succeeded" && report.currentRoundTripTime != null) rtt = Math.max(rtt, report.currentRoundTripTime * 1000);
        });
        setNetworkQuality({
          local: getNetworkLevel({ bitrate: localBitrate, loss: localLoss, rtt }),
          remote: getNetworkLevel({ bitrate: remoteBitrate, loss: remoteLoss, rtt, jitter }),
        });
      } catch {
        // Some browsers do not expose WebRTC stats; leave the bars in measuring state.
      }
    };
    void sample();
    const timer = window.setInterval(() => void sample(), 2500);
    return () => { active = false; window.clearInterval(timer); };
  }, [callState]);

  useEffect(() => {
    if (callState !== "incoming") {
      stopRingtone();
      setRingtoneBlocked(false);
      return undefined;
    }
    void startRingtone();
    return stopRingtone;
  }, [callState, startRingtone, stopRingtone]);

  const emitQueuedCandidates = useCallback(() => {
    if (!socket?.connected || !callRef.current) return;
    signalReadyRef.current = true;
    for (const candidate of localCandidatesRef.current.splice(0)) {
      socket.emit("call:signal", { callId: callRef.current.callId, candidate: candidate.toJSON() });
    }
  }, [socket]);

  const createPeer = useCallback((callId) => {
    const peer = new RTCPeerConnection(rtcConfiguration);
    peerRef.current = peer;
    peer.onicecandidate = ({ candidate }) => {
      if (!candidate || !callRef.current || callRef.current.callId !== callId) return;
      if (signalReadyRef.current && socket?.connected) socket.emit("call:signal", { callId, candidate: candidate.toJSON() });
      else localCandidatesRef.current.push(candidate);
    };
    peer.ontrack = ({ track, streams }) => {
      if (callRef.current?.mediaType === "video" && remoteVideoRef.current) {
        const stream = streams[0] || new MediaStream([track]);
        if (remoteVideoRef.current.srcObject !== stream) remoteVideoRef.current.srcObject = stream;
        void remoteVideoRef.current.play().catch(() => setCallError("Tap the call panel to enable media playback."));
      } else if (remoteAudioRef.current && streams[0]) {
        remoteAudioRef.current.srcObject = streams[0];
        void remoteAudioRef.current.play().catch(() => setCallError("Tap the call panel to enable audio playback."));
      }
    };
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        setCallState("connected");
        setCallError("");
      } else if (peer.connectionState === "failed") {
        setCallError("Could not connect the audio call. Check your network and try again.");
      }
    };
    return peer;
  }, [socket]);

  const closeCall = useCallback((message = "") => {
    mediaRequestRef.current += 1;
    releaseMedia();
    setCallState("idle");
    setCallError("");
    setIncomingCaller("");
    setRingtoneBlocked(false);
    setNotice(message);
    if (message) window.setTimeout(() => setNotice(""), 4500);
  }, [releaseMedia]);

  useEffect(() => {
    if (!socket) return undefined;

    const onIncoming = (payload) => {
      if ((conversationId && payload?.conversationId !== conversationId) || !payload?.conversationId || !payload.callId || !payload.offer) return;
      if (callRef.current) {
        socket.emit("call:reject", { callId: payload.callId });
        return;
      }
      callRef.current = { callId: payload.callId, role: "callee", offer: payload.offer, mediaType: payload.mediaType === "video" ? "video" : "audio" };
      setIncomingCaller(payload.caller?.name || otherName || "HelpConnect member");
      setActiveOtherName(payload.caller?.name || otherName || "HelpConnect member");
      setCallError("");
      setCallState("incoming");
    };

    const onAccepted = ({ callId }) => {
      if (!callRef.current || callRef.current.callId !== callId) return;
      setCallState("connecting");
      emitQueuedCandidates();
      if (callRef.current.role === "callee" && peerRef.current?.localDescription) {
        socket.emit("call:signal", { callId, description: peerRef.current.localDescription.toJSON() });
      }
    };

    const onSignal = async ({ callId, description, candidate }) => {
      if (!callRef.current || callRef.current.callId !== callId || !peerRef.current) return;
      const peer = peerRef.current;
      try {
        if (description) {
          await peer.setRemoteDescription(new RTCSessionDescription(description));
          for (const pending of remoteCandidatesRef.current.splice(0)) await peer.addIceCandidate(new RTCIceCandidate(pending));
        }
        if (candidate) {
          const iceCandidate = new RTCIceCandidate(candidate);
          if (peer.remoteDescription) await peer.addIceCandidate(iceCandidate);
          else remoteCandidatesRef.current.push(candidate);
        }
      } catch {
        setCallError("The audio connection could not process a network signal.");
      }
    };

    const onEnded = ({ callId, reason }) => {
      if (!callRef.current || callRef.current.callId !== callId) return;
      closeCall(endReasons[reason] || "The call ended.");
    };

    const onError = ({ callId, message }) => {
      if (callId && callRef.current?.callId !== callId) return;
      closeCall();
      setCallError(message || "Could not start the audio call.");
    };
    const onStartRequested = ({ detail }) => {
      if (!detail?.conversationId) return;
      if (socket.connected) {
        void startCall(detail.mediaType, detail.conversationId, detail.otherName);
        return;
      }
      setCallError("Connecting to the call service…");
      let connectTimeout;
      const retry = () => {
        socket.off("connect", retry);
        window.clearTimeout(connectTimeout);
        void startCall(detail.mediaType, detail.conversationId, detail.otherName);
      };
      socket.once("connect", retry);
      connectTimeout = window.setTimeout(() => {
        socket.off("connect", retry);
        if (!socket.connected) setCallError("Call service is offline. Reconnect and try again.");
      }, 15_000);
    };
    const onConnectError = () => {
      if (!callRef.current) setCallError("Call service is offline. Reconnect and try again.");
    };
    const onConnect = () => {
      if (!callRef.current) setCallError("");
    };

    window.addEventListener("call:start", onStartRequested);
    socket.on("connect_error", onConnectError);
    socket.on("connect", onConnect);
    socket.on("call:incoming", onIncoming);
    socket.on("call:accepted", onAccepted);
    socket.on("call:signal", onSignal);
    socket.on("call:ended", onEnded);
    socket.on("call:error", onError);
    return () => {
      socket.off("call:incoming", onIncoming);
      socket.off("call:accepted", onAccepted);
      socket.off("call:signal", onSignal);
      socket.off("call:ended", onEnded);
      socket.off("call:error", onError);
      socket.off("connect_error", onConnectError);
      socket.off("connect", onConnect);
      window.removeEventListener("call:start", onStartRequested);
      releaseMedia();
    };
  }, [socket, conversationId, otherName, closeCall, emitQueuedCandidates, releaseMedia]);

  async function startCall(mediaType = "audio", targetConversationId = conversationId, targetName = otherName) {
    setCallError("");
    setNotice("");
    if (!targetConversationId) return setCallError("Open a conversation with the person you want to call.");
    if (!socket?.connected) return setCallError("The chat connection is offline. Reconnect before calling.");
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) return setCallError("Calls need microphone access on HTTPS or localhost.");
    const mediaRequestId = ++mediaRequestRef.current;
    callRef.current = { role: "caller", mediaType, conversationId: targetConversationId };
    setActiveOtherName(targetName || "HelpConnect member");
    setCallState("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: mediaType === "video" ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false });
      if (mediaRequestId !== mediaRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      localStreamRef.current = stream;
      const callId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
      callRef.current = { ...callRef.current, callId, role: "caller", mediaType };
      const peer = createPeer(callId);
      stream.getAudioTracks().forEach((track) => peer.addTrack(track, stream));
      stream.getVideoTracks().forEach((track) => peer.addTrack(track, stream));
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      setCallState("calling");
      socket.emit("call:invite", { conversationId: targetConversationId, callId, mediaType, offer: peer.localDescription.toJSON() });
    } catch (error) {
      if (mediaRequestId !== mediaRequestRef.current) return;
      releaseMedia();
      setCallState("idle");
      setCallError(error?.name === "NotAllowedError" ? `Allow microphone${mediaType === "video" ? " and camera" : ""} access in your browser to make a call.` : error?.name === "NotFoundError" && mediaType === "video" ? "No camera was found on this device." : "Could not access media devices or start the call.");
    }
  }

  async function acceptCall() {
    const pendingCall = callRef.current;
    if (!pendingCall || pendingCall.role !== "callee" || !socket?.connected) return;
    setCallError("");
    const mediaRequestId = ++mediaRequestRef.current;
    setCallState("requesting");
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) throw new Error("Calls need microphone access on HTTPS or localhost.");
      const mediaType = pendingCall.mediaType === "video" ? "video" : "audio";
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: mediaType === "video" ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false });
      if (mediaRequestId !== mediaRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      localStreamRef.current = stream;
      const peer = createPeer(pendingCall.callId);
      await peer.setRemoteDescription(new RTCSessionDescription(pendingCall.offer));
      stream.getAudioTracks().forEach((track) => peer.addTrack(track, stream));
      stream.getVideoTracks().forEach((track) => peer.addTrack(track, stream));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit("call:accept", { callId: pendingCall.callId });
      setCallState("connecting");
    } catch (error) {
      if (mediaRequestId !== mediaRequestRef.current) return;
      socket.emit("call:reject", { callId: pendingCall.callId });
      releaseMedia();
      setCallState("idle");
      setCallError(error?.message && error.name !== "NotAllowedError" ? error.message : error?.name === "NotAllowedError" ? `Allow microphone${pendingCall.mediaType === "video" ? " and camera" : ""} access to answer the call.` : error?.name === "NotFoundError" && pendingCall.mediaType === "video" ? "No camera was found on this device." : "Could not answer the call.");
    }
  }

  function rejectCall() {
    if (callRef.current && socket?.connected) socket.emit("call:reject", { callId: callRef.current.callId });
    closeCall();
  }

  function hangUp() {
    if (callRef.current && socket?.connected) socket.emit("call:end", { callId: callRef.current.callId });
    closeCall();
  }

  function toggleMute() {
    const nextMuted = !muted;
    localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted; });
    setMuted(nextMuted);
  }

  function toggleCamera() {
    const nextCameraOff = !cameraOff;
    localStreamRef.current?.getVideoTracks().forEach((track) => { track.enabled = !nextCameraOff; });
    setCameraOff(nextCameraOff);
  }

  async function toggleScreenShare() {
    const peer = peerRef.current;
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
    const sender = peer?.getSenders().find((item) => item.track?.kind === "video" || item === peer.getTransceivers().find((transceiver) => transceiver.receiver.track.kind === "video")?.sender);
    if (!peer || !sender || !cameraTrack) return;
    if (sharingScreen) {
      displayStreamRef.current?.getTracks().forEach((track) => track.stop());
      displayStreamRef.current = null;
      await sender.replaceTrack(cameraTrack);
      setSharingScreen(false);
      setCameraOff(false);
      return;
    }
    if (!navigator.mediaDevices?.getDisplayMedia) return setCallError("Screen sharing is not supported by this browser.");
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = display.getVideoTracks()[0];
      displayStreamRef.current = display;
      await sender.replaceTrack(screenTrack);
      setSharingScreen(true);
      setCameraOff(true);
      if (localVideoRef.current) localVideoRef.current.srcObject = display;
      screenTrack.onended = async () => {
        if (peerRef.current !== peer) return;
        await sender.replaceTrack(cameraTrack).catch(() => undefined);
        displayStreamRef.current = null;
        setSharingScreen(false);
        setCameraOff(false);
        if (localVideoRef.current && localStreamRef.current) localVideoRef.current.srcObject = localStreamRef.current;
      };
    } catch (error) {
      if (error?.name !== "NotAllowedError") setCallError("Could not start screen sharing.");
    }
  }

  const isVideoCall = callRef.current?.mediaType === "video";
  const callLabel = callState === "incoming" ? `Incoming ${isVideoCall ? "video" : "audio"} call` : callState === "requesting" ? "Waiting for device permissionâ€¦" : callState === "calling" ? `Calling${isVideoCall ? " with video" : ""}â€¦` : callState === "connected" ? `${isVideoCall ? "Video" : "Audio"} call connected` : `Connecting ${isVideoCall ? "video" : "audio"} callâ€¦`;

  return <>
    <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />
    {conversationId && <><button type="button" onClick={() => startCall("audio")} disabled={!socket?.connected || callState !== "idle"} aria-label="Start audio call" title="Start audio call" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"><IconPhoneCall size={19} /></button><button type="button" onClick={() => startCall("video")} disabled={!socket?.connected || callState !== "idle"} aria-label="Start video call" title="Start video call" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><IconVideo size={19} /></button></>}
    {callState !== "idle" && <section role="dialog" aria-label={isVideoCall ? "Video call" : "Audio call"} className={`${isVideoCall && expanded ? "fixed inset-0 z-[80] flex flex-col bg-slate-950 p-3 sm:p-6" : `fixed bottom-5 right-4 z-[80] w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:bottom-7 sm:right-7 ${isVideoCall ? "sm:w-[min(520px,calc(100vw-3.5rem))]" : ""}`}`}>
      {isVideoCall && <div className={`relative mb-4 overflow-hidden rounded-xl bg-slate-950 ${expanded ? "min-h-0 flex-1" : "aspect-video"}`}><video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-contain" /><video ref={localVideoRef} autoPlay playsInline muted className="absolute bottom-3 right-3 aspect-video w-24 rounded-lg border border-white/40 bg-slate-800 object-cover shadow-lg sm:w-32" /><span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white">{activeOtherName || otherName || "Other user"}<NetworkBars level={networkQuality.remote} label="Other user" /></span><span className="absolute bottom-[5.5rem] right-3 z-10 flex items-center gap-1 rounded bg-black/55 px-1.5 py-1 text-[9px] text-white">You <NetworkBars level={networkQuality.local} label="Your" /></span>{callState !== "connected" && <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white">{callLabel}</span>}<button type="button" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? "Exit full screen call" : "Expand call"} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-black/50 text-white hover:bg-black/70">{expanded ? <IconMinimize size={18} /> : <IconMaximize size={18} />}</button></div>}
      <div className={`flex items-start gap-3 ${expanded ? "text-white" : ""}`}><span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${callState === "incoming" ? "bg-emerald-100 text-emerald-700" : "bg-primary/10 text-primary"}`}><IconPhoneCall size={20} /></span><div className="min-w-0 flex-1"><p className={`flex items-center gap-2 text-sm font-semibold ${expanded ? "text-white" : "text-slate-900"}`}>{callState === "incoming" ? incomingCaller : activeOtherName || otherName || "HelpConnect member"}{callState === "connected" && !isVideoCall && <NetworkBars level={networkQuality.remote} label="Other user" />}</p><p className={`mt-1 flex items-center gap-2 text-xs ${expanded ? "text-slate-300" : "text-slate-500"}`}>{callLabel}{callState === "connected" && !isVideoCall && <> · You <NetworkBars level={networkQuality.local} label="Your" /></>}</p></div><span className={`mt-1.5 h-2 w-2 rounded-full ${callState === "connected" ? "bg-emerald-500" : "animate-pulse bg-amber-400"}`} /></div>
      {callState === "incoming" && ringtoneBlocked && <button type="button" onClick={() => void startRingtone()} className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100">Enable incoming call sound</button>}
      {callError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">{callError}</p>}
      <div className="mt-4 flex justify-end gap-2">
        {callState === "incoming" ? <><button type="button" onClick={rejectCall} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"><IconPhoneOff size={16} />Decline</button><button type="button" onClick={acceptCall} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"><IconPhoneCall size={16} />Answer</button></> : <>{callState === "connected" && <><button type="button" onClick={toggleMute} aria-label={muted ? "Unmute microphone" : "Mute microphone"} className={`grid h-10 w-10 place-items-center rounded-xl ${muted ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{muted ? <IconMicrophoneOff size={18} /> : <IconMicrophone size={18} />}</button>{isVideoCall && <><button type="button" onClick={toggleCamera} aria-label={cameraOff ? "Turn camera on" : "Turn camera off"} className={`grid h-10 w-10 place-items-center rounded-xl ${cameraOff ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{cameraOff ? <IconVideoOff size={18} /> : <IconVideo size={18} />}</button><button type="button" onClick={() => void toggleScreenShare()} aria-label={sharingScreen ? "Stop screen sharing" : "Share screen"} title={sharingScreen ? "Stop screen sharing" : "Share screen"} className={`inline-flex h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold ${sharingScreen ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700"}`}>{sharingScreen ? <IconScreenShareOff size={18} /> : <IconScreenShare size={18} />}{sharingScreen ? "Stop sharing" : "Share screen"}</button></>}</>}<button type="button" onClick={hangUp} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"><IconPhoneOff size={16} />End call</button></>}
      </div>
    </section>}
    {notice && callState === "idle" && <p role="status" className="fixed bottom-5 right-4 z-[80] rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-lg sm:bottom-7 sm:right-7">{notice}</p>}
    {callError && callState === "idle" && <p role="alert" className="fixed bottom-5 right-4 z-[80] max-w-sm rounded-xl border border-red-200 bg-white px-4 py-3 text-xs leading-5 text-red-700 shadow-lg sm:bottom-7 sm:right-7">{callError}</p>}
  </>;
}
