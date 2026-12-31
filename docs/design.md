# How it looks

White means lift. Amber means rest. You can tell which from across the room, before you can read a number.

It's flat: big narrow numbers, thick lines between things, and one black button. There's no glass, no shadows and no cards. If your phone's in dark mode, lifting is near-black instead of white. Resting is the same amber, so it always means the same thing.

This is a rough version to build the MVP with. I'm designing it properly in Figma straight after, once I've used it at the gym, and a lot will change. So keep the screens simple and don't spend long on polish. Build everything from the tokens and the shared pieces, because then the new design is mostly a change to those.

- The tokens are in `apps/web/app/app.css`: the colours, type, spacing and corners.
- `/parts` in the app shows all of them, and every shared piece.
- `design/` is the first look, dark with glass. It isn't used any more. It's there to compare with.

## Why it changed from the first look

- **You couldn't read the next set.** After set 1 you lift with the resting screen showing, and it had the next weight in small text, about 2 mm tall. Now it's big enough to read from the floor.
- **The heaviest weights had the smallest numbers.** "102.5" had to shrink to fit next to the reps. Now they're stacked, and the letters are narrow.
- **Lifting and resting looked alike.** Now the whole screen changes.
- **Bright lights wash out grey on black.** Dark text on a light screen is as easy to read or easier, except in a dark room. That's why it follows your phone's setting.
- **Text over moving light is hard to read,** and drawing it all the time uses battery.

## The icon

The resting screen with an 8 on it: the two ambers and the ink from `app.css`, in the same letters as the big numbers. The 8 is well inside the edges, because Android cuts icons into circles. It's in `apps/web/public`, in the three sizes phones ask for.

## What to keep

- Amber is for resting, and nothing else. The white doesn't show again until the rest is over, or a glance halfway through would say "lift".
- A number stays the same size when it changes, so 100 doesn't shrink when you add 2.5.
- Numbers are the biggest thing on the logging and resting screens. You should be able to read them from the floor, so test with 102.5, not 60.
- The main button is at the bottom, big, and in the same place on every screen.
- Text is at least 4.5:1 against what's behind it. A test checks the tokens. Quiet text (`dim`) is too faint on amber, so never use it there.
- Touch targets are at least 48 px, and bigger for anything you tap between sets. Everything important is a tap. Swiping doesn't work well with sweaty hands.
- With reduced motion on, nothing moves.

## What you can change

Anything about how it looks. The Figma file is a rough guide, so if research or Mobbin points to something better, build that, even if the whole design system changes. Look at how other apps do a screen with Mobbin first. Take ideas, not designs.

Put a before and after in the pull request, and say why it's better. What the app does stays as it is in `mvp.md`: one tap to log a set you hit, and nothing you logged goes missing.

## Not tested yet

It's only been run on a computer, in Chrome and in Safari's engine, at phone sizes. Try it on a real iPhone early, in a bright gym and a dim one.
