# The first version

A workout tracker I can use at the gym. It won't be as good as Hevy at first. The part that has to be good is logging a set.

**It's done when** I've used it at the gym for a week and nothing I logged went missing. The next job after that is designing it properly, before any new features.

## What's in it

- Sign in with Google or an email code
- Pick a ready-made plan, build your own workout, or just start lifting
- Log one exercise and one set at a time, with last time's numbers, a target and a rest timer
- Swap an exercise halfway through
- See what you did and when
- Works with no signal

## What's not in it

Planning the week, boxing days, moving missed workouts, anything with AI, charts, sharing, and importing from other apps.

## The screens

The wireframes are in [Figma](https://www.figma.com/design/2gPPbIQ1b2EV5V8iWDVOuK), numbered the same way. They show where things go and what they say. The words are a good starting point and can change.

### 1. Get in

| Screen | What it does |
| --- | --- |
| 1.1 Sign in | One line on what it is, "Continue with Google", "Continue with email" |
| 1.2 Your email | Email box and "Send me a code". There's no password |
| 1.3 The code | Six numbers. It signs you in when the last one's in, so there's no button. "Send it again" |
| 1.4 First time in | Three ways to start, with ready-made plans first: "Use a ready-made plan", "Build my own workout", "Just start lifting". You only see it once |

### 2. Pick a workout

| Screen | What it does |
| --- | --- |
| 2.1 Your workouts | "Next up" at the top with a Start button. It's whichever workout you've gone longest without. The rest are listed under it, then "New workout" and "Empty workout" |
| 2.2 A workout | The exercises with sets, reps and weight. Start, or Edit. Tapping Start on 2.1 skips this |
| 2.3 Build or change one | Name, exercises you can drag into order, "Add an exercise", delete. The same screen for new and existing |
| 2.4 Pick an exercise | Search, and filters for legs, push, pull, fast and core. Each row says the main muscle and the kit |
| 2.5 Ready-made plans | Filter by days a week and what you're after. From `data/plans.json` |
| 2.6 A plan | Its workouts, and "Add to my workouts", which copies them so you can change them |
| 2.7 Change sets and reps | Sets, rest, lowest and highest reps, or take it out |

### 3. Do it

| Screen | What it does |
| --- | --- |
| 3.1 Log a set | The exercise, the target and what you got last time. Weight and reps start on the target, so if you hit it you only tap once. Tap a number to type it |
| 3.2 Resting | The rest timer is in the middle. What you just logged is under it, and you can change the reps while you rest. The button says "I've done set 2" |
| 3.3 See all | Opens over the workout. Every exercise with how far you've got. Tap one to jump to it. "Finish now" |
| 3.4 Change this | Up to three swaps from the exercise list (some have fewer, and three have none), "Something else", "Skip it today", and a switch for "Do this every time" |
| 3.5 Type a weight | A number pad. It opens when you tap a number, and the first time you do a new exercise |
| 3.6 Finished | What you did, "Fix" on each row, and which weights go up next time |

### 4. Look back

| Screen | What it does |
| --- | --- |
| 4.1 History | Workouts by week, newest first |
| 4.2 One workout | Every set, "Fix", "Do this one again", delete |
| 4.3 Account | Email, kg, rest timer, sound, download my training, sign out, delete my account |

### 5. Empty, or something's gone wrong

| Screen | What it does |
| --- | --- |
| 5.1, 5.2 Nothing yet | One line and what to do next |
| 5.3 No signal | The same as 3.1 with one quiet line at the top. Nothing stops working |
| 5.4 You didn't finish | "Carry on", "Save what I did" or "Throw it away" |
| 5.5 Not saved online yet | Says what's still on your phone, and not to sign out until it's sent |

## How the target is worked out

This goes in `packages/rules`, with a test for each row. Reps go up first, then weight.

Take the heaviest weight from the last time you did the exercise.

| Last time | Next time |
| --- | --- |
| Never done it | Ask for a weight, and aim for the lowest number of reps |
| Every set at that weight, and every set hit the highest reps | Go up by `stepKg`, and aim for the lowest reps |
| Anything else | The same weight. Add one rep to the first of the sets with the fewest reps |

With a range of 5 to 8 and three sets:

| Last time | Target |
| --- | --- |
| 60 kg: 8, 8, 7 | 60 kg: 8, 8, 8 |
| 60 kg: 8, 8, 8 | 62.5 kg: 5, 5, 5 |
| Bodyweight: 7, 6, 6 | Bodyweight: 7, 7, 6 |

- For `load: "added"` (like pull-ups), the weight is what you've added, starting at 0.
- For `load: "bodyweight"` and `"band"`, only the reps go up. They stop at the highest number.
- For exercises in seconds, go up 5 seconds at a time instead of one rep, and stop at the highest number.
- For the `fast` and `core` groups, the weight never goes up by itself. Reps and seconds still can.
- If you used different weights, count the lighter sets, and any you skipped, as the lowest number of reps.
- It never lowers a weight by itself. You can always change any number.

## Still to decide

Ask me about each one when we plan the issue it's in, not before.

| Question | Decide it in |
| --- | --- |
| Every workout saves the day it was meant to happen, but there's no planning yet. What does it save until there is? | Saving on the phone |
| What sends the sign-in codes? Better Auth makes the code, but something has to email it. I'm leaning towards Resend | Accounts |
| The privacy notice and terms, because other people will have accounts | Accounts, before anyone else signs up |
| Can you add an exercise that isn't in the list? | Building your own workout |
| Is pounds in the first version, or just kg? Until then it's just kg | The account page |
