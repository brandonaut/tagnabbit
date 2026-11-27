# Design

## Context

Colors are CSS custom properties in `src/index.css`: dark values by default, overridden under `prefers-color-scheme: light`. Most components already read them. The exceptions are `#10141e` used as text on accent fills (in `SettingsDrawer`, `TagPage`, `SearchPage` and `PWABadge`) and the blue `rgba` behind `<mark>`.

## Goals / Non-Goals

**Goals:**
- Drive every themed color from tokens.

**Non-Goals:**
- A manual light/dark toggle.
- Layout, typography or component restyling beyond what legibility needs.

## Decisions

### Token values

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#0d1a33` | `#f5f3ee` |
| `--bg-surface` | `#14284b` | `#ffffff` |
| `--text` | `#e6ebf5` | `#14284b` |
| `--text-muted` | `#9aa8c4` | `#56627a` |
| `--accent` | `#c9a15a` | `#14284b` |
| `--on-accent` (new) | `#0d1a33` | `#ffffff` |
| `--border` | `rgba(154, 168, 196, 0.2)` | `rgba(20, 40, 75, 0.12)` |
| `--highlight` (new) | `rgba(201, 161, 90, 0.35)` | `rgba(201, 161, 90, 0.35)` |

`--note-text-on-active` becomes `#0d1a33`. The `--note-l-*` and `--note-c-*` tokens stay.

Contrast: gold is 7.2:1 on the dark background and 6.1:1 on surfaces; navy is 13.2:1 on off-white; secondary text is at least 5:1 in both schemes. Logo gold is not used as a light mode accent because it reaches only 2.4:1 on white.

### An `--on-accent` token replaces hardcoded button text

A single hardcoded dark color would be unreadable on a navy accent.

### Gold highlight, separate from the accent

An accent-derived tint would be a faint gray-blue in light mode. Gold stays visible in both.

### Underlines and weight carry state

Light mode's accent equals its text color. Underline `a` globally, opting out the button-styled "What's new" link in `PWABadge`. The active tab and open tuner button get a heavier icon stroke and label weight. Alternative: lighten secondary text to widen the color gap. Rejected: it would drop below 4.5:1.

The active playlist track already has an accent bar on its left edge, so it needs no change.

## Risks / Trade-offs

- [Light mode accent-colored controls may read as ordinary text] -> Underlines and weight above; check each screen in light mode.
- [Gold accent sits near the yellow "slightly out of tune" color] -> Accuracy colors only appear in the tuner readout and arc; check them against the navy panel.
- [Pale note wedges and accuracy colors were chosen against the old backgrounds] -> Check the tuner in both schemes; hues stay as their spec requires.
