import { type Config } from "drizzle-kit";

export default {
  schema: "./src/server/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // process.env will read variables injected straight from the command line script
    url: process.env.DATABASE_URL!,
  },
  tablesFilter: ["t3-apps_*"],
} satisfies Config;
