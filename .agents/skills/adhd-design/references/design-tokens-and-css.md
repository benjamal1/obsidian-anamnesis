# ADHD-Friendly Design Tokens & CSS Patterns

Drop-in CSS tokens and implementation patterns to bake cognitive accessibility into any web app or component library.

## 1. Calm, Low-Glare Color Tokens

Pure `#000000` on `#FFFFFF` creates high-luminance glare (halation) that accelerates visual fatigue. Use slightly softened surfaces while preserving strong WCAG AA/AAA contrast (>= 7:1 for body text, >= 4.5:1 for secondary text).

```css
:root {
  /* Light mode: warm off-white canvas + deep slate ink */
  --adhd-bg-canvas: #faf9f6;
  --adhd-bg-surface: #ffffff;
  --adhd-bg-subtle: #f1efe9;
  --adhd-border: #d6d3cb;

  --adhd-text-primary: #1c1f24;     /* ~15.5:1 on #faf9f6 */
  --adhd-text-secondary: #4a5058;   /* ~7.6:1 on #faf9f6 */

  /* One clear primary accent; muted secondary tones */
  --adhd-accent: #1d5fd6;           /* ~5.6:1 with white text */
  --adhd-accent-hover: #174eb3;
  --adhd-focus-ring: #1d5fd6;

  /* Semantic feedback: clear without neon panic */
  --adhd-danger-text: #a61d24;
  --adhd-danger-bg: #fdf2f2;
  --adhd-danger-border: #e09b9f;

  --adhd-success-text: #146338;
  --adhd-success-bg: #f1f9f4;

  /* Spacing & readability */
  --adhd-header-height: 64px;
  --adhd-measure: 65ch;
  --adhd-radius: 8px;
  --adhd-target-min: 44px;          /* Exceeds WCAG 2.5.8 24px floor */
}

[data-theme="dark"] {
  --adhd-bg-canvas: #14171c;
  --adhd-bg-surface: #1d2128;
  --adhd-bg-subtle: #262b34;
  --adhd-border: #3a414d;

  --adhd-text-primary: #eceff4;     /* ~14.8:1 on #14171c */
  --adhd-text-secondary: #b5bcc7;   /* ~8.5:1 on #14171c */

  --adhd-accent: #6ea8fe;
  --adhd-accent-hover: #90bdfe;
  --adhd-focus-ring: #8ab8ff;

  --adhd-danger-text: #ff9aa2;
  --adhd-danger-bg: #2e181b;
  --adhd-danger-border: #7a2e36;

  --adhd-success-text: #7ee2a8;
  --adhd-success-bg: #142a1e;
}
```

## 2. Scannable Typography & Line Measure

- Use `rem` so user browser zoom and font-size overrides scale reliably (WCAG 1.4.4).
- Cap prose line length at `60ch-65ch` to prevent users from losing their place when sweeping to the next line.
- Keep text strictly `left`-aligned (never `justify`).

```css
body {
  background-color: var(--adhd-bg-canvas);
  color: var(--adhd-text-primary);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 1rem;                  /* Respects user default (usually 16px) */
  line-height: 1.6;
  text-align: left;
}

.prose,
p,
li {
  max-width: var(--adhd-measure);
}

p + p {
  margin-top: 1.25em;
}
```

## 3. Motion Safety (OS + User Toggle)

Respect OS-level `prefers-reduced-motion` automatically AND allow an explicit in-app toggle (`data-motion="reduced"`).

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

[data-motion="reduced"] *,
[data-motion="reduced"] *::before,
[data-motion="reduced"] *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}
```

## 4. Focus Visibility & Sticky Header Protection (WCAG 2.4.7 & 2.4.11)

Never hide focus outlines. Guarantee scrolled-to focus elements clear sticky headers with room to spare.

```css
html {
  scroll-padding-top: calc(var(--adhd-header-height) + 24px);
}

:focus-visible {
  outline: 3px solid var(--adhd-focus-ring);
  outline-offset: 2px;
  border-radius: 4px;
}

/* Ensure anchored sections and inputs never tuck behind fixed nav */
[id],
input,
select,
textarea,
button {
  scroll-margin-top: calc(var(--adhd-header-height) + 24px);
}
```

## 5. Generous Interactive Targets (WCAG 2.5.8)

Prevent impulsive mis-clicks by giving interactive controls a 44x44px hit area and at least 8px gap between adjacent actions.

```css
button,
[role="button"],
input[type="checkbox"],
input[type="radio"],
a.nav-link {
  min-height: var(--adhd-target-min);
  min-width: var(--adhd-target-min);
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem; /* 12px buffer between competing buttons */
}
```

## 6. Focus / Minimal Mode Pattern (COGA 4.9.3)

Tag non-essential chrome (`data-chrome="secondary"`) so a single Focus Mode toggle clears visual noise cleanly without unmounting state.

```css
[data-focus-mode="true"] [data-chrome="secondary"] {
  display: none !important;
}

[data-focus-mode="true"] .workspace-grid {
  grid-template-columns: minmax(0, 760px);
  justify-content: center;
}
```
