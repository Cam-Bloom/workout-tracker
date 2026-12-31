# Workout tracker

A workout tracker you use on your phone at the gym. It shows one exercise and one set at a time, tells you what to aim for, and works with no signal.

It isn't finished. What's in the first version is in [docs/mvp.md](docs/mvp.md), and what's being built now is in the [issues](https://github.com/Cam-Bloom/workout-tracker/issues).

## Run it

You need [Node 24](https://nodejs.org) and [pnpm](https://pnpm.io/installation).

```bash
pnpm install
pnpm dev
```

Then open the address it prints. To see it on your phone, run `pnpm dev --host` and open the "Network" address while you're on the same Wi-Fi.

That runs the app and the API. The API has its own small database, so you don't need any accounts or keys. Sign-in codes show up in the terminal.

`pnpm check` runs the types, the linter, the tests and the build. GitHub runs the same command on every pull request. `pnpm test:browser` taps through the app in Chrome and Safari's engine. The first time, run `pnpm --filter web exec playwright install chromium webkit` to get them.

## How it fits together

| Part | What it does | Open this first |
| --- | --- | --- |
| Web app | The screens. Each file in `app/routes` is a page | `apps/web/app/root.tsx` |
| Rules | What to aim for next, and what happens to a workout as you log it. There are no screens and no saving in it | `packages/rules/src/session.ts` |
| Checks | Runs `pnpm check` on every pull request | `.github/workflows/check.yml` |
| Browser tests | Tap through a workout with no signal, two tabs and double taps, with the real API | `apps/web/browser-tests/workout.spec.ts` |
| Version numbers | Worked out from pull request titles by release-please | `release-please-config.json`, then `docs/versions.md` |
| The look | Colours, type and spacing. `/parts` in the app shows all of it | `apps/web/app/app.css` |
| Building a workout | Making your own, and changing one you've got | `apps/web/app/workouts/BuildWorkout.tsx` |
| Double taps | Stops the second half of one pressing whatever comes up next. It covers the whole app | `apps/web/app/parts/doubleTaps.ts` |
| Doing a workout | Logging, resting, finishing, and doing things in a different order. The rules decide what's next, and these screens show it | `apps/web/app/routes/session.$sessionId.tsx` |
| Looking back | Finished workouts, by week | `apps/web/app/routes/history._index.tsx` |
| Signing in | Asks for your email, then the code | `apps/web/app/account/signIn.ts` |
| Your account | Who's signed in, signing out, the rest timer, your training as a file, and deleting it all | `apps/web/app/routes/account.tsx` |
| Your phone and your account | Sends what's new on the phone, gets what's in your account, and keeps the newest of each | `apps/web/app/sync/sync.ts`, then `keepSending.ts` |
| API | Signs you in with a code by email, and keeps your training in your account | `apps/api/src/api.ts` |
| Saving | Keeps your workouts on the phone, so it works with no signal | `apps/web/app/phone/storage.ts` |
| No signal | The build writes a service worker, which saves the app's files on the phone | `apps/web/react-router.config.ts` |
| Hosting | Vercel runs the API, and sends every other address to the web app's one HTML file. [Putting it online](docs/online.md) has the steps | `vercel.json`, then `apps/api/src/index.ts` |
| Data | The exercises and ready-made plans | `data/plans.json` |
| Shared | Types, and that data with its types, for the app and later the API | `packages/shared/src/exercises.ts` |

## Read more

- [What to build](docs/mvp.md)
- [What it's built with](docs/stack.md)
- [How it's saved](docs/data.md)
- [How it looks](docs/design.md)
- [Putting it online](docs/online.md)
- [How we work on it](AGENTS.md)
