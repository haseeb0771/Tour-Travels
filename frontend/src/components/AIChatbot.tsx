"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from "react-markdown";
import type { UIMessage } from "ai";
import { MessageSquare, RotateCcw, Send, ShieldCheck, Sparkles, Square, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const USER_SUGGESTIONS = [
  "What tours are available this month?",
  "Show me tours in the north of Pakistan.",
  "Where are the pickup points?",
];

const ADMIN_SUGGESTIONS = [
  "Give me a revenue overview.",
  "What is our net profit and margin?",
  "How many seats remain across batches?",
];

const USER_GREETING =
  "Hey there! I'm your travel assistant. Ask me about our tours, batches, pricing, itineraries, pickup locations, and included amenities — how can I help you today?";

const ADMIN_GREETING =
  "Welcome back, admin! I can pull up revenue, bookings, seat allocation, expenses, profit/loss, and payment gateway details. What would you like to know?";

function getMessageText(message: UIMessage): string {
  return (message.parts ?? [])
    .filter((part) => part.type === "text" && "text" in part && typeof part.text === "string")
    .map((part) => (part as unknown as { text: string }).text)
    .join("");
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-white/60"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  );
}

function BotAvatar({ isAdmin, size = "md" }: { isAdmin: boolean; size?: "sm" | "md" }) {
  const cls =
    size === "sm"
      ? "h-7 w-7 rounded-lg text-[11px]"
      : "h-9 w-9 rounded-xl text-sm";
  return (
    <div
      className={cn(
        cls,
        "flex shrink-0 items-center justify-center border border-white/20 text-white shadow-lg",
        isAdmin
          ? "bg-gradient-to-br from-emerald-500 to-cyan-500"
          : "bg-gradient-to-br from-indigo-500 to-cyan-500"
      )}
    >
      {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
    </div>
  );
}

function ChatWindow({ role, user }: { role: "admin" | "user"; user: { name?: string } | null }) {
  const isAdmin = role === "admin";
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: isAdmin ? "/api/ai/admin-chat" : "/api/ai/user-chat",
      }),
    [isAdmin]
  );

  const { messages, sendMessage, status, error, stop, setMessages } = useChat({
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    setMessages([
      {
        id: "ai-greeting",
        role: "assistant",
        parts: [{ type: "text", text: isAdmin ? ADMIN_GREETING : USER_GREETING }],
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isBusy) return;
    setInput("");
    await sendMessage({ text });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 132)}px`;
  };

  const suggestions = isAdmin ? ADMIN_SUGGESTIONS : USER_SUGGESTIONS;
  const showSuggestions = messages.length <= 1;

  const errorText =
    status === "error"
      ? isAdmin && error?.message?.toLowerCase().includes("forbidden")
        ? "Admin access required to use this assistant."
        : error?.message?.trim() || "I couldn't generate a response. Please try again."
      : null;

  return (
    <motion.div
      role="dialog"
      aria-label={isAdmin ? "Admin AI assistant" : "Travel assistant"}
      initial={{ opacity: 0, y: 28, scale: 0.92, origin: "bottom right" }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 28, scale: 0.92, origin: "bottom right" }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="fixed bottom-24 right-6 z-50 flex h-[min(36rem,calc(100dvh-8rem))] w-[min(26rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
    >
      <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="relative">
          <BotAvatar isAdmin={isAdmin} />
          <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {isAdmin ? "Admin AI Assistant" : "Travel Assistant"}
          </p>
          <p className="truncate text-xs text-white/50">
            {isAdmin ? `Online · ${user?.name ?? "Internal"}` : "Online · Tours, batches & pricing"}
          </p>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            aria-label="Clear conversation"
            title="Clear conversation"
            className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      <div ref={scrollRef} className="scroll-container flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((message) => {
          const text = getMessageText(message);
          if (!text && message.role !== "user") return null;
          const isUser = message.role === "user";
          return (
            <div key={message.id} className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}>
              {!isUser && <BotAvatar isAdmin={isAdmin} size="sm" />}
              {isUser ? (
                <div className="max-w-[80%] rounded-2xl rounded-br-md bg-gradient-to-r from-indigo-500 to-cyan-500 px-3.5 py-2 text-sm text-white shadow-lg">
                  {text}
                </div>
              ) : (
                <div className="max-w-[80%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-sm leading-relaxed text-white/90 shadow-lg">
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                      ul: ({ children }) => <ul className="mb-1.5 list-disc pl-4 last:mb-0">{children}</ul>,
                      ol: ({ children }) => <ol className="mb-1.5 list-decimal pl-4 last:mb-0">{children}</ol>,
                      li: ({ children }) => <li className="mb-0.5 last:mb-0">{children}</li>,
                      strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                      a: ({ children, href }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-cyan-300 underline decoration-cyan-400/50 underline-offset-2 hover:text-cyan-200"
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {text}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}

        {isBusy && (
          <div className="flex items-end gap-2">
            <BotAvatar isAdmin={isAdmin} size="sm" />
            <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.06] px-3.5 py-3 shadow-lg">
              <TypingDots />
            </div>
          </div>
        )}

        {errorText && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
          >
            {errorText}
          </motion.div>
        )}
      </div>

      <div className="border-t border-white/10 bg-white/[0.03] p-3">
        {showSuggestions && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void sendMessage({ text: s })}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="relative">
          <textarea
            value={input}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={isAdmin ? "Ask about revenue, profit, bookings…" : "Ask about tours, batches, pricing…"}
            className="max-h-32 w-full resize-none overflow-hidden rounded-xl border border-white/10 bg-white/5 py-2.5 pl-3.5 pr-12 text-sm text-white placeholder:text-white/35 focus:border-indigo-400/50 focus:outline-none focus:ring-1 focus:ring-indigo-400/40"
          />
          {isBusy ? (
            <motion.button
              type="button"
              initial={false}
              animate={{ rotate: 90 }}
              onClick={() => void stop()}
              aria-label="Stop generating"
              className="absolute bottom-2 right-2 rounded-lg bg-white/10 p-1.5 text-white/70 transition-colors hover:bg-white/25 hover:text-white"
            >
              <Square className="h-4 w-4" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={input.trim() ? { scale: 1.06 } : undefined}
              whileTap={input.trim() ? { scale: 0.92 } : undefined}
              onClick={() => void handleSend()}
              disabled={!input.trim()}
              aria-label="Send message"
              className={cn(
                "absolute bottom-2 right-2 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 p-1.5 text-white transition-opacity",
                "disabled:opacity-40 enabled:shadow-[0_0_16px_rgba(99,102,241,0.5)]"
              )}
            >
              <Send className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function AIChatbot() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const role: "admin" | "user" = user?.role === "admin" ? "admin" : "user";
  const isAdmin = role === "admin";

  const markSeen = () => {
    try {
      sessionStorage.setItem("travel-ai-seen", "1");
    } catch {
      /* noop */
    }
  };

  useEffect(() => {
    try {
      if (sessionStorage.getItem("travel-ai-seen") === "1") return;
    } catch {
      return;
    }
    const showTimer = setTimeout(() => setShowPopup(true), 800);
    const hideTimer = setTimeout(() => {
      setShowPopup(false);
      markSeen();
    }, 16000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const openChat = () => {
    markSeen();
    setShowPopup(false);
    setOpen(true);
  };

  const toggle = () => {
    const next = !open;
    if (next) markSeen();
    setShowPopup(false);
    setOpen(next);
  };

  const ringBackground = isAdmin
    ? "conic-gradient(from 0deg, rgba(16,185,129,0.85), rgba(6,182,212,0.85), rgba(5,150,105,0.85), rgba(16,185,129,0.85))"
    : "conic-gradient(from 0deg, rgba(99,102,241,0.85), rgba(6,182,212,0.85), rgba(168,85,247,0.85), rgba(99,102,241,0.85))";

  return (
    <>
      <AnimatePresence>{open && <ChatWindow key={role} role={role} user={user} />}</AnimatePresence>

      <AnimatePresence>
        {showPopup && !open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="fixed bottom-24 right-6 z-50 w-[min(21rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 text-white shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-3">
              <div className="relative">
                <BotAvatar isAdmin={isAdmin} />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
                  New message
                </p>
                <p className="truncate text-sm font-semibold">
                  {isAdmin ? "Admin AI Assistant" : "Travel Assistant"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPopup(false);
                  markSeen();
                }}
                aria-label="Dismiss message"
                className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-4 py-3 text-sm leading-relaxed text-white/80">
              {isAdmin
                ? "I'm ready to help you analyze revenue, bookings and expenses. Open the chat and ask me anything."
                : "I can answer anything about our tours, batches, pricing and itineraries. Open the chat and ask me anything."}
            </div>
            <div className="flex items-center justify-end gap-3 px-4 pb-4">
              <button
                type="button"
                onClick={() => {
                  setShowPopup(false);
                  markSeen();
                }}
                className="text-xs text-white/50 transition-colors hover:text-white"
              >
                Got it
              </button>
              <button
                type="button"
                onClick={openChat}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105",
                  isAdmin
                    ? "bg-gradient-to-r from-emerald-500 to-cyan-500"
                    : "bg-gradient-to-r from-indigo-500 to-cyan-500"
                )}
              >
                Open chat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        onClick={toggle}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className="group fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center"
      >
        <span
          aria-hidden
          className="animate-ai-ring absolute -inset-1 rounded-full opacity-70 blur-[6px]"
          style={{ background: ringBackground }}
        />
        <span
          className={cn(
            "relative z-10 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
            "border border-white/25 bg-slate-900/80 backdrop-blur-xl",
            "after:absolute after:inset-0 after:rounded-full after:opacity-40 after:transition-opacity after:group-hover:opacity-60",
            isAdmin
              ? "after:bg-gradient-to-br after:from-emerald-500/80 after:to-cyan-500/60"
              : "after:bg-gradient-to-br after:from-indigo-500/80 after:to-cyan-500/60"
          )}
        >
          <span
            className={cn(
              "relative z-10 flex h-12 w-12 items-center justify-center rounded-full transition-colors",
              isAdmin
                ? "bg-gradient-to-br from-emerald-500 to-cyan-500"
                : "bg-gradient-to-br from-indigo-500 to-cyan-500"
            )}
          >
            <motion.span
              key={open ? "close" : "open"}
              initial={{ scale: 0.6, opacity: 0, rotate: -90 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="animate-ai-float flex"
            >
              {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
            </motion.span>
          </span>
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
          </span>
        </span>

        <span className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition-opacity duration-200 group-hover:opacity-100 sm:block">
          {open ? "Close" : isAdmin ? "Ask AI" : "Help me"}
        </span>
      </motion.button>
    </>
  );
}