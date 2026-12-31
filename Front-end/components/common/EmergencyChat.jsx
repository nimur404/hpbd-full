"use client";

import { useState } from "react";
import {
  IconMessageCircle,
  IconX,
  IconSend,
  IconAlertTriangle,
  IconUser,
  IconMessage2Ai,
} from "@tabler/icons-react";

const initialMessages = [
  {
    id: 1,
    type: "bot",
    message:
      "Hello! I'm HelpConnect. How can I help you today?",
  },
  {
    id: 2,
    type: "bot",
    message:
      "You can tell me what kind of help you need, such as police, hospital, ambulance, blood, medicine, or emergency assistance.",
  },
];

const quickActions = [
  "I need emergency help",
  "Find a hospital",
  "Find an ambulance",
  "Find blood",
];

export default function EmergencyChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(initialMessages);

  const sendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      type: "user",
      message: trimmedMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");

    // Temporary frontend response
    setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        type: "bot",
        message:
          "I understand. Please share your location or tell me more about the help you need so I can guide you to the right service.",
      };

      setMessages((prev) => [...prev, botMessage]);
    }, 700);
  };

  const handleQuickAction = (action) => {
    setMessage(action);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[900]">
      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 flex h-[520px] w-[350px] flex-col overflow-hidden border border-slate-200 bg-white shadow-2xl sm:w-[380px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                <IconMessage2Ai
                  size={22}
                  stroke={1.5}
                />

                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">
                  Emergency AI
                </h3>

                <p className="text-sm text-slate-400">
                  HelpConnect Assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-8 w-8 items-center justify-center text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
              aria-label="Close chat"
            >
              <IconX size={19} stroke={1.7} />
            </button>
          </div>

          {/* Emergency Notice */}
          <div className="flex items-start gap-3 border-b border-primary/10 bg-primary/5 px-5 py-3">
            <IconAlertTriangle
              size={18}
              stroke={1.6}
              className="mt-0.5 shrink-0 text-primary"
            />

            <p className="text-sm leading-5 text-slate-600">
              For immediate danger, call{" "}
              <a
                href="tel:999"
                className="font-semibold text-primary underline underline-offset-2"
              >
                999
              </a>
              .
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-5">
            {messages.map((item) => (
              <ChatMessage
                key={item.id}
                type={item.type}
                message={item.message}
              />
            ))}

            {/* Quick Actions */}
            {messages.length <= 2 && (
              <div className="space-y-2 pt-2">
                <p className="text-sm text-slate-400">
                  Quick options
                </p>

                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => handleQuickAction(action)}
                      className="border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:border-primary hover:text-primary"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-100 bg-white p-4">
            <div className="flex items-center gap-2 border border-slate-200 bg-white p-1.5 focus-within:border-primary">
              <input
                type="text"
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                onKeyDown={handleKeyDown}
                placeholder="Describe your emergency..."
                className="min-w-0 flex-1 bg-transparent px-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              <button
                type="button"
                onClick={sendMessage}
                disabled={!message.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center bg-primary text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <IconSend size={17} stroke={1.8} />
              </button>
            </div>

            <p className="mt-2 text-center text-xs text-slate-400">
              HelpConnect provides guidance and community support.
            </p>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex h-10 items-center cursor-pointer gap-2 bg-primary px-3 text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90 ${
          isOpen ? "rounded-full px-4" : "rounded-full"
        }`}
        aria-label={
          isOpen ? "Close emergency chat" : "Open emergency chat"
        }
      >
        {isOpen ? (
          <IconX size={22} stroke={1.8} />
        ) : (
          <>
            <IconMessageCircle
              size={22}
              stroke={1.8}
            />

            <span className="text-sm font-medium">
               AI Help
            </span>
          </>
        )}
      </button>
    </div>
  );
}

function ChatMessage({ type, message }) {
  const isUser = type === "user";

  return (
    <div
      className={`flex items-end gap-2 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-primary/10 text-primary">
          <IconMessageCircle
            size={15}
            stroke={1.6}
          />
        </div>
      )}

      <div
        className={`max-w-[80%] px-3.5 py-2.5 text-sm leading-5 ${
          isUser
            ? "bg-primary text-white"
            : "border border-slate-100 bg-white text-slate-600"
        }`}
      >
        {message}
      </div>

      {isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-slate-100 text-slate-500">
          <IconUser size={15} stroke={1.6} />
        </div>
      )}
    </div>
  );
}