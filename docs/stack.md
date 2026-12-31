# The stack

It's all TypeScript, in one pnpm repo. The reasons are in [the decision](https://app.notion.com/p/4469ca0f0a95816b93ced5cd0b7fffba).

| Part | What it is |
| --- | --- |
| Web app | React and Vite, React Router in SPA mode, file-based routes with `@react-router/fs-routes` |
| Screens | Tailwind for styling, Base UI for behaviour |
| API | Hono on Node, Zod on everything that comes in |
| Database | Postgres on Supabase, with Drizzle. Turn prepared statements off for the pooled connection |
| Accounts | Better Auth, with Google and an email code. Apple comes with the iPhone app |
| No signal | Workouts are saved on the phone first, in IndexedDB with `idb-keyval`. A service worker saves the app's files |
| Hosting | Vercel for the web app and the API |
| Checks | ESLint, TypeScript, Vitest and Playwright, on every pull request |

```text
apps/web          the web app
apps/api          the API
packages/rules    training rules, with no React, network or database code
packages/shared   types and Zod schemas both sides use
data              exercises and ready-made plans
```

`apps/mobile` comes later, with Expo. It'll have its own screens, and share the API and the two packages.

**What gets tested.** Vitest covers `packages/rules` first. Playwright covers one path: sign in, start a workout, lose signal, log it, come back online and see it saved.

**Two databases.** One is live, the other is for pull requests and working locally. Never point tests at the live one.
