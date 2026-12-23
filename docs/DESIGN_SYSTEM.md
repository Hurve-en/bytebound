# Bytebound design system

Open [the live reference](http://localhost:5173/design-system) after running `npm run dev`, or choose **Settings → Design system** in the game. The reference opens separately so you can compare a screen with the guide without leaving an exercise. Its theme, motion switch and sample results are local to the preview.

## Visual hierarchy

Make the exercise easy to read before adding rewards. Keep instructions on a light or dark paper surface, code on a navy panel, and the main action in mint. Use the pixel skyline, Byte and gold accents for identity and milestones. Keep decorative art outside the typing area.

## Challenge navigation

Use the pixel envelope on Byte and the coin icon in practice for the same wallet dialog. Highlight the next active day, distinguish coins from XP and itemize the parcel separately on receipts. Respect reduced motion.

Show each subject once in Courses. Difficulty belongs inside practice. Keep the Python and API topic picker and ten numbered steps visible when switching between core and challenge problems. Pair each colored square with a difficulty name and expose the selected filter through aria-pressed. Display XP before the editor. Group JavaScript and SQL into sets of ten with named topics, a solved count and collapsible notes. Preserve local numbering when filtering. Use a numbered grid on desktop and one labeled native problem selector at 540px or narrower. See [challenge styles](../src/labs/challenges.css).

## Meet Byte

Keep **Byte**, **Courses** and **My Plan** in one responsive header. Use a [native modal](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) for the course list with a close control, Escape and completion counts. Practice shares the game bar, numbered exercise controls and a dark editor. Center the larger Byte over one live speech bubble and one composer. Remove preset responses, mirrored input and saved-plan banners. Wave, think, tilt, nod or cheer with each turn. Respect reduced motion, scenery, mute and volume. Follow [Web Audio guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) and start sound on interaction. Scope the transparent Python editor overlay to avoid hiding other inputs.

Render each response once in a polite live region. Reveal individual words visually with punctuation pauses. The skip button reveals the rest. Disable the reveal for reduced motion or disabled scenery. Pair speech with a moving mouth, blinks and mood-specific facial details. The composer stays visible when review becomes available.

My Plan leads with the goal and cadence. A dark panel names the next exercise, explains the recommendation and offers practice or coaching. The ordered path uses counts and text labels in addition to color. Keep edit near the schedule and delete at the end.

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

1. For a change shared across screens, update the relevant token in [game.css](../src/styles/game.css) or artwork in [PixelArt.tsx](../src/components/PixelArt.tsx).
2. If a shared pattern changes, update the [reference](../src/DesignSystem.tsx) and this guide. Adjust [reference styles](../src/DesignSystem.module.css) when needed. Keep screen-specific fixes scoped to the affected component. Avoid global selectors for guide-only styling.
3. Check both themes and the real practice screen. Verify the reference without loading Python or writing player progress.
4. Run `npm run verify`. The [route test](../tests/e2e/design-system.spec.ts) covers the interactive examples and mobile deep links.

## Byte chat controls

Center the send glyph on both axes. Keep navigation arrows aligned with their labels. The expanding composer sends on Enter and inserts a newline on Shift+Enter. Preserve input composition. Keep examples in a separate code block. Brief robot chirps accompany speech and respect mute and volume. All feedback remains readable without audio. The [chat browser test](../tests/e2e/polish.spec.ts) checks the send icon at 375 and 1160 CSS pixels. Check other arrows, sound and focus separately in the running app.

## Dropdowns and practice feedback

Use a single 16 px chevron centered vertically with a 12 px right inset and 40 px end padding. Settings, topic and plan selects retain native keyboard behavior. Forced colors restore the system arrow. The mastery button rotates its chevron when expanded. Test long options, hover, both themes and narrow screens. See [MDN on appearance](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance).

For completed exercises, hide the hidden-answer bonus offer and show practice feedback instead of an XP gain. Correct replays still receive visual feedback.


## Clarification copy

Keep a clarification in the existing speech bubble. Ask one focused question. If the learner is still unsure, offer a short example they can type. Reserve the code panel for an actual example and remove it when the topic changes.

## Pixel home

Keep the 192 × 160 scene crisp with nearest-neighbor scaling. Pair canvas interactions with labeled buttons in Furniture or Places. Reserve status space so the scene stays still during movement. Honor reduced motion and master sound. Keep Resume coding visible in both scenes.

## Furnishings

Use the same sprites and logical tile coordinates in previews and live rooms. Pair preview color with a cross and text for invalid positions. Show the price and remaining balance before confirmation. Keep ownership, placement and storage distinct in the inventory.

After closing the shop, focus the room canvas so keyboard navigation resumes. Match touch priority to the topmost visible furnishing, including where starter sprites extend into another tile.
