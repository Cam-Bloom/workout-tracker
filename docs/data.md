# How it's saved

The server's copy is the real one. While you're training, everything is written to the phone first and sent when it can be.

## Tables

Better Auth makes its own tables for people and sign-ins. These are ours.

| Table | What's in it |
| --- | --- |
| `workouts` | A workout you can start: `id`, `userId`, `name`, `position`, `fromPlan`, `updatedAt`, `deletedAt` |
| `workout_exercises` | What's in it: `id`, `workoutId`, `exerciseId`, `position`, `sets`, `min`, `max`, `restSeconds` |
| `sessions` | One time you trained: `id`, `userId`, `workoutId` (can be empty), `name`, `plannedFor`, `startedAt`, `finishedAt`, `updatedAt`, `deletedAt` |
| `session_exercises` | What you did in it: `id`, `sessionId`, `exerciseId`, `position`, `swappedFrom`, `carriesOnFrom` (if you swapped halfway), `skipped`, `sets`, `min`, `max`, `restSeconds` |
| `sets` | `id`, `sessionExerciseId`, `position`, `targetKg`, `targetReps`, `targetSeconds`, `kg`, `reps`, `seconds`, `loggedAt` |
| `settings` | `userId`, `restStartsItself`, `restSound`, `updatedAt`. `unit` too, if we add pounds |

- `min` and `max` are reps, or seconds if the exercise is measured in seconds.
- For exercises done each side, `reps` and `seconds` are for one side.
- `name`, and each exercise's `sets`, `min`, `max` and `restSeconds`, are copied into the session, so changing a workout later doesn't change your history.
- A row in `sets` only exists once you've logged it. A `position` with no row is a set you skipped.
- With two dumbbells or kettlebells, `kg` is the weight of one. A barbell's weight includes the bar.
- `kg` is a decimal with two places, never a float.
- Two things are saved now for planning the week later: the target next to what you did, and `plannedFor`.

The tables are written in `apps/api/src/db/schema.ts`. After you change it, run `pnpm --filter api db:generate`, which writes the SQL to `apps/api/drizzle`. Never change a file in there that's already been used on the live database.

## Rules

- **IDs are made on the phone** for workouts, sessions, session exercises and sets. The API saves them with "insert, or update if it's there", so sending something twice is safe.
- **The newest change wins**, by `updatedAt`. One person on one phone is the normal case.
- **A workout is saved whole**, with everything in it, and so is a session. Otherwise a set you took back could come back from the server. Changing anything inside one changes its `updatedAt`.
- **Delete marks it as deleted** first, so a phone that's been offline doesn't bring it back.
- **Every query is limited to the signed-in person.** Test that one account can't read or change another's.
- **Deleting your account** really deletes all of it. "Download my training" gives you all of it as a file.

## The exercise list and plans

`data/exercises.json` and `data/plans.json` ship with the app, so they work offline. They're not in the database.

| Field | What it means |
| --- | --- |
| `group` | The filter it sits under: legs, push, pull, fast or core |
| `load` | `weight`, `added` (bodyweight plus some), `bodyweight` or `band` |
| `stepKg` | How much the weight goes up |
| `measure` | `reps` or `seconds` |
| `kit` | A list of options. Each option is everything you need for it |
| `swaps` | What to offer on 3.4, by `id` |
| `later` | For milestones that aren't in this version. Nothing uses it yet |

Never change or remove an `id` once someone's logged with it.

The types for all of this are in `packages/shared/src/training.ts`.
