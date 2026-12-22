# Design

## Context

See `proposal.md` for the motivation.

`src/Tuner.tsx` holds the panel, the wheel and the whole mic pipeline. It mounts when the overlay opens, and an effect calls `start()` straight away; unmounting calls `stop()`. Tones come from `src/tuner/tone.ts`, which has its own audio context and doesn't depend on the mic.

The wheel is a 240px circle in a square area, so the corners are empty. The panel scales as a whole with a CSS transform (1.4 when large).

## Goals / Non-Goals

**Goals:**
- Tie the mic's lifetime to one on/off state inside the overlay.
- Leave the detection and smoothing code as it is.

**Non-Goals:**
- Renaming `Tuner` in code, file names or spec paths. Only what the user sees changes.
- Handling a mic that is unplugged or revoked while listening, which isn't handled today either.

## Decisions

### One `micOn` state drives the existing effect
`Tuner` gets a `micOn` state, initialized from storage. The current start/stop effect depends on it: when on, it starts, and its cleanup stops. Turning off also clears the displayed pitch.

`start()` already checks for cancellation after permission is granted. Its error path needs the same check, so that a prompt answered after closing or turning off can't change state.

*Alternative:* keep the stream open and ignore it while off. Rejected because the browser would still show the mic in use.

### Button state changes at once, storage changes on success
Tapping sets `micOn` immediately, so the button responds while the permission prompt is open. "On" is saved once the stream starts, and "off" is saved when tapped. On failure, `micOn` returns to off and the message is set, with nothing saved.

*Alternative:* save "on" when tapped. Rejected because a denied prompt would then cause an error on every later open.

### Storage follows `tagsView.ts`
A new `src/cache/tunerMic.ts` has a getter and a setter over one `localStorage` key, with failures falling back to off. No migration: a missing key means off, for existing users too.

*Alternative:* check the browser's permission state to keep the mic on for existing users. Rejected because it isn't dependable in every browser, and it would make the default harder to explain.

### Mic button is an HTML button over the wheel's corner
The wheel gets a relatively positioned wrapper, with a 44px round button in its bottom right corner, about 2px outside the wheel's box. At that size and position it clears the ring. Anchoring to the wheel, not the panel, keeps it in place when a message appears below. It scales with the panel.

It uses Lucide's `Mic` and `MicOff` icons, `aria-pressed`, and the fixed name "Show tuning".

*Alternatives,* all tried in the mockup: the title bar (too small a target), the wheel's center (unclear how to turn it off), a two-mode switch (taller panel), and the app menu (slow to reach).

### Held names come from the wheel's own state
`PitchWheel` already tracks the active notes in `activeNoteIdxs`. The center shows their names in wheel order, using `primaryNoteName()` in `src/notes.ts`, which the detected note also uses. The font size steps down for two notes, and again for three or more, wrapping onto more lines if needed.

### Shared pitch pipe icon
`PitchPipeIcon` moves from `StartingPitch.tsx` to its own file and takes a size and stroke width, so the tab bar can thicken it when open like the other icons.

### Keep the panel clear of the tab bar when a message appears
The panel is clamped only when its position or size changes. The message makes it taller, so the clamp effect also depends on the message.

### Large panel is capped to the viewport width
The large scale is the smaller of 1.4 and the viewport width divided by the panel's width, updated on resize.

*Alternative:* open the small panel on narrow screens. Rejected because enlarging it would still run off the screen.

## Risks / Trade-offs

- [Existing tuner users may think tuning is gone] → The mic button is always visible and named "Show tuning". Mention it in the release notes.
- ["Pitch pipe" doesn't say the app can tune] → Accepted. The mic button carries that.
- [If the mic is remembered as on and later blocked, the message appears on every open] → Same as today, and the pitch pipe still works. Keeping the choice means tuning returns once the mic is allowed again.
- [The button sits close to the ring, where a glide may pass] → A glide captures the pointer when it starts on a wedge, so it can't press the button.
