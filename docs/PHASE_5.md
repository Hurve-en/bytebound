# Phase 5 · Furnishings and the reading nook

**In review** · Open **Home → Shop**. You can browse and preview with a zero balance. Earn coins from practice and daily parcels. No subscription or real-money purchase is involved.

## Decorate

1. Select a piece. Tap a tile in the preview or focus the preview and use arrow keys. The outline marks the footprint. A red cross and a message explain invalid positions. Rotate the bench to change its footprint.
2. Check the remaining balance. **Buy & place** asks for confirmation. Cancel to keep the balance unchanged.
3. Use **Inventory** to move a piece, store it or place it again for free. **Undo** restores a previous layout during this visit, up to 20 changes. Undoing the first placement puts the item in storage. Ownership and charges stay in place.
4. Return home and use the piece by tapping it or choosing its name under **Furniture**.

| Piece | Tiles | Coins | Interaction |
| --- | --- | ---: | --- |
| Firefly lamp | 1 × 1 | 40 | Switch the jar light on or off |
| Brass fern | 1 × 1 | 60 | Water the plant to reveal flowers |
| Reading bench | 2 × 1 or 1 × 2 | 80 | Sit or stand |
| Memory aquarium | 3 × 1 | 150 | Toggle the light while the fish swim |

Each piece can be owned once. Starter fixtures stay in place. Only purchased furniture can be rearranged. Additional collections, further expansions and topic-based fish are future work.

## Expand

At level 3 with 300 coins, choose **Expand**. Compare **Interior** and **Exterior**. Confirm to add a separate 4 × 4 room and a bay window with a flower box. Use the left doorway or **Furniture → Reading nook**. Return by the steps or select **Cottage**. Switch rooms in the placement preview to transfer furniture at no cost.

## Implementation and review

- [Orders](../src/home/orders.ts) validate ownership, price, level and destination. The wallet stores a unique list of purchases. The save must balance earned coins against remaining coins plus catalog costs. Existing prices need a migration before they change.
- The [progress store](../src/storage/progress.ts) writes the wallet and layout in one snapshot using a [Dexie transaction](https://dexie.org/docs/Dexie/Dexie.transaction%28%29). The UI applies that snapshot after success. A failed write leaves ownership unchanged. Browser-local progress is trusted and has no real-money value.
- [Placement checks](../src/home/placement.ts) reserve both entrances and check reachable tiles and interaction paths. The nook uses its own local coordinates. The same [Canvas 2D caching approach](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) as the cottage keeps both rooms in the offline build.
- [Browser tests](../tests/e2e/shop.spec.ts) use an isolated funded save, then exercise cancellation, purchase, undo, expansion, room transfer, reload and interrupted writes. [Wallet tests](../tests/unit/home-wallet.test.ts) and [placement tests](../tests/unit/placement.test.ts) cover old saves, limits, collisions and ownership.

## Verification

The production build, classifier check, 193 unit tests and 93 browser tests passed on December 22, 2026. The browser suite covered Chromium, Firefox and WebKit. An additional Chromium check verified stale-tab rejection, offline expansion, blocked placement and insufficient funds. Device sizes were emulated. See the follow-up review below for cloud and device results.


### December 23 review

- **Live backup passed.** An isolated player purchased the reading nook and lamp, placed the lamp in the nook and uploaded a backup. Another browser profile restored it, reloaded, retained 140 of 480 coins and entered the purchased room. Stale backup writes were rejected. A second player could not read the first player's saved data. Both temporary accounts were deleted and their save and attempt rows were verified absent.
- **Shop review.** Fixed touch priority beside starter furniture, undo changing a lamp setting and lost keyboard focus when exiting Shop. Emulated touch checks covered purchases and movement in WebKit and Chromium. At 320 × 600, 360 × 740, 390 × 844 and 800 × 390, the shop had no horizontal overflow or clipped button labels.
- **Physical phone check open.** No connected phone was available. On hardware, record device, browser and refresh rate. Check touch movement through both rooms with a furnished layout, rotate a bench, preview both expansion views and return to coding. Measure frame times during movement separately from idle time.
- **Regression checks passed.** The classifier, production build, 194 unit tests and 96 browser tests passed. After fixing focus, the final build passed all 21 Home and Shop checks across Chromium, Firefox and WebKit. These suites overlap.
- **Emulated movement.** Chromium at 4× CPU throttling with a 360 × 740 viewport reported 60 animation callbacks per second and 17 ms at the 95th percentile in three isolated 3.8-second walks. The same check under concurrent regression load reported 26 callbacks per second and 150 ms at the 95th percentile. This measures browser callback timing, not physical display frames.
