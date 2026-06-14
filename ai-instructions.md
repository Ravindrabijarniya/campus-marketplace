# Project Blueprint: College P2P Marketplace & Service Hub

## 1. Stack Specifications
- Framework: Next.js 15 (App Router, Tailwind CSS, Shadcn UI)
- API Layer: tRPC (Strict End-to-End Type Safety)
- Caching/Fetching: TanStack Query (via tRPC integration)
- Database ORM: Drizzle ORM (PostgreSQL)
- Authentication: NextAuth.js (Session injected via tRPC context)

## 2. Global Code Architecture Rules
- Use TypeScript strictly. No `any`. Avoid non-null assertions where possible.
- File Path Aliases: Use `~/` to import from the `src/` root directory (e.g., `~/server/db`).
- Utility Class Ordering: Maintain logical groups for Tailwind classes (Layout -> Alignment -> Spacing -> Typography -> Visuals).

## 3. Data Flow Rules
- Backend API procedures must be defined in `src/server/api/routers/`.
- Unauthenticated public endpoints must use `publicProcedure`.
- Secured student-only actions (creating listings, modifying data) must use `protectedProcedure`.
- Always fetch or mutate data on the frontend via type-safe tRPC hooks (e.g., `api.products.getLatest.useQuery()`).

## 4. Core Database Schema Target
We are expanding `src/server/db/schema.ts` to support two main entities:
1. Users (Extend existing NextAuth schema to add: `rollNumber`, `branch`)
2. Products/Services (Create `products` table with fields: `id`, `title`, `description`, `price`, `category`, `images`, `status`, `sellerId`, `createdAt`)