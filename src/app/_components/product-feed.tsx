"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "~/trpc/react";
import { ChatWindow } from "./chat-window";

export function ProductFeed({ currentUserId }: { currentUserId?: string }) {
  const searchParams = useSearchParams();
  const utils = api.useUtils();

  const search = searchParams.get("search") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const view = searchParams.get("view") ?? undefined;

  const [activeChat, setActiveChat] = useState<{
    productId: string;
    sellerId: string;
    sellerName: string;
  } | null>(null);

  const { data: products, isLoading } = api.products.getLatest.useQuery({
    search,
    category,
    view,
  });

  const deleteMutation = api.products.deleteListing.useMutation({
    onSuccess: async () => {
      await utils.products.getLatest.invalidate();
    },
  });

  if (isLoading) {
    return (
      <p className="animate-pulse py-12 text-center text-xl text-white/50">
        Updating feed records...
      </p>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-white/5 bg-white/5 py-12 text-center">
        <p className="text-xl font-medium text-white/80">
          No marketplace entries found here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
        {products.map((item) => {
          const isOwner = currentUserId === item.sellerId;
          const formattedPrice = (item.price / 100).toFixed(2);

          return (
            <div
              key={item.id}
              className="relative flex flex-col gap-2 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-6 shadow-lg transition hover:bg-white/10"
            >
              {view === "mine" && (
                <div
                  className={`absolute top-0 right-0 z-10 rounded-bl-md px-3 py-0.5 text-[10px] font-bold uppercase ${
                    item.status === "active"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {item.status}
                </div>
              )}

              {/* 🖼️ Product Image Asset Container */}
              <div className="group relative mb-2 flex h-44 w-full items-center justify-center overflow-hidden rounded-lg border border-white/5 bg-black/30">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-3xl opacity-40">🎒</span>
                    <span className="mt-1 text-[10px] tracking-widest text-white/30 uppercase">
                      No Image Provided
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-1 flex items-center justify-between">
                <span className="rounded-full bg-[hsl(280,100%,70%)]/20 px-3 py-1 text-xs font-semibold tracking-wider text-[hsl(280,100%,70%)] uppercase">
                  {item.category}
                </span>
                <span className="text-xl font-bold text-emerald-400">
                  ₹{formattedPrice}
                </span>
              </div>

              <h3 className="mt-2 line-clamp-1 text-xl font-bold text-white">
                {item.title}
              </h3>
              <p className="line-clamp-2 flex-1 text-sm text-white/60">
                {item.description}
              </p>

              <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 p-2">
                {item.seller?.image && (
                  <img
                    src={item.seller.image}
                    alt={item.seller.name ?? "User"}
                    className="h-5 w-5 rounded-full"
                  />
                )}
                <p className="text-xs text-white/70">
                  Seller:{" "}
                  <span className="font-semibold text-white">
                    {item.seller?.name}
                  </span>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
                <p className="text-xs text-white/40">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>

                {isOwner ? (
                  view === "mine" &&
                  item.status === "active" && (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Are you sure you want to take down this campus listing?",
                          )
                        ) {
                          deleteMutation.mutate({ id: item.id });
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                    >
                      Delete
                    </button>
                  )
                ) : (
                  <button
                    onClick={() =>
                      setActiveChat({
                        productId: item.id,
                        sellerId: item.sellerId,
                        sellerName: item.seller?.name ?? "Seller",
                      })
                    }
                    className="rounded-md bg-[hsl(280,100%,70%)] px-3 py-1.5 text-xs font-bold tracking-wide text-[#15162c] shadow-sm transition hover:bg-[hsl(280,100%,75%)]"
                  >
                    Chat internally 💬
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeChat && (
        <ChatWindow
          productId={activeChat.productId}
          sellerId={activeChat.sellerId}
          sellerName={activeChat.sellerName}
          onClose={() => setActiveChat(null)}
        />
      )}
    </>
  );
}
