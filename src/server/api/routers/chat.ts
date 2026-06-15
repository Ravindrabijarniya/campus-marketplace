// src/server/api/routers/chat.ts
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { chats, messages } from "~/server/db/schema";
import { eq, and, or, desc, asc } from "drizzle-orm";

export const chatRouter = createTRPCRouter({
  // 📥 Fetch or initialize a conversation room for an item
  getOrCreateChat: protectedProcedure
    .input(z.object({ productId: z.string(), sellerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      // 🔍 Try to find an existing room between these two users for this product
      const existingChat = await ctx.db.query.chats.findFirst({
        where: and(
          eq(chats.productId, input.productId),
          eq(chats.buyerId, currentUserId),
          eq(chats.sellerId, input.sellerId),
        ),
      });

      if (existingChat) return existingChat;

      // 🆕 Create a brand new room if it's their first time messaging
      const [newChat] = await ctx.db
        .insert(chats)
        .values({
          productId: input.productId,
          buyerId: currentUserId,
          sellerId: input.sellerId,
        })
        .returning();

      return newChat;
    }),

  // 💬 Load all historic messages inside a selected room
  getMessages: protectedProcedure
    .input(z.object({ chatId: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.messages.findMany({
        where: eq(messages.chatId, input.chatId),
        orderBy: [asc(messages.createdAt)],
      });
    }),

  // 📤 Append a new text bubble message row to the room database
  sendMessage: protectedProcedure
    .input(z.object({ chatId: z.string(), text: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const [newMessage] = await ctx.db
        .insert(messages)
        .values({
          chatId: input.chatId,
          senderId: ctx.session.user.id,
          text: input.text,
        })
        .returning();

      return newMessage;
    }),

  getInbox: protectedProcedure.query(async ({ ctx }) => {
    const currentUserId = ctx.session.user.id;

    // Fetch all chats where the logged-in student is either the buyer OR the seller
    return await ctx.db.query.chats.findMany({
      where: or(
        eq(chats.buyerId, currentUserId),
        eq(chats.sellerId, currentUserId),
      ),
      orderBy: [desc(chats.createdAt)],
      with: {
        // Include the linked product context metadata
        product: {
          with: {
            seller: true, // 🟢 ADD THIS: Pulls the user object who owns the item
          },
        },

        messages: {
          orderBy: (msgTable, { desc }) => [desc(msgTable.createdAt)],
          limit: 1,
        },
      },
    });
  }),
});
