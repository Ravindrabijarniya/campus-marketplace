import Link from "next/link";
import { auth } from "~/server/auth";
import { HydrateClient } from "~/trpc/server";
import { CreateListingModal } from "./_components/create-listing-modal";
import { SearchFilters } from "./_components/search-filters";
import { ProductFeed } from "./_components/product-feed";

export default async function Home() {
  const session = await auth();

  return (
    <HydrateClient>
      <main className="flex min-h-screen flex-col items-center justify-start bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
        {/* 🗺️ Sticky Professional Navigation Header Bar */}
        <header className="sticky top-0 z-40 flex w-full max-w-7xl items-center justify-between border-b border-white/5 bg-[#15162c]/30 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-white to-[hsl(280,100%,70%)] bg-clip-text text-2xl font-black tracking-tight text-transparent">
              🎒 CampusMarket
            </span>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-4">
                {/* Profile Photo & Name */}
                <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 sm:flex">
                  {session.user?.image && (
                    <img
                      src={session.user.image}
                      alt={session.user.name ?? "User"}
                      className="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                    />
                  )}
                  <span className="text-sm font-medium text-white/90">
                    {session.user?.name}
                  </span>
                </div>

                {/* + Create Listing Modal Button */}
                <CreateListingModal />

                {/* Sign Out Action Button */}
                <Link
                  href="/api/auth/signout"
                  className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold no-underline transition hover:bg-white/10"
                >
                  Sign out
                </Link>
              </div>
            ) : (
              <Link
                href="/api/auth/signin"
                className="rounded-full bg-[hsl(280,100%,70%)] px-6 py-2.5 text-sm font-bold text-[#15162c] no-underline shadow-lg shadow-[hsl(280,100%,70%)]/20 transition hover:bg-[hsl(280,100%,75%)]"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <div className="container flex w-full flex-col items-center justify-start gap-8 px-4 py-12">
          <div className="mx-auto mb-4 max-w-xl text-center">
            <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Campus{" "}
              <span className="text-[hsl(280,100%,70%)]">Marketplace</span>
            </h2>
            <p className="mt-2 text-sm text-white/50">
              The restricted peer-to-peer market hub for items, books, and
              micro-services.
            </p>
          </div>

          {/* Render the Filter Controls and Product Grid */}
          <div className="w-full max-w-4xl">
            <SearchFilters isLoggedIn={!!session} />
            <ProductFeed currentUserId={session?.user?.id} />
          </div>
        </div>
      </main>
    </HydrateClient>
  );
}
