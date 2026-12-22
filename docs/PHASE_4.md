# Phase 4 · Home

**Pending** · The playable home remains available. Development is paused for future improvements. Merging this version leaves Phase 4 open.

## Visit the cottage

1. Choose **Home** in the header or beside Profile. Wait for any check to finish. If a Sprint is active, choose to keep playing or finish it and restore regular practice.
2. Walk with WASD or arrow keys while the scene has focus. Tap the floor to walk there. Furniture blocks movement.
3. Tap an object to approach and use it, or press E or Space next to it. **Furniture** and **Places** offer the same interactions by name.
4. Sit, rest, change the lamp, water the plant, inspect the shelf or tuck Byte in. Use the front door or **Outside** to explore the garden. Try the porch light, pond and flowers.
5. Use the desk, **Resume coding** or Escape to return. Escape closes an open object list first.

## What carries over

The avatar uses your wardrobe. Your save records the Honey, Mint or Lilac palette, both lights, the plant and Byte’s sleep state. A failed decoration save displays a warning. Position, pose and rain last one visit. Rain starts off, requires master sound and stops on exit. Practice music pauses during the visit.

Home leaves XP, coins and parcels unchanged. Furniture placement, purchases and house expansions are planned for Phase 5.

## Implementation

A [native modal](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) keeps the editor mounted. React owns the controls. Canvas 2D draws two small scenes with [smoothing disabled](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled). A game engine would provide scene management for larger maps but add another runtime and input lifecycle. The current [animation loop](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) and tile grid cover movement and collision without that dependency.

- [Launch](../src/home/launch.js) handles grading, Sprint and save checks and restores focus.
- [Session](../src/home/session.ts) owns actions, audio and the current visit. [Grid](../src/home/grid.ts) maps taps and routes around objects.
- [Unit checks](../tests/unit/home.test.ts) cover navigation, hit areas and saved preferences. [Browser checks](../tests/e2e/home.spec.ts) cover keyboard, touch, offline mode, Sprint and return to practice.

## Review checklist

- [x] Walk, sit, rest, visit Byte and switch between the cottage and garden.
- [x] Change the palette and lighting, then reload to check the saved state.
- [x] Return to a selected Python draft, an offline JavaScript exercise and an unsent chat message.
- [x] Test both Sprint decisions and closing the furniture list with Escape.
- [x] Run all three Home scenarios in Chromium, Firefox and WebKit.
- [ ] Revisit movement smoothness on physical devices.
- [ ] Maintainer review of the artwork, controls and pacing.

## Movement and rest

The avatar sleeps with its head on the pillow and its body under the quilt regardless of approach direction. Walking follows the display callback with elapsed time per tile. Idle scenery updates less often and reduced motion skips unchanged frames. A single reusable 192 × 160 canvas stores the current backdrop in memory. Changing scenes or décor rebuilds it. See [MDN canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas).

A 2.4-second Chromium walking sample counted 52 → 145 avatar paints indoors and 54 → 144 outside. Garden rectangle draws fell from 453,355 to 8,524. The sample recorded no IndexedDB put or localStorage setItem calls during walking. These are canvas call counts from a local browser, not physical device frame rates.
