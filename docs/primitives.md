# Primitives

The shared pieces. Use these instead of making your own. Fill in the file when each one's built. The parts in Figma will use the same names.

| You need | Use | File |
| --- | --- | --- |
| A colour, a size, a space or a corner | The tokens | `apps/web/app/app.css` |
| The layout of a screen | `Screen` | `apps/web/app/parts/Screen.tsx` |
| The big button at the bottom | `MainButton`, or `MainLink` if it goes to another screen | `apps/web/app/parts/buttons.tsx` |
| Any other button | `Button`, or `TextButton` and `TextLink` if it's only words | `apps/web/app/parts/buttons.tsx` |
| Resting | `Screen` with `rest`, which turns it amber | `apps/web/app/parts/Screen.tsx` |
| A row in a list | `Row`, with `to` or `onClick` if you can tap it, and `handle` if you can drag it | `apps/web/app/parts/Row.tsx` |
| A filter | `Chip` | `apps/web/app/parts/Chip.tsx` |
| Something you can turn on or off | `SwitchRow` | `apps/web/app/parts/SwitchRow.tsx` |
| A number you can change | `NumberControl` | `apps/web/app/parts/NumberControl.tsx` |
| A few numbers you can change, in a list | `Stepper` | `apps/web/app/parts/Stepper.tsx` |
| Typing a number | `NumberPad` | `apps/web/app/parts/NumberPad.tsx` |
| A box to type in | `Field` | `apps/web/app/parts/Field.tsx` |
| Picking an exercise from the whole list | `PickExercise` | `apps/web/app/exercises/PickExercise.tsx` |
| Something that slides up from the bottom | `Sheet` | `apps/web/app/parts/Sheet.tsx` |
| Workouts and History | `Tabs` | `apps/web/app/parts/Tabs.tsx` |
| Loading, empty or gone wrong | `ScreenState` | `apps/web/app/parts/ScreenState.tsx` |
| Writing something on screen, like "3 sets of 5 to 8" | The functions in `words.ts` | `apps/web/app/words.ts` |
| A button that saves something | `useSave`. It stops a double tap, and says if it didn't save | `apps/web/app/phone/useSave.ts` |
| Going back from a page where you pick exercises | `useLeaving`. It closes the list first, and can ask before you lose something | `apps/web/app/exercises/useLeaving.ts` |
| The time now, and new IDs | `rightNow` | `apps/web/app/phone/moment.ts` |
| What to aim for next | `nextTarget` in `packages/rules` | `packages/rules/src/nextTarget.ts` |
| Saving or reading anything you made or logged | `saveSession`, `readSessions` and the rest. They use the phone, not the API. To change a workout you're doing, use `useSession` | `apps/web/app/phone/storage.ts` |
| Sending your training to your account | Nothing to do. Anything you save with the functions in `storage.ts` is sent by itself | `apps/web/app/sync/keepSending.ts` |
| Showing what's in your account | Nothing to do. Every page gets the newest by itself, with `useNewestTraining` | `apps/web/app/sync/useNewestTraining.ts` |
| Whether everything's saved online, or if we can't reach your account | `useAccountState` | `apps/web/app/sync/state.ts` |

Every pull request says one of these:

- **Uses:** only uses what's in the table.
- **Changes:** changes something in the table.
- **Adds:** adds a row, with a sentence on why nothing here fits.
