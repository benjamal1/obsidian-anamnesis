# ADHD Accessibility Audit Checklist & Rubric

Use this checklist when executing **Mode B: Auditing Existing UI**. Inspect code, specs, or screenshots systematically, then output findings grouped by severity (`Critical`, `High`, `Medium`).

---

## Fast Code-Grep Heuristics (Run First on Codebases)

When auditing a frontend repository, scan for these high-signal anti-patterns immediately:

1. **Unprompted Motion & Autoplay**
   - HTML/JSX: `autoPlay`, `autoplay`, `<marquee`, `loop` on `<video>`
   - CSS/Tailwind: `animate-bounce`, `animate-pulse` (outside loading skeletons), `animate-ping`, `animation:.*infinite` without `@media (prefers-reduced-motion: reduce)`
2. **Working Memory & Form Traps**
   - `<input` with `placeholder=` but no associated `<label htmlFor=` / `aria-labelledby`
   - `onPaste` calling `preventDefault()` (blocks password managers - violates WCAG 3.3.8)
   - Forms with >6 visible inputs on a single screen with no step/accordion grouping
   - Missing `autocomplete=` on name, email, phone, address, or OTP inputs
3. **Typography & Visual Overload**
   - `text-align: justify` or Tailwind `text-justify`
   - Body text containers missing a readable measure (`max-width: 60ch` to `75ch` / `max-w-prose`)
   - `outline: none` or `outline-none` without a visible `:focus-visible` ring
4. **Impulsive Error & Focus Hazards**
   - Delete/archive buttons calling mutations directly with no confirmation modal and no Undo toast
   - `position: fixed` or `sticky` headers without `scroll-padding-top` or `scroll-margin-top`
   - Fixed timeout redirects (`setTimeout` logging user out without warning/extension)
   - Icon-only buttons (`<button><Icon /></button>`) lacking visible labels on primary/nav controls

---

## Severity-Ranked Audit Rubric

### Critical (P0) — Blocks Focus, Causes Abandonment, or Loses Data

- [ ] **No autoplaying media or looping animations:** Videos, carousels, and decorative animations do not auto-start; `prefers-reduced-motion` is respected (WCAG 2.2.2, COGA 4.9.1).
- [ ] **No unrequested mid-task interruptions:** No timed newsletter pop-ups, promo overlays, or auto-expanding chat widgets while a user is mid-task (COGA 4.6.1).
- [ ] **No silent data loss:** Forms, editors, and multi-step flows autosave drafts or persist across refresh/back navigation; session timeouts warn early and allow extension (WCAG 2.2.1, COGA 4.5.9).
- [ ] **Destructive actions are protected:** Deleting, cancelling, or charging requires explicit confirmation OR offers an immediate, prominent Undo toast (WCAG 3.3.4, COGA 4.5.5).
- [ ] **Accessible authentication:** Login allows password managers, paste, and show-password toggle; no memory/puzzle CAPTCHAs blocking entry (WCAG 3.3.8, COGA 4.7.1).

### High (P1) — Heavy Cognitive Load, Working-Memory Strain, or Mis-Click Risk

- [ ] **One clear primary action per view:** Primary CTA is visually unmistakable; competing buttons are clearly demoted (COGA 4.3.4).
- [ ] **Progressive disclosure on complex workflows:** Long forms (>5 fields) are chunked into sequential steps with a visible step indicator (`Step 2 of 4`), or secondary options are collapsed (COGA 4.2.4, 4.6.3).
- [ ] **Persistent visible labels & upfront hints:** Every input has a visible `<label>` above it; required formats and rules stay visible while typing (WCAG 3.3.2, COGA 4.5.6).
- [ ] **No redundant entry:** Previously entered data in the same flow is auto-filled or selectable (WCAG 3.3.7).
- [ ] **Actionable, non-shaming error recovery:** Errors appear inline next to the field, explain *how* to fix the issue in plain text, and do not rely on red color alone (WCAG 1.4.1, 3.3.1, 3.3.3).
- [ ] **Forgiving input parsing:** Spaces, dashes, and formatting variations in phone numbers, cards, or codes are normalized automatically (COGA 4.5.8).
- [ ] **Scannable copy & visual hierarchy:** Paragraphs <= 3 lines, left-aligned (never justified), clear headings, `max-width: 65ch`, generous whitespace (COGA 4.4.5, 4.4.6, 4.4.10).
- [ ] **Adequate tap targets & no layout shift:** Controls >= 24x24px (44x44px preferred) with spacing; async elements reserve height to prevent mis-clicks (WCAG 2.5.8, COGA 4.5.1).
- [ ] **Clear orientation:** Descriptive `<h1>`, dynamic page `<title>`, consistent navigation order, and breadcrumbs on nested views (WCAG 2.4.2, 3.2.3, COGA 4.2.1).
- [ ] **Focus visible and unobstructed:** High-contrast `:focus-visible` indicators never hidden behind sticky headers/footers (WCAG 2.4.7, 2.4.11).

### Medium (P2) — Visual Comfort, Time Awareness, and Personalization

- [ ] **Focus / Minimal Mode available:** Dense workspaces, dashboards, or editors offer a toggle to collapse sidebars and secondary widgets (COGA 4.9.3).
- [ ] **Calm notification design:** Non-urgent notifications are batched; no aggressive bright-red counter badges on every nav item (COGA 4.6.1).
- [ ] **Theme & low-glare support:** Dark mode supported; light mode avoids harsh pure-black-on-pure-white glare while keeping >= 4.5:1 contrast (WCAG 1.4.3).
- [ ] **Responsive typography scaling:** Text uses `rem`/`em` and scales cleanly to 200% zoom without horizontal scroll (WCAG 1.4.4, 1.4.10).
- [ ] **Consistent help placement:** Help/support link is in the exact same location on every screen (WCAG 3.2.6, COGA 4.8.5).
- [ ] **Time awareness & upfront expectations:** Full-screen flows do not hide system clocks; multi-step tasks disclose estimated duration and required items upfront (COGA 4.5.3, 4.6.4).
- [ ] **Single-pointer alternatives for drag-and-drop:** Reordering or sliders work with simple clicks/buttons as well as dragging (WCAG 2.5.7).

---

## Standardized Audit Output Format

Always format Mode B audit reports using these exact sections (see `examples/audit-report-sample.md` for a full model):

1. **Audit Summary:** Screen/component name, overall ADHD readiness rating (`Needs Major Rework` / `Usable with Friction` / `Strong`), and count of Critical / High / Medium issues.
2. **Critical Issues (P0)** — numbered list with: *Location*, *Standard Violated* (COGA/WCAG), *ADHD Impact*, and *Concrete Fix / Code Snippet*.
3. **High-Priority Issues (P1)** — same structure.
4. **Medium-Priority Polish (P2)** — same structure.
5. **What Already Works Well** — 2-3 specific strengths to preserve during refactoring.
