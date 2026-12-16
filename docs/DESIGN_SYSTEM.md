# Bytebound design system

Open [the live reference](http://localhost:5173/design-system) after running `npm run dev`, or choose **Settings → Design system** in the game. The reference opens separately so you can compare a screen with the guide without leaving an exercise. Its theme, motion switch and sample results are local to the preview.

## Visual hierarchy

Make the exercise easy to read before adding rewards. Keep instructions on a light or dark paper surface, code on a navy panel, and the main action in mint. Use the pixel skyline, Byte and gold accents for identity and milestones. Keep decorative art outside the typing area.

## [Colors](http://localhost:5173/design-system#colors)

Select a swatch to copy the active theme's hex value. The reference reads computed properties from the document root. [game.css](../src/styles/game.css) contains the base palette, later arcade overrides and `html.dark` values. The table shows the final values.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--ink` | `#142441` | `#080F22` | Outlines, text on mint and gold |
| `--panel` | `#111F38` | `#0C162D` | Editor background |
| `--raised` | `#213759` | `#203455` | Toolbar above code |
| `--muted` | `#486178` | `#B2C5E4` | Secondary information |
| `--mint` | `#65F3BC` | `#65F3BC` | Primary action |
| `--gold` | `#FFD256` | `#FFD256` | XP and rewards |
| `--teal` | `#006556` | `#7CF7D4` | Links and focus on paper |
| `--line` | `#BDD4E4` | `#3A5276` | Dividers |

For text on paper, use `color: var(--bright, var(--ink))` and `background: var(--paper, #fff)`. In dark mode these resolve to `#F2F6FF` and `#162644`. Reserve dark ink on dark surfaces for outlines.

## [Typography](http://localhost:5173/design-system#typography) and [spacing](http://localhost:5173/design-system#spacing)

| Role | Typeface | Size / weight | Example |
| --- | --- | --- | --- |
| Section heading | System UI | 24px / 700 | Variables & types |
| Instruction | System UI | 15px / 400 | Print your name on one line. |
| Code | `var(--mono)` | 15px / 400 | `print("Hello, Byte!")` |

Use Menlo, Consolas and the system monospace fallback for code. Keep the wordmark as artwork. Set related icons and labels 4–8px apart, control groups 12–16px apart and sections 24–32px apart. Keep the editor's line numbers, highlighted text and caret aligned when adjusting font metrics.

## [Controls and feedback](http://localhost:5173/design-system#controls)

| State | Expected behavior |
| --- | --- |
| Ready | Use a verb such as **Run & check**. Keep Enter and the visible action consistent. |
| Checking | Show a text status, guard against duplicate submissions and keep the draft visible. |
| Correct | Confirm the result in words. The guide's +20 XP is illustrative. The game calculates the award. |
| Retry | Name one concrete action, such as “Check the spelling of your variable.” Keep the code editable. |
| Locked | Show a lock, the unlock condition and an accessible disabled state. Preserve the surprise of the outfit. |

Use native buttons for actions and links for navigation. Keep focus visible on both themes. Use `aria-pressed` for toggle buttons and a status region for asynchronous feedback. Never rely on hue, animation or sound alone.

## [Motion](http://localhost:5173/design-system#motion) and layout

Use [shared artwork](../src/components/PixelArt.tsx) for the wordmark, Byte and skyline. Respect reduced motion before playing decorative loops. Pausing motion must leave the controls usable. Keep sound optional and previews separate from scoring.

Check at phone, tablet and desktop widths. Sections must remain reachable by keyboard and fragment link. Let labels wrap before clipping them. A long code line may scroll within the editor. The entire page should fit the viewport.

## Updating the system

1. Change a shared token in [game.css](../src/styles/game.css) or artwork in [PixelArt.tsx](../src/components/PixelArt.tsx).
2. Update the [reference](../src/DesignSystem.tsx), [scoped styles](../src/DesignSystem.module.css) and this file together. Avoid global selectors for guide-only styling.
3. Check both themes and the real practice screen. Verify the reference without loading Python or writing player progress.
4. Run `npm run verify`. The [route test](../tests/e2e/design-system.spec.ts) covers the interactive examples and mobile deep links.
