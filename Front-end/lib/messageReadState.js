const STORAGE_KEY = "helpconnect-message-read-state";
const CHANGE_EVENT = "helpconnect:message-read-state-change";

function readState() {
  if (typeof window === "undefined") return {};
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function isConversationUnread(conversation, userId) {
  const latest = conversation?.messages?.at(-1);
  if (!latest || !userId || latest.senderId === userId) return false;
  const seenAt = readState()[conversation.id];
  return !seenAt || new Date(latest.createdAt).getTime() > new Date(seenAt).getTime();
}

export function markConversationRead(conversationId, messages) {
  if (typeof window === "undefined" || !conversationId || !messages?.length) return;
  const latestAt = messages.reduce((latest, message) => {
    const timestamp = new Date(message.createdAt).getTime();
    return Number.isFinite(timestamp) ? Math.max(latest, timestamp) : latest;
  }, 0);
  if (!latestAt) return;

  const state = readState();
  const previousAt = new Date(state[conversationId] || 0).getTime();
  if (latestAt <= previousAt) return;
  state[conversationId] = new Date(latestAt).toISOString();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeMessageReadState(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
