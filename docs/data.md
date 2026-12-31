# How it's saved

The server's copy is the real one. While you're training, everything is written to the phone first and sent when it can be.

## Tables

Better Auth makes its own tables for people and sign-ins. These are ours.

| Table | What's in it |
| --- | --- |
| `workouts` | A workout you can start: `id`, `userId`, `name`, `position`, `fromPlan`, `updatedAt`, `deletedAt` |
| `workout_exercises` | What's in it: `id`, `workoutId`, `exerciseId`, `position`, `sets`, `min`, `max`, `restSeconds` |
| `sessions` | One time you trained: `id`, `userId`, `workoutId` (can be empty), `name`, `plannedFor`, `startedAt`, `finishedAt`, `updatedAt`, `deletedAt` |
| `session_exercises` | What you did in it: `id`, `sessionId`, `exerciseId`, `position`, `swappedFrom`, `skipped`, `min`, `max` |
| `sets` | `id`, `sessionExerciseId`, `position`, `targetKg`, `targetReps`, `kg`, `reps`, `seconds`, `loggedAt` |
| `settings` | `userId`, `unit`, `restStartsItself`, `restSound` |

- `min` and `max` are reps, or seconds if the exercise is measured in seconds.
- For exercises done each side, `reps` and `seconds` are for one side.
- `name`, `min` and `max` are copied into the session, so changing a workout later doesn't change your history.
- `kg` is a decimal with two places, never a float.
- Two things are saved now for planning the week later: the target next to what you did, and `plannedFor`.

## Rules

- **IDs are made on the phone** for workouts, sessions, session exercises and sets. The API saves them with "insert, or update if it's there", so sending something twice is safe.
- **The newest change wins**, by `updatedAt`. One person on one phone is the normal case.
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

Never change an `id` once someone's logged with it.
