<!-- intent-skills:start -->
## Skill Loading

Before substantial work:
- Skill check: run `npx @tanstack/intent@latest list`, or use skills already listed in context.
- Skill guidance: if one local skill clearly matches the task, run `npx @tanstack/intent@latest load <package>#<skill>` and follow the returned `SKILL.md`.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.


## 🗺️ Project Blueprint: College P2P Marketplace

### 1. App Overview
A campus-restricted peer-to-peer marketplace for students to buy/sell physical items and offer micro-services.

### 2. Core Target Database Schema
We need to add a `products` table using Drizzle ORM right next to the existing NextAuth user tables:
- `id`: uuid, primary key
- `title`: text, required
- `description`: text, required
- `price`: integer (stored in paise/cents), required
- `category`: enum ('books', 'electronics', 'essentials', 'services', 'other')
- `status`: enum ('active', 'sold', 'archived')
- `images`: text array or json
- `sellerId`: text, foreign key referencing `users.id`
- `createdAt`: timestamp
<!-- intent-skills:end -->
