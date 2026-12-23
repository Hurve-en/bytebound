# Phase 3 · Coins and daily parcels

**Complete · December 21, 2026**

Open the envelope on Byte's welcome screen or the coin counter during practice. The wallet shows your balance, lifetime XP, the next parcel and your last 20 receipts. Opening it never claims a reward. Use earned coins in the [Home shop](PHASE_5.md). Ask Byte “How do I earn coins?” for a reminder.

## What earns coins

| First clear | Without the answer | After revealing the answer |
| --- | ---: | ---: |
| Regular Python or API lesson, Easy challenge | 10 | 5 |
| Medium | 20 | 10 |
| Hard | 40 | 20 |
| Extreme | 80 | 40 |
| Nightmare | 160 | 80 |

A scheduled regular review completed from memory earns 2 coins once per due date. Immediate replays and transfer variations earn no additional exercise payout. Predict and bosses keep their XP rules and have no base coins. A boss counts as coding for the parcel. Predictions, failed submissions, signing in and reading solutions do not.

## One delivery per active date

| Active day | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Coins | 10 | 15 | 15 | 20 | 20 | 25 | 35 |
| XP | 5 | 5 | 10 | 10 | 10 | 15 | 15 |

The first successful coding submission of a new local date earns the next parcel, including when practicing an older exercise. Gaps leave the sequence unchanged. After seven active dates you have earned 140 parcel coins and 70 parcel XP. The next active date starts at Day 1.

For example, a first Easy challenge solved independently earns 10 coins and 20 XP. The Day 1 parcel adds 10 coins and 5 XP. The wallet displays 20 coins and 25 XP. Repeating it immediately changes neither balance.

## Save and recovery

- The [model](../src/wallet/model.ts) checks first-clear and scheduled review keys separately from receipt history. Dropping the oldest receipt does not erase credit. Dates at or before the latest delivery cannot advance the cycle.
- A single [IndexedDB write](../src/storage/progress.ts) stores progress, XP, wallet and any signed-in attempt. The app rolls back unpaid progress on failure. [Dexie transactions](https://dexie.org/docs/Dexie/Dexie.transaction()) provide the database boundary.
- Old saves start at zero coins. A restored backup replaces the snapshot, including its wallet. Balances are never added together. The browser clock and local save are trusted. There is no shared server ledger or cross-device reconciliation. Restoring an older snapshot rolls back its payment history too.
- [Unit tests](../tests/unit/wallet.test.ts) cover guided payouts, day seven, missed dates, review keys, history eviction and imports. [Browser checks](../tests/e2e/wallet.spec.ts) use the [Playwright clock](https://playwright.dev/docs/clock) and interrupted IndexedDB writes. [Stale-tab checks](../tests/e2e/challenges.spec.ts) verify failed saves leave no receipt.

## Acceptance checks

- [x] 177 unit tests passed, including out-of-range parcel days and the [Postgres wallet round trip](../tests/unit/cloud.test.ts). Type checking, classifier check and production build passed.
- [x] 78 browser tests passed in one two-worker run across Chromium, Firefox and WebKit. Both regular and challenge flows recovered from aborted writes with one payout after retry.
- [x] Verified live backup with temporary accounts. After offline practice and reconnect, a second browser profile restored 20 coins, 25 XP, one receipt, the next parcel at Day 2 and the saved draft. Duplicate attempt submission, stale upload and other-account reads did not change the result. Removed both players and verified cleanup.
- [x] Confirmed that missed dates preserve the sequence and that opening the receipt again pays nothing.
