# Proposal

## Why

Opening the tuner always starts the microphone, so someone who only wants a note gets a permission prompt and an active mic.
The overlay should work as a plain pitch pipe, with tuning available to those who want it.

## What Changes

- The overlay opens as a pitch pipe with the microphone off. Nothing asks for permission until the user turns the mic on.
- A round mic button in the bottom right corner of the panel, beside the wheel, turns the mic on and off.
- The app remembers whether the mic was left on or off, and opens the overlay that way next time.
- If the mic is blocked or unavailable, the panel says so and the pitch pipe keeps working.
- The center of the wheel shows the name of the note being held. Today it is blank.
- A sung accidental is named the way its wedge is, e.g. `Bb` instead of `A#`, so held and sung notes match.
- On phones too narrow for the large panel, it shrinks to fit instead of running off the screen.
- The tab bar control is renamed from "Tuner" to "Pitch pipe" and uses the pitch pipe icon from the starting pitch button.

People who already use the tuner will find the mic off after updating, and need to turn it on once.

## Capabilities

### New Capabilities

- `tuner/microphone`: turning the microphone on and off, its first-time default, how the choice is remembered, and what happens when the microphone can't be used.

### Modified Capabilities

- `tuner/overlay`: opening the overlay no longer always starts the microphone, and the panel gains a mic button.
- `tuner/pitch-wheel`: the center shows the names of held notes, and names sung notes the same way.
- `tuner/panel-size`: the large panel never exceeds the screen width.
- `menu/tab-bar`: the third slot is labeled "Pitch pipe" with a pitch pipe icon.

## Impact

- **Code:** `src/Tuner.tsx`, `src/TabBar.tsx`, `src/StartingPitch.tsx` (its icon moves to a shared file), and a new `src/cache/tunerMic.ts`.
- **Storage:** one new `localStorage` key for the mic setting.
- **Docs:** `README.md` and `CLAUDE.md`.
- **Dependencies:** none.
- **Unchanged:** pitch detection, the tones, the starting pitch button's behavior, and the overlay's placement.
