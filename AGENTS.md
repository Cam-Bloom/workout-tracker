# Workout tracker

A workout tracker you use on your phone at the gym. One exercise and one set at a time, and it works with no signal. What's in the first version is in `docs/mvp.md`.

## How to work here

- Check your work with `pnpm check` (types, lint, tests, build). GitHub runs the same command.
- Before you write any UI or helper, read `docs/primitives.md` and use what's there. If nothing fits, say so before you add something new.
- Fixing a bug? Write the test first and show it failing.
- When the checks, a review or I catch a mistake, add a line to `docs/log.md`. If the same kind of mistake happens twice, turn it into a lint rule or a test.
- These libraries change quickly. Read the current docs for the version that's installed before you use React Router, Hono, Better Auth, Drizzle, TanStack Query or Base UI.

## Pull requests

I read every line that goes in, because I'm going to build on this for a long time and I need to know how it works. Only I merge.

- An issue is something the app can do. A pull request is one step towards it, with one idea in it.
- Before you write code for an issue, list its pull requests in order: what each one adds, the main files, and anything in it that might be new to me. Wait for my yes.
- Aim for under 200 lines of code to read, and don't go over 400. Tests, the lock file, generated files and `data/` don't count. If one's getting too big, stop, split it and tell me.
- Only have one open at a time, apart from release-please's. Start the next one from `main` after I've merged the last one, never on top of a branch I haven't read.
- Each one works by itself. The checks pass, the app still runs, and there's no code in it that this issue doesn't need.
- Moving, renaming or tidying code goes in its own pull request, with nothing else in it.
- A new library comes in with the first code that uses it. Say what it does, and what we'd do without it.
- Write plain code: clear names, small functions and nothing clever. If there's a simpler way that's a bit longer, use that. Comments say why, not what.
- Fill in `.github/pull_request_template.md`, not the one in the `pr` skill. Write it for someone who hasn't seen the code.
- If I ask a question about the code, answer it and leave the code alone until I say to change it.
- Keep "How it fits together" in the README up to date: one line for each part of the app, and the file to open first.

## Rules that are easy to break

- Weights are stored in kg. Every ID for something you log is made on the phone, so sending it twice only saves it once.
- `packages/rules` has no React, network or database code in it. The iPhone app will use it later.
- API routes stay thin: check the input with Zod, call a function, send the answer back.
- Colours, spacing, radius and type come from the tokens. No raw values in components.
- The wireframes and the look are a starting point. If research or Mobbin points to something better, change it, even if that changes the whole design system. Show a before and after in the pull request, and say why. What the app does stays as it is in `docs/mvp.md`.
- Pull request titles use Conventional Commits (`feat:`, `fix:`, `chore:`), because they decide the version number. See `docs/versions.md`.
- This repo is public. No keys, no real people's data and no private notes.

## Where things are

`docs/mvp.md` what to build, `docs/stack.md` what it's built with, `docs/data.md` how it's saved, `docs/design.md` how it looks, `data/` the exercises and ready-made plans.
