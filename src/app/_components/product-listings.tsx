"use client";

import { api } from "~/trpc/react";

export function ProductListings() {
  const { data: products, isLoading } = api.products.getLatest.useQuery();

  if (isLoading) {
    return (
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-32 animate-pulse flex-col gap-4 rounded-xl bg-white/5 p-4"
          >
            <div className="h-6 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-1/3 rounded bg-white/10" />
            <div className="mt-auto h-8 w-1/4 rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <p className="text-center text-xl text-white">
        No active campus listings found. Be the first to list an item!
      </p>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-8">
      {products.map((product) => (
        <div
          key={product.id}
          className="flex flex-col gap-4 rounded-xl bg-white/10 p-6 transition-colors hover:bg-white/20"
        >
          <div className="flex items-start justify-between gap-4">
            <h3 className="truncate text-xl font-bold" title={product.title}>
              {product.title}
            </h3>
            <span className="shrink-0 rounded-full bg-[hsl(280,100%,70%)]/20 px-3 py-1 text-xs font-semibold tracking-wider text-[hsl(280,100%,70%)] uppercase">
              {product.category}
            </span>
          </div>
          <div className="mt-auto">
            <p className="text-2xl font-bold">
              ₹{(product.price / 100).toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
