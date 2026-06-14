// src/app/api/uploadthing/route.ts
import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

// Export the standard GET/POST handlers for our App Router cloud endpoint
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
