// "use client";

// import { useRouter } from "next/navigation";
// const router = useRouter();

// import { useSearchParams } from "next/navigation";
// import { useState } from "react";
// import { api } from "~/trpc/react";
// import { ChatWindow } from "./chat-window";

// export function ProductFeed({ currentUserId }: { currentUserId?: string }) {
//   const searchParams = useSearchParams();
//   const utils = api.useUtils();

//   const soldMutation = api.products.markAsSold.useMutation({
//     onSuccess: async () => {
//       await utils.products.getLatest.invalidate();
//     },
//   });

//   const deleteMutation = api.products.deleteListing.useMutation({
//     onSuccess: async () => {
//       await utils.products.getLatest.invalidate();
//     },
//   });

//   const search = searchParams.get("search") ?? undefined;
//   const category = searchParams.get("category") ?? undefined;
//   const view = searchParams.get("view") ?? undefined;

//   const [activeChat, setActiveChat] = useState<{
//     productId: string;
//     sellerId: string;
//     sellerName: string;
//   } | null>(null);

//   const { data: products, isLoading } = api.products.getLatest.useQuery({
//     search,
//     category,
//     view,
//   });

//   if (isLoading) {
//     return (
//       <p className="animate-pulse py-12 text-center text-xl text-white/50">
//         Updating feed records...
//       </p>
//     );
//   }

//   if (!products || products.length === 0) {
//     return (
//       <div className="mx-auto max-w-xl rounded-2xl border border-white/5 bg-white/5 py-12 text-center">
//         <p className="text-xl font-medium text-white/80">
//           No marketplace entries found here.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <>
//       <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
//         {products.map((item) => {
//           const isOwner = currentUserId === item.sellerId;
//           const formattedPrice = (item.price / 100).toFixed(2);
//           const isSold = item.status === "sold";

//           return (
//             <div
//               key={item.id}
//               className={`relative flex flex-col gap-2 overflow-hidden rounded-xl border p-6 shadow-lg transition ${isSold
//                   ? "border-white/5 bg-white/5 opacity-50" // Dim card layout slightly if sold
//                   : "border-white/10 bg-white/5 hover:bg-white/10"
//                 }`}
//             >
//               {view === "mine" && (
//                 <div
//                   className={`absolute top-0 right-0 z-10 rounded-bl-md px-3 py-0.5 text-[10px] font-bold uppercase ${isSold
//                       ? "bg-white/10 text-white/40"
//                       : "bg-emerald-500/20 text-emerald-400"
//                     }`}
//                 >
//                   {item.status}
//                 </div>
//               )}

//               <div className="relative w-full h-44 rounded-lg overflow-hidden bg-black/30 border border-white/5 mb-2 flex items-center justify-center">
//                 {isSold && (
//                   <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center">
//                     <span className="bg-white/10 text-white border border-white/20 px-4 py-1.5 rounded-lg text-xs font-black tracking-widest uppercase backdrop-blur-sm">
//                       Sold out 📦
//                     </span>
//                   </div>
//                 )}
//                 {item.imageUrl && (
//                   <img src={item.imageUrl} alt={item.title} className="object-cover w-full h-full" />
//                 )}
//               </div>

//               {/* Price & Category Layout Info */}
//               <div className="flex items-center justify-between mt-1">
//                 <span className="rounded-full bg-[hsl(280,100%,70%)]/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[hsl(280,100%,70%)]">
//                   {item.category}
//                 </span>
//                 <span className={`text-xl font-bold ${isSold ? "text-white/40 line-through" : "text-emerald-400"}`}>
//                   ₹{formattedPrice}
//                 </span>
//               </div>

//               <h3 className="mt-2 line-clamp-1 text-xl font-bold text-white">{item.title}</h3>
//               <p className="line-clamp-2 flex-1 text-sm text-white/60">{item.description}</p>

//               {/* Controls Action Row Area */}
//               <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
//                 <p className="text-xs text-white/40">{new Date(item.createdAt).toLocaleDateString()}</p>

//                 {isOwner ? (
//                   view === "mine" && !isSold && (
//                     <div className="flex gap-2">
//                       {/* 🚀 Mark as Sold Action Trigger Button */}
//                       <button
//                         onClick={() => {
//                           if (confirm("Mark this product as sold to campus peers?")) {
//                             soldMutation.mutate({ id: item.id });
//                           }
//                         }}
//                         disabled={soldMutation.isPending}
//                         className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500 hover:text-white disabled:opacity-50"
//                       >
//                         Mark Sold
//                       </button>
//                       <button
//                         onClick={() => {
//                           if (confirm("Are you sure you want to completely delete this listing?")) {
//                             deleteMutation.mutate({ id: item.id });
//                           }
//                         }}
//                         disabled={deleteMutation.isPending}
//                         className="rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500 hover:text-white"
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   )
//                 ) : (
//                   /* 💬 Public marketplace buyer negotiation action button state handling */
//                   <button
//                     disabled={isSold}
//                     onClick={() => setActiveChat({
//                       productId: item.id,
//                       sellerId: item.sellerId,
//                       sellerName: item.seller?.name ?? "Seller"
//                     })}
//                     className="rounded-md px-3 py-1.5 text-xs font-bold tracking-wide shadow-sm transition disabled:bg-white/5 disabled:text-white/20 bg-[hsl(280,100%,70%)] text-[#15162c] hover:bg-[hsl(280,100%,75%)]"
//                   >
//                     {isSold ? "Item Sold Out" : "Chat internally 💬"}
//                   </button>
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {activeChat && (
//         <ChatWindow
//           productId={activeChat.productId}
//           sellerId={activeChat.sellerId}
//           sellerName={activeChat.sellerName}
//           currentUserId={currentUserId ?? ""}
//           onClose={() => setActiveChat(null)}
//         />
//       )}
//     </>
//   );
// }

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { api } from "~/trpc/react";

export function ProductFeed({ currentUserId }: { currentUserId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const utils = api.useUtils();

  const soldMutation = api.products.markAsSold.useMutation({
    onSuccess: async () => {
      await utils.products.getLatest.invalidate();
    },
  });

  const deleteMutation = api.products.deleteListing.useMutation({
    onSuccess: async () => {
      await utils.products.getLatest.invalidate();
    },
  });

  const search = searchParams.get("search") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const view = searchParams.get("view") ?? undefined;

  const { data: products, isLoading } = api.products.getLatest.useQuery({
    search,
    category,
    view,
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
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
      {products.map((item) => {
        const isOwner = currentUserId === item.sellerId;
        const formattedPrice = (item.price / 100).toFixed(2);
        const isSold = item.status === "sold";

        return (
          <div
            key={item.id}
            className={`relative flex flex-col gap-2 overflow-hidden rounded-xl border p-6 shadow-lg transition ${
              isSold
                ? "border-white/5 bg-white/5 opacity-50"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            {view === "mine" && (
              <div
                className={`absolute top-0 right-0 z-10 rounded-bl-md px-3 py-0.5 text-[10px] font-bold uppercase ${
                  isSold
                    ? "bg-white/10 text-white/40"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {item.status}
              </div>
            )}

            <div className="relative mb-2 flex h-44 w-full items-center justify-center overflow-hidden rounded-lg border border-white/5 bg-black/30">
              {isSold && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
                  <span className="rounded-lg border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-black tracking-widest text-white uppercase backdrop-blur-sm">
                    Sold out 📦
                  </span>
                </div>
              )}
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="mt-1 flex items-center justify-between">
              <span className="rounded-full bg-[hsl(280,100%,70%)]/20 px-3 py-1 text-xs font-semibold tracking-wider text-[hsl(280,100%,70%)] uppercase">
                {item.category}
              </span>
              <span
                className={`text-xl font-bold ${isSold ? "text-white/40 line-through" : "text-emerald-400"}`}
              >
                ₹{formattedPrice}
              </span>
            </div>

            <h3 className="mt-2 line-clamp-1 text-xl font-bold text-white">
              {item.title}
            </h3>
            <p className="line-clamp-2 flex-1 text-sm text-white/60">
              {item.description}
            </p>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
              <p className="text-xs text-white/40">
                {new Date(item.createdAt).toLocaleDateString()}
              </p>

              {isOwner ? (
                view === "mine" &&
                !isSold && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (
                          confirm("Mark this product as sold to campus peers?")
                        ) {
                          soldMutation.mutate({ id: item.id });
                        }
                      }}
                      disabled={soldMutation.isPending}
                      className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500 hover:text-white disabled:opacity-50"
                    >
                      Mark Sold
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Are you sure you want to completely delete this listing?",
                          )
                        ) {
                          deleteMutation.mutate({ id: item.id });
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      className="rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500 hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                )
              ) : (
                <button
                  disabled={isSold}
                  onClick={() => {
                    // 🚀 REDIRECT: Push details into URL params on our new dedicated separate page!
                    const sellerName = item.seller?.name ?? "Seller";
                    router.push(
                      `/inbox?productId=${item.id}&sellerId=${item.sellerId}&sellerName=${encodeURIComponent(sellerName)}`,
                    );
                  }}
                  className="rounded-md bg-[hsl(280,100%,70%)] px-3 py-1.5 text-xs font-bold tracking-wide text-[#15162c] shadow-sm transition hover:bg-[hsl(280,100%,75%)] disabled:bg-white/5 disabled:text-white/20"
                >
                  {isSold ? "Item Sold Out" : "Chat internally 💬"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}