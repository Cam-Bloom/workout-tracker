# How it looks

Dark, with warm light on the rim of a weight plate and glass that bends the light behind it. This is a rough version to build the MVP with. I'm designing it properly in Figma straight after, once I've used it at the gym, and a lot will change.

So keep the screens simple and don't spend long on polish. Build everything from the tokens and the primitives, because then the new design is mostly a change to those.

The light and the glass get their own issue, after logging works. Until then `Pane` is plain and dark, so adding them later shouldn't change the screens.

![Three example screens](../design/example-screens.webp)

- `design/screens.html` is those three screens working. Open it on a phone.
- `design/tokens.css` has the colours, type, spacing and radius as Tailwind theme values.
- `design/light.js` draws the light and the glass together with WebGL. It's done that way because Safari on an iPhone can't bend what's behind an element with CSS. Any element with `data-glass="bend,frost,lightAngle"` becomes a pane.

## What to keep

- The light stays in the background, and there's one main pane on each screen.
- Orange is for the one main button and the light. Text on it is dark.
- Numbers are the biggest thing on the logging and resting screens. You should be able to read them from the floor.
- The main button is at the bottom, big, and in the same place while you log and rest.
- When you're resting, the lit part of the ring is the time that's left.
- Text is at least 4.5:1 against what's behind it, wherever the light is.
- Touch targets are at least 48 px. People tap these between sets, with one hand.
- With reduced motion on, nothing moves. With high contrast or reduced transparency on, or no WebGL, panes are plain and dark.

## What you can change

Anything about how it looks. The Figma file and the screens above are a rough guide, so if research or Mobbin points to something better, build that, even if the colours, the type, the glass or the whole design system changes. Look at how other apps do a screen with Mobbin first. Take ideas, not designs.

Put a before and after in the pull request, and say why it's better. What the app does stays as it is in `mvp.md`: one tap to log a set you hit, and nothing you logged goes missing.

## Not tested yet

It's only been run in Chrome at three phone sizes. Try it on a real iPhone early, and check it doesn't make the phone hot or slow. If it does, draw the light once and only redraw it when something changes.
