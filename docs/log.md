# Log

One line for each pull request. It shows what the checks are good at, what they miss, and what's worth adding next.

| PR | Primitives | The checks caught | I caught | Got through and found later |
| --- | --- | --- | --- | --- |
| #14 | adds the tokens and `Screen` | – | – | On the resting screen, dark mode made the words too pale to read. Found from a picture |
| #23 | adds `useSave`, changes `Screen` | – | – | A double tap added a plan twice. Found by tapping in a real browser, and fixed in #27 and #51 |
| #38 to #41 | changes `Sheet` and `Row`, adds `Field`, `Chip`, `PickExercise` and `SwitchRow` | – | – | Going back after half a swap, extra sets, and swapping every time each lost or miscounted something. Found by the first review, and fixed in #52 to #55 |
| #43 | changes `PickExercise` | – | – | Saving a workout put back an old copy of the parts you hadn't touched. Found by the second review, and fixed in #84 |
| #47 | – | – | – | Long names and big text went off the side, and a keyboard lost its place. Found by the first review, and fixed in #58 and #59 |
| #50 | – | – | – | Fixing two numbers quickly could lose one. Found by the second review, and fixed in #93 |
| #60 to #65 | – | – | – | You were signed out after 90 days even if you used it every day, one person could use up all the emails, and it said a code was sent when it wasn't. Typing the code was fussy too. Found by the second review, and fixed in #85, #91, #92 and #95 |
| #64 | – | A test took longer than its 5 seconds while the computer was busy. Fixed in #77 | – | – |
| #67 and #68 | adds `sendTraining`, `getTraining`, `sendWhatsNew` and `useNewestTraining` | – | – | An old phone could undo what you did on another. Your training could go to someone else's account. If it didn't download, a new phone looked empty. Found by the second review, and fixed in #81, #83, #87 and #88 |
| #71 | adds `useAccountState` | – | – | "Sign in again" could disappear, or stay when it shouldn't. Only Safari's engine did things in the order that showed the first one. Picking the wrong Google account didn't say why it wouldn't work. Fixed in #73, #86 and #90 |
| #72 | – | – | – | A slow answer could put your training back after you'd signed out. Found by the second review, and fixed in #82 |
| #74 | – | – | – | "Download my training" probably never worked in Chrome on Android. Found by the second review, and fixed in #89 |
| #79 | – | – | – | The beep could stay quiet after you'd looked at another app. Found by the second review, and fixed in #94 |

## What it shows so far

- The tests are good at one thing at a time. Nearly everything that got through was two things at once: two taps, two tabs, two phones, or a slow answer. So for anything that saves or sends, ask what happens if it's done twice, or finishes late.
- Reading the code from beginning to end with fresh eyes found more than any of the checks. It's worth doing again before each version.
- Fixes need reading as carefully as features. A third review looked at only the fixes in #81 to #95, and found eight more mistakes. One could still send your training to the wrong account. They were put right in those same pull requests before they were read.
