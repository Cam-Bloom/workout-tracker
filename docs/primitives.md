# Primitives

The shared pieces. Use these instead of making your own. Fill in the file when each one's built. The parts in Figma will use the same names.

| You need | Use | File |
| --- | --- | --- |
| The big button at the bottom | `MainButton` | |
| Any other button | `Button` | |
| A panel | `Pane`, which is glass, or plain if there's no WebGL | |
| The light behind a screen | `Light` | |
| A row in a list | `Row` | |
| A filter | `Chip` | |
| A number you can change | `Stepper` | |
| A box to type in | `Field` | |
| Something that slides up from the bottom | `Sheet` | |
| The bar at the top | `TopBar` | |
| Workouts and History at the bottom | `Tabs` | |
| Loading, empty or gone wrong | `ScreenState` | |
| What to aim for next | `nextTarget` in `packages/rules` | |
| Reading from the API | One query hook for each thing, in one folder | |
| Saving something you logged | One save function, which writes to the phone first | |

Every pull request says one of these:

- **Uses:** only uses what's in the table.
- **Changes:** changes something in the table.
- **Adds:** adds a row, with a sentence on why nothing here fits.
