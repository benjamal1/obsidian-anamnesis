---
name: adhd-design
description: Enforce ADHD-friendly and cognitive accessibility (W3C COGA and WCAG 2.2) UI/UX design standards. Use when designing, building, reviewing, or auditing app interfaces, web pages, forms, dashboards, components, or user flows to reduce cognitive load, minimize distractions, support working memory, prevent impulsive errors, and improve focus.
---
# ADHD Design

Enforce evidence-based cognitive accessibility standards grounded in W3C COGA (*Making Content Usable for People with Cognitive and Learning Disabilities*) and WCAG 2.2 when designing, coding, or auditing user interfaces.

This skill uses progressive disclosure. Keep this file as your core operating manual, and read only the specific reference or example files needed for the task at hand.

## Reference & Example Map

Load the relevant supporting files before executing complex tasks:

| File | When to Read |
| :--- | :--- |
| `references/w3c-coga-patterns.md` | Designing flows, copy, navigation, or explaining *why* a UX pattern affects ADHD executive functions |
| `references/wcag-22-cognitive-map.md` | Verifying exact WCAG 2.2 A/AA/AAA compliance, ARIA/HTML semantics, target sizes, focus, or auth rules |
| `references/audit-checklist.md` | Auditing or reviewing existing code, wireframes, or screenshots (includes severity rubric and code-grep checks) |
| `references/design-tokens-and-css.md` | Writing CSS, Tailwind, or design system tokens (motion safety, calm palettes, spacing, focus rings, Focus Mode) |
| `examples/form-before-after.md` | Building or refactoring forms, onboarding, checkout, or auth screens |
| `examples/dashboard-focus-mode.md` | Building or refactoring dashboards, workspaces, notifications, or destructive-action undo flows |
| `examples/audit-report-sample.md` | Formatting a structured ADHD accessibility audit report |

## Core Enforcement Pillars

Apply these 6 pillars to every UI task.

1. **Attention and Distraction Control**
   - Never autoplay media, animated carousels, or looping decorative animations. Respect `prefers-reduced-motion` and expose pause/stop controls.
   - Eliminate mid-task interruptions (timed pop-ups, newsletter modals, unsolicited chat widgets).
   - Establish one unmistakable primary action (CTA) per view. Batch non-urgent notifications instead of stacking red badge counters.

2. **Cognitive Load and Task Chunking**
   - Use progressive disclosure: limit forms to 3-5 fields per step with a visible progress indicator (e.g., "Step 2 of 4").
   - Make text scannable: 2-3 lines max per paragraph, `max-width: 65ch`, descriptive headings, bulleted lists, left-aligned text (never justified).
   - Use plain language and concrete action verbs on buttons ("Save draft" instead of "Submit").

3. **Working Memory and Orientation**
   - Keep context visible: descriptive `<h1>`, consistent navigation, active state indicators, and linked breadcrumbs.
   - Persist drafts and form inputs automatically (autosave) so refreshes or timeouts never lose work.
   - Never use placeholder text as a substitute for persistent `<label>` elements, and never hide required format rules in hover-only tooltips.
   - Support password managers, paste in password fields, and passwordless/biometric auth. Never force re-entering data already provided in the same flow.

4. **Impulsivity and Error Recovery**
   - Pair destructive actions with either a clear confirmation step or a generous Undo toast (5-8 seconds minimum).
   - Write actionable inline error messages stating what happened and how to fix it. Never rely on color alone.
   - Normalize flexible input formats automatically (spaces, hyphens, parentheses in phone numbers, postal codes, or cards).
   - Enforce generous tap targets (44x44px recommended, 24x24px WCAG 2.2 minimum) with clear spacing.

5. **Time Blindness and Predictability**
   - Avoid arbitrary session timeouts; when security requires one, warn early and allow one-click extension without data loss.
   - Keep help triggers in the exact same relative location across all screens.
   - Keep keyboard focus high-contrast and never obscured behind sticky headers or banners (`scroll-margin-top`).

6. **User Control and Personalization**
   - Provide a "Focus Mode" or minimal view toggle on dense workspaces, dashboards, and editors.
   - Support dark mode, `rem`/`em` typography scaling up to 200% without horizontal scroll, and low-glare contrast palettes.

## Workflows

### Mode A: Designing or Generating UI Code

1. Identify the single primary user task for the screen and isolate one primary CTA.
2. Load `references/design-tokens-and-css.md` and the closest matching example in `examples/` (`form-before-after.md` or `dashboard-focus-mode.md`).
3. Build ADHD-friendly defaults directly into the code:
   - Progressive disclosure if >5 fields or options exist
   - Persistent visible `<label>` and hint text + `autocomplete` attributes
   - `prefers-reduced-motion` media query and visible `:focus-visible` rings
   - Forgiving input parsing, autosave state, and Undo or confirmation for destructive actions
4. Verify against `references/wcag-22-cognitive-map.md` for target size, focus visibility, contrast, and auth rules.
5. After delivering the code, briefly list the key ADHD accessibility decisions built in so the user can verify them.

### Mode B: Auditing Existing UI (Code, Spec, or Screenshot)

1. Load `references/audit-checklist.md` and `examples/audit-report-sample.md`.
2. If auditing source code, run the code-grep heuristic checks in `references/audit-checklist.md` first to catch mechanical violations fast.
3. Evaluate the UI across all 6 Core Enforcement Pillars and cite the relevant W3C COGA pattern or WCAG 2.2 criterion from `references/`.
4. Group findings strictly by severity:
   - **Critical (P0):** Blocks focus, triggers overwhelm/abandonment, or causes irreversible data loss.
   - **High (P1):** Unnecessary cognitive load, working-memory traps, or high impulsive-error risk.
   - **Medium (P2):** Visual comfort, time awareness, and personalization gaps.
5. Provide a concrete fix (or before/after code diff) for every finding.

## Gotchas

- **Minimalist does not mean cryptic:** Icon-only toolbars without visible text labels increase working memory load. Pair icons with short text labels unless universally understood (e.g., close `X`, search magnifier).
- **Do not over-gamify:** Loud confetti bursts, punitive streak-loss warnings, or pulsing badges add sensory noise and trigger rejection sensitivity. Keep positive feedback brief, calm, and optional.
- **Avoid jarring auto-focus:** Do not unexpectedly jump keyboard focus across the page while the user is scanning or typing.
- **Check contrast without harsh glare:** Pure `#000000` on `#FFFFFF` can cause visual stress/halation; prefer deep charcoal (`#1A1D21`) on soft off-white (`#FAF9F6`) while maintaining >= 4.5:1 contrast.
