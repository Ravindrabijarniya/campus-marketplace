"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { ChatWindow } from "../_components/chat-window";

export default function InboxPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Grab intent parameters if arrived via clicking 'Chat Internally'
  const queryProductId = searchParams.get("productId");
  const querySellerId = searchParams.get("sellerId");
  const querySellerName = searchParams.get("sellerName");

  // Fetch active conversations sidebar profile data stream
  const { data: inboxChats, isLoading } = api.chat.getInbox.useQuery();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0f0b21] text-white">
        <p className="animate-pulse text-sm">Syncing your inbox threads...</p>
      </div>
    );
  }

  // Type assertion trick to clean up any 'never' types during database collection reads
  const safeChats = inboxChats as
    | Array<{
        id: string;
        productId: string;
        sellerId: string;
        buyerId: string;
        product?: {
          title: string;
          price: number;
          seller?: { name: string } | null; 
        } | null;
      }>
    | undefined;

  // Determine active dynamic target parameters for chat scope configuration
  const activeProductId = queryProductId ?? safeChats?.[0]?.productId;
  const activeSellerId = querySellerId ?? safeChats?.[0]?.sellerId;
  const activeSellerName = querySellerName ?? "Seller";

  return (
    <div className="flex h-[calc(100vh-68px)] w-full bg-[#0f0b21] text-white">
      {/* 🟣 LEFT SIDEBAR - Thread Selection Panel */}
      <div className="flex w-80 flex-shrink-0 flex-col gap-2 overflow-y-auto border-r border-white/5 bg-[#15162c] p-4">
        <h2 className="mb-3 px-1 text-base font-bold text-white">
          Inbox Channels
        </h2>

        {safeChats?.length === 0 && !queryProductId ? (
          <p className="my-auto text-center text-xs text-white/30">
            No conversation threads established.
          </p>
        ) : (
          safeChats?.map((chat) => {
            const isSelected = activeProductId === chat.productId;
            const itemPrice = chat.product?.price
              ? chat.product.price / 100
              : 0;

            return (
              <button
                key={chat.id}
                onClick={() => {
                  router.push(
                    `/inbox?productId=${chat.productId}&sellerId=${chat.sellerId}`,
                  );
                }}
                className={`flex w-full flex-col gap-1 rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-[hsl(280,100%,50%)]/40 bg-[hsl(280,100%,15%)] text-white"
                    : "border-transparent bg-white/5 text-white/80 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="max-w-[160px] truncate text-xs font-bold">
                    {chat.product?.title || "Marketplace Item"}
                  </span>
                  <span className="text-[10px] text-white/40">
                    Seller: {chat.product?.seller?.name ?? "Unknown Student"}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* 🔵 RIGHT MAIN PANEL - Full Screen Window Box */}
      <div className="flex flex-1 items-center justify-center bg-[#0f0b21] p-6">
        {activeProductId && activeSellerId ? (
          <div className="[&>div]:!fixed-none relative flex h-full w-full max-w-4xl animate-none flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#15162c] shadow-2xl [&>div]:!relative [&>div]:!right-auto [&>div]:!bottom-auto [&>div]:!h-full [&>div]:!w-full [&>div]:!max-w-none [&>div]:!shadow-none">
            <ChatWindow
              productId={activeProductId}
              sellerId={activeSellerId}
              sellerName={activeSellerName}
              currentUserId="" // Tip: You can pass your session userId state here later so chat layout side-alignments process cleanly
              onClose={() => router.push("/inbox")}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-center text-white/30">
            <span className="text-2xl">📥</span>
            <p className="text-xs font-medium">
              Select a marketplace chat channel to start trading
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
