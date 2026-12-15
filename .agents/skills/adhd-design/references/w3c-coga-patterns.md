# W3C COGA Patterns Mapped to ADHD

Reference guide derived from W3C's *Making Content Usable for People with Cognitive and Learning Disabilities* (COGA). Use these pattern IDs and rationales when designing workflows or justifying audit recommendations.

## ADHD Executive Function Lens

When evaluating any screen, map friction to these six ADHD cognitive dimensions:

1. **Involuntary Attention Capture:** Movement, contrast spikes, and pop-ups hijack focus and incur a heavy re-orientation cost.
2. **Task Initiation Friction:** Ambiguous starting points or dense walls of inputs trigger decision paralysis and abandonment.
3. **Working Memory Limits:** Multi-step instructions, disappearing placeholders, and hidden rules force users to hold state in their heads.
4. **Impulsivity & Error Sensitivity:** Fast clicking leads to accidental deletions or submissions; harsh error states trigger frustration/abandonment.
5. **Time Blindness:** Users lose track of elapsed time on full-screen apps and get blindsided by silent session expirations.
6. **Sensory & Visual Overload:** Tightly packed layouts, pure-white glare, and saturated competing colors create cognitive fatigue.

---

## Objective 1: Help Users Understand What Things Are and How to Use Them

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.2.1 | Make the Purpose of Your Page Clear | Start every screen with a clear, plain-language `<h1>` and optional 1-line subtitle explaining what the user can accomplish here. |
| 4.2.2 | Use a Familiar Hierarchy and Design | Follow platform conventions (top/left nav, underlined links, standard form controls). Never invent novel gestures for core actions. |
| 4.2.3 | Use a Consistent Visual Design | Same button style = same action class across every screen. Primary CTA always looks identical; destructive actions always share one unmistakable style. |
| 4.2.4 | Make Each Step Clear | In multi-step flows, show current step, total steps, and a short label for each step (`Step 2 of 4: Shipping`). |
| 4.2.5 | Clearly Identify Controls and Their Use | Interactive controls need clear affordances (borders, fills, hover/focus states). Non-clickable elements must never look like buttons or badges. |
| 4.2.6 | Make the Relationship Clear Between Controls and Content | Place action buttons directly adjacent to the content they affect; group related form fields inside `<fieldset>` with `<legend>`. |
| 4.2.7 | Use Icons That Help the User | Always pair icons with concise visible text labels in navigation and toolbars. Never rely on ambiguous abstract icons alone. |

## Objective 2: Help Users Find What They Need

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.3.1 | Make Most Important Tasks Easy to Find | Surface the top 1-3 user tasks immediately above the fold; tuck secondary/admin tools behind a clean secondary menu. |
| 4.3.2 | Make Site Hierarchy Easy to Navigate | Limit top-level navigation to 5-7 items. Use clickable breadcrumbs for any hierarchy deeper than 2 levels. |
| 4.3.3 | Use Clear and Understandable Page Structure | Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), clear section headings, and generous whitespace between groups. |
| 4.3.4 | Make Important Actions Easy to Find on Page | Isolate one clear Primary CTA per viewport; demote secondary actions to ghost/outline buttons. |
| 4.3.5 | Break Media into Chunks | Chapter long videos/audio with visible timestamps, transcripts, and playback speed controls (`1x`, `1.25x`, `1.5x`). |
| 4.3.6 | Provide Search | Include persistent, typo-tolerant search with recent queries and instant filtering on content-heavy apps. |

## Objective 3: Use Clear and Understandable Content

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.4.1 | Use Clear Words | Prefer common everyday vocabulary over corporate jargon or internal product terminology. |
| 4.4.2 | Use Simple Tense and Voice | Use active voice and direct imperative verbs ("Choose a plan" vs. "A plan should be selected by the user"). |
| 4.4.3 | Avoid Double Negatives or Nested Clauses | Replace "Uncheck to not receive emails" with "Email me product updates" (checked/unchecked). |
| 4.4.4 | Use Literal Language | Avoid idioms, sarcasm, or clever microcopy in critical UI controls and error messages. |
| 4.4.5 | Keep Text Succinct | Cap paragraphs at 2-3 lines (roughly 40-50 words). Front-load the key takeaway in the first 5 words. |
| 4.4.6 | Use Clear Formatting and Punctuation | Left-align body text (never full-justify, which creates uneven "rivers" of whitespace). Use bullets for 3+ items. |
| 4.4.8 | Provide Summary of Long Documents/Media | Add a 3-bullet "TL;DR" or "Key Takeaways" box at the top of long policies, changelogs, or help articles. |
| 4.4.9 | Separate Each Instruction | Put one action per numbered step. Never pack three sequential actions into a single sentence. |
| 4.4.10 | Use White Spacing | Enforce generous padding inside cards and between sections (at least 1.5x line-height between paragraphs; 24-32px between distinct UI sections). |
| 4.4.11 | Foreground Content Not Obscured by Background | Never place text directly over busy photos, gradients, or animated backgrounds without a solid/high-opacity scrim. |
| 4.4.13 | Provide Alternatives for Numerical Concepts | Pair raw numbers or percentages with visual context (e.g., "85% used - 3 GB left" with a progress bar). |

## Objective 4: Help Users Avoid Mistakes and Know How to Correct Them

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.5.1 | Controls and Content Do Not Move Unexpectedly | Reserve space for async images, banners, and ads (prevent Cumulative Layout Shift / CLS) so impulsive clicks never hit the wrong target. |
| 4.5.2 | Let Users Go Back | Always provide an obvious Back control that preserves previously entered inputs. |
| 4.5.3 | Notify Users of Fees/Requirements at Start | Disclose required documents, total costs, and estimated time upfront ("Takes ~3 minutes; have your ID ready") before starting a flow. |
| 4.5.4 | Design Forms to Prevent Mistakes | Pre-select safe defaults, disable unavailable dates rather than showing errors after clicking, and clearly mark optional fields. |
| 4.5.5 | Make It Easy to Undo Form Errors | Provide an immediate Undo toast for deletions, archives, and bulk edits; keep form edits reversible before final commit. |
| 4.5.6 | Use Clear Visible Labels | Always render persistent `<label>` elements above fields. Never use `placeholder` text as the sole label. |
| 4.5.7 | Use Clear Step-by-Step Instructions | Place formatting hints *below* the label and *above* the input so they stay visible while typing. |
| 4.5.8 | Accept Different Input Formats | Strip spaces, hyphens, parentheses, and trailing whitespace programmatically instead of rejecting valid user input. |
| 4.5.9 | Avoid Data Loss and Timeouts | Autosave drafts continuously (`localStorage` or server sync) with a calm status indicator ("Saved 2s ago"). Warn well before any mandatory session timeout. |
| 4.5.10 | Provide Feedback | Confirm completed actions clearly ("Invoice sent to alex@example.com") with brief, non-looping feedback. |

## Objective 5: Help Users Focus

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.6.1 | Limit Interruptions | Block unrequested modals, marketing pop-ups, auto-opening chat widgets, and toast storms during active workflows. |
| 4.6.2 | Make Short Critical Paths | Remove optional upsells, surveys, and cross-links from checkout, onboarding, and task-creation flows. |
| 4.6.3 | Avoid Too Much Content | Use progressive disclosure (accordions, drawers, step wizards, "Advanced settings" toggles) to hide secondary complexity until requested. |
| 4.6.4 | Provide Info to Prepare for a Task | Show a short checklist of what is needed before starting multi-step tasks so users do not get derailed mid-flow hunting for information. |

## Objective 6: Ensure Processes Do Not Rely on Memory

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.7.1 | Login Without Memory/Cognitive Tests | Support passkeys/WebAuthn, biometric login, magic links, OAuth, and full password-manager autofill. Never block paste into password fields. |
| 4.7.2 | Allow Simple, Single-Step Login | Minimize multi-hop redirects and cryptic 2FA flows; support auto-filling SMS/email OTP codes (`autocomplete="one-time-code"`). |
| 4.7.5 | Do Not Rely on Calculations or Memorization | Carry context across steps (e.g., show an order summary sidebar during checkout; never force users to remember a code from a prior screen). |

## Objective 7: Provide Help and Support

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.8.3 | Clearly State Results/Disadvantages of Actions | Explain consequences in plain English before irreversible actions ("Deleting this project permanently removes 14 files for all 3 teammates"). |
| 4.8.4 | Provide Help for Forms and Non-Standard Controls | Offer inline examples for complex inputs (e.g., "Example: 04/2028") rather than hiding them behind `?` hover icons. |
| 4.8.5 | Make It Easy to Find Help and Give Feedback | Keep Help/Support in a fixed, consistent header or footer slot across every page. |
| 4.8.7 | Provide Reminders | Offer *opt-in*, customizable reminders for abandoned drafts, upcoming deadlines, or paused tasks without shaming language. |

## Objective 8: Support Adaptation and Personalization

| COGA ID | Pattern | ADHD Implementation Rule |
| :--- | :--- | :--- |
| 4.9.1 | Let Users Control When Content Moves/Changes | Honor `prefers-reduced-motion` automatically AND expose an in-app "Reduce motion / animations" toggle. |
| 4.9.2 | Enable APIs and Extensions | Use clean semantic HTML so browser reader modes, password managers, text-to-speech, and distraction blockers work seamlessly. |
| 4.9.3 | Support Simplification | Provide a "Focus Mode" or "Compact / Simple View" that collapses sidebars, analytics widgets, and secondary chrome. |
| 4.9.4 | Support a Personalized and Familiar Interface | Persist user preferences (theme, font size, reduced motion, notification cadence, Focus Mode) across devices and sessions. |
