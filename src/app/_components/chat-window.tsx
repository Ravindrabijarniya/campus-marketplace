"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "~/trpc/react";

interface ChatWindowProps {
  productId: string;
  sellerId: string;
  sellerName: string;
  currentUserId: string;
  onClose: () => void;
}

export function ChatWindow({
  productId,
  sellerId,
  sellerName,
  currentUserId,
  onClose,
}: ChatWindowProps) {
  const [text, setText] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);

  const utils = api.useUtils();

  // 1. Get or create a chat room instance automatically on mount
  const { mutate: initChat } = api.chat.getOrCreateChat.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setChatId(data.id);
      }
    },
  });

  useEffect(() => {
    initChat({ productId, sellerId });
  }, [productId, sellerId, initChat]);

  // 2. Fetch the live messages inside our room hook context
  const { data: messages = [], isLoading } = api.chat.getMessages.useQuery(
    { chatId: chatId ?? "" },
    { enabled: !!chatId, refetchInterval: 2000 }, // Poll every 2 seconds for a responsive mock stream!
  );

  // 3. Send message mutation pipeline
  const sendMutation = api.chat.sendMessage.useMutation({
    onSuccess: async () => {
      setText("");
      await utils.chat.getMessages.invalidate({ chatId: chatId ?? "" });
    },
  });

  // Auto-scroll to latest message bubble on feed updates
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !chatId) return;
    sendMutation.mutate({ chatId, text });
  };

  return (
    <div className="animate-in slide-in-from-bottom fixed right-6 bottom-6 z-50 flex h-[450px] w-80 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#15162c] shadow-2xl duration-300">
      {/* Chat Window Header */}
      <div className="flex items-center justify-between border-b border-white/5 bg-gradient-to-r from-[#2e026d] to-[hsl(280,100%,30%)] px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-bold text-white">
            Chat with {sellerName}
          </span>
          <span className="animate-pulse text-[10px] font-semibold text-emerald-400">
            ● Online
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-lg font-bold text-white/70 transition hover:text-white"
        >
          ✕
        </button>
      </div>

      {/* Chat Message Bubble Sandbox Area */}
      <div className="flex flex-1 scrollbar-none flex-col gap-3 overflow-y-auto p-4">
        {isLoading ? (
          <p className="my-auto text-center text-xs text-white/40">
            Connecting to room channel...
          </p>
        ) : messages.length === 0 ? (
          <p className="my-auto text-center text-xs text-white/30">
            No messages yet. Say hello to kick off negotiations!
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId; // Active tester profile context flag
            return (
              <div
                key={msg.id}
                className={`flex max-w-[75%] flex-col rounded-2xl px-3.5 py-2 text-sm shadow-md ${
                  isMe
                    ? "self-end rounded-br-none bg-[hsl(280,100%,70%)] font-medium text-[#15162c]"
                    : "self-start rounded-bl-none border border-white/5 bg-white/5 text-white"
                }`}
              >
                <p className="break-all">{msg.text}</p>
                <span
                  className={`mt-1 self-end text-[9px] ${isMe ? "text-[#15162c]/60" : "text-white/40"}`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messageEndRef} />
      </div>

      {/* Message Typing Submission Form Input */}
      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-white/5 bg-white/5 p-3"
      >
        <input
          type="text"
          placeholder="Type your message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white placeholder-white/30 transition focus:border-[hsl(280,100%,70%)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim() || sendMutation.isPending}
          className="rounded-lg bg-[hsl(280,100%,70%)] px-3 py-1.5 text-xs font-bold text-[#15162c] transition hover:bg-[hsl(280,100%,75%)] disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
