import { z } from "zod";
import { TRPCError } from "@trpc/server";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { products } from "~/server/db/schema";
import { eq, and, ilike, desc } from "drizzle-orm";

export const productsRouter = createTRPCRouter({
  getLatest: publicProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          category: z.string().optional(),
          view: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];

      if (input?.view === "mine" && ctx.session?.user?.id) {
        conditions.push(eq(products.sellerId, ctx.session.user.id));
      } else {
        conditions.push(eq(products.status, "active"));
      }

      if (
        input?.category &&
        input.category !== "all" &&
        input.view !== "mine"
      ) {
        conditions.push(eq(products.category, input.category as any));
      }

      if (input?.search) {
        conditions.push(ilike(products.title, `%${input.search}%`));
      }

      // 🚨 FIX HERE: Ensure the automated seeder matches your new 9-column database format exactly!
      const totalItems = await ctx.db.select().from(products);
      if (totalItems.length === 0) {
        await ctx.db.insert(products).values({
          title: "Engineering Drawing Toolkit",
          description:
            "Complete mini-drafter, sheet holder, and set squares. Barely used during 1st year.",
          price: 85000,
          category: "other",
          sellerId: "peer-user-456",
          status: "active",
          imageUrl: null, // 🚀 Explicitly pass null for the new column string to avoid SQL crashes!
        });
      }

      return await ctx.db.query.products.findMany({
        where: and(...conditions),
        orderBy: [desc(products.createdAt)],
        with: {
          seller: true,
        },
      });
    }),

  // src/server/api/routers/products.ts

  createListing: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        price: z.number().int().positive(),
        category: z.enum([
          "books",
          "electronics",
          "essentials",
          "services",
          "other",
        ]),
        imageUrl: z.string().url().optional(), // 🚀 Standard string URL field configuration
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [newProduct] = await ctx.db
        .insert(products)
        .values({
          title: input.title,
          description: input.description,
          price: input.price,
          category: input.category,
          imageUrl: input.imageUrl ?? null, // 🚀 Assign the flat string URL column key directly here!
          sellerId: ctx.session.user.id,
          status: "active",
        })
        .returning();

      return newProduct;
    }),

  deleteListing: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      // Ensure that the person deleting the product is the actual seller who owns it!
      const [existingProduct] = await ctx.db
        .select()
        .from(products)
        .where(eq(products.id, input.id));

      if (!existingProduct) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Listing not found",
        });
      }

      if (existingProduct.sellerId !== ctx.session.user.id) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You can only delete your own campus listings!",
        });
      }

      // Update status to archived so it disappears from the public feed
      await ctx.db
        .update(products)
        .set({ status: "archived" })
        .where(eq(products.id, input.id));

      return { success: true };
    }),

  markAsSold: protectedProcedure
    .input(z.object({ id: z.string().uuid() })) // Expects a valid product UUID
    .mutation(async ({ ctx, input }) => {
      const updatedListing = await ctx.db
        .update(products)
        .set({ status: "sold" }) // 🚀 Update the string status to sold
        .where(
          and(
            eq(products.id, input.id),
            eq(products.sellerId, ctx.session.user.id), // Ensure only the owner can mark it sold!
          ),
        )
        .returning();

      return updatedListing;
    }), 
});
