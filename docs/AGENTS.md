# Working on Bytebound

## Communication

For every coding request, first give a short senior engineering brief in plain language. Describe the goal, constraints and expected behavior. Proceed directly unless the user requests planning only. Never claim personal years of experience.

## Before editing

- Check `git status -sb`. Preserve existing edits, staged files, local configuration and the portable game. The maintainer handles commits and pull requests unless explicitly requested.
- Read [README](README.md) for setup and [MEMORY](MEMORY.md) for prior decisions. Use [PRD](PRD.md) for product intent, [RULES](RULES.md) for behavior and [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for UI changes.
- Use Node 24 and the existing npm lockfile. Run `npm ci` on a fresh checkout. Guest practice requires no secrets. Avoid printing `.env` or real user backups.

## Implementation planning

1. Before implementing, outline the steps and how you will verify the result.
2. Inspect the relevant code, tests and project constraints. Research the problem thoroughly online, prioritizing official documentation and primary sources. Link the sources that inform the decision.
3. Present two viable approaches that fit the request. Compare both against the same criteria, including maintainability, performance and compatibility with Bytebound. Recommend one, explain why and proceed unless the user requested planning only.

## Clean code and refactoring

- Prefer concise, readable code with clear names and focused responsibilities. When editing existing code, simplify unnecessary complexity and remove duplication within the scope of the task.
- Aim for 100 lines or fewer per source file where practical. Split larger files when the responsibilities separate naturally. Preserve clarity and behavior over line count. Avoid compressed formatting and unnecessary abstractions just to meet the target.

## Where to work

| Task | Start here | Watch for |
| --- | --- | --- |
| Layout and navigation | `src/main.tsx`, `src/components/` | Existing IDs are consumed by `src/app.js`. |
| Visual language | `src/styles/game.css`, `src/DesignSystem.tsx` | Keep theme examples and shared artwork consistent. |
| Lessons and grading | `src/catalog.ts`, `content/`, `src/runner/` | Preserve stable IDs, variants and the runner boundary. |
| Rewards and scheduling | `src/game/`, `src/app.js` | Keep date inputs testable and avoid awarding twice. |
| Progress and accounts | `src/storage/`, `src/cloud/`, `supabase/migrations/` | Test old saves, offline behavior and account isolation. |

Use TypeScript for new application modules. Migrate existing JavaScript incrementally when changes justify it. Keep animations and audio outside the keystroke render path. Use scoped CSS for new screens. Never hand-edit `dist/`, `node_modules/` or generated `public/runtime/` files.

## Keep documentation current

Every change must include a documentation update in the same change set. Identify affected documents during planning and update each one before handoff, including for fixes and refactors.

- Update [README](README.md) for setup, commands and usage, [PRD](PRD.md) for product requirements, [RULES](RULES.md) for behavior and [DESIGN_SYSTEM](DESIGN_SYSTEM.md) for UI conventions.
- Record lasting technical decisions in [MEMORY](MEMORY.md) and workflow changes in [AGENTS](AGENTS.md). For internal changes, document the relevant implementation detail or verification step in the closest applicable guide.
- Check updated instructions, examples and links against the final changes. List the documents updated in the handoff. Keep unrelated sections and historical archives intact.

## Verification and handoff

1. Run `npm test` for rules, storage and SQL. Run `npm run typecheck` for TypeScript changes.
2. Run `npm run verify` before handing off application changes. It builds before running browser tests. Use local Chrome and keep port 4173 free of unrelated previews.
3. For UI work, check keyboard navigation, phone and desktop widths, dark mode and reduced motion. For docs, follow local links and verify commands against `package.json`.
4. Review the diff and untracked files. Report checks actually run, remaining limitations and any configuration the maintainer must supply. Keep credentials and generated artifacts out of Git.
