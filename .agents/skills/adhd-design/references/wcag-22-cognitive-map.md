# WCAG 2.2 Cognitive & ADHD Compliance Map

Testable W3C WCAG 2.2 Success Criteria most directly relevant to ADHD accessibility. Use this reference to verify technical compliance in HTML, CSS, and JavaScript.

## Quick Reference Matrix

| Criterion | Name | Level | ADHD Impact | Automated / Code Verification |
| :--- | :--- | :--- | :--- | :--- |
| **1.3.5** | Identify Input Purpose | AA | Reduces working memory & typing fatigue | All personal-data inputs include valid HTML `autocomplete` tokens (`given-name`, `email`, `street-address`, `cc-number`, `one-time-code`). |
| **1.4.1** | Use of Color | A | Prevents missed errors/states during fast scanning | Error/success states pair color with icon + explicit text (never red border alone). Links in body copy are underlined. |
| **1.4.2** | Audio Control | A | Prevents sudden sensory hijack | No audio autoplays >3 seconds; if audio exists, an explicit mute/pause button is immediately accessible. |
| **1.4.3** | Contrast (Minimum) | AA | Reduces eye strain and scanning friction | Normal text >= 4.5:1; large text (>=18pt or 14pt bold) >= 3:1; UI borders/icons >= 3:1 (1.4.11). |
| **1.4.4** | Resize Text | AA | Supports visual comfort & reading focus | Use `rem`/`em` (never fixed `px` for body text); page remains usable at 200% zoom without clipped text. |
| **1.4.10** | Reflow | AA | Prevents disorienting horizontal scrolling | Content reflows cleanly down to 320 CSS px width (400% zoom on 1280px screen) with zero horizontal scroll. |
| **1.4.12** | Text Spacing | AA | Improves line tracking & reading endurance | Layout does not break if user overrides: `line-height: 1.5`, paragraph spacing `2em`, letter-spacing `0.12em`, word-spacing `0.16em`. |
| **2.2.1** | Timing Adjustable | A | Protects users with time blindness | No arbitrary timeouts. Required security timeouts warn >= 20s ahead and let user extend >= 10x with one simple action. |
| **2.2.2** | Pause, Stop, Hide | A | Stops involuntary attention capture | Any moving, blinking, scrolling, or auto-updating content lasting >5s has a visible Pause/Stop/Hide control (better: disable by default). |
| **2.4.2** | Page Titled | A | Helps re-orientation across dozens of open tabs | Every route updates `<title>` dynamically with specific context first: `"Billing Settings - AppName"`, not `"AppName"`. |
| **2.4.6** | Headings and Labels | AA | Enables rapid scanning and orientation | Headings and form labels accurately describe topic/purpose. Maintain logical heading hierarchy (`h1` -> `h2` -> `h3`). |
| **2.4.7** | Focus Visible | AA | Prevents losing place during keyboard navigation | Never write `outline: none` without a clear replacement. Use `:focus-visible` with >= 2px outline and >= 3:1 contrast. |
| **2.4.11** | Focus Not Obscured (Min) | AA | Prevents sticky headers from hiding active input | Focused element is never completely covered by sticky headers, cookie banners, or chat widgets. Apply `scroll-padding-top` / `scroll-margin-top`. |
| **2.4.12** | Focus Not Obscured (Enh) | AAA | Best practice for zero visual confusion | Focused element is 100% uncovered when tabbed into view. |
| **2.5.7** | Dragging Movements | AA | Supports imprecise/impulsive pointer control | Any drag-and-drop UI (Kanban, reordering, sliders) provides a single-pointer alternative (Move Up/Down buttons, menu, or stepper). |
| **2.5.8** | Target Size (Minimum) | AA | Reduces impulsive mis-clicks | Every interactive target is at least `24x24` CSS px (or has sufficient spacing). **ADHD target: `44x44` CSS px** on primary & mobile controls. |
| **3.2.1** | On Focus | A | Prevents disorienting unexpected navigation | Focusing an input or control never automatically submits forms, opens modals, or changes routes. |
| **3.2.2** | On Input | A | Prevents accidental submission from impulsive clicks | Changing a `<select>`, radio, or checkbox does not navigate away or submit without explicit warning or a dedicated submit button. |
| **3.2.3** | Consistent Navigation | AA | Reduces cognitive re-learning across screens | Repeated navigation menus stay in the exact same relative order on every page. |
| **3.2.4** | Consistent Identification | AA | Eliminates label decoding overhead | Identical actions always use the same label & icon (do not mix "Delete", "Remove", and "Trash" for the same behavior). |
| **3.2.6** | Consistent Help | A | Lowers panic when stuck mid-task | Help links, contact info, or chat triggers stay in the exact same relative page location across all screens. |
| **3.3.1** | Error Identification | A | Removes guesswork when fixing mistakes | Describe invalid fields in plain text tied via `aria-describedby` + `aria-invalid="true"`. |
| **3.3.2** | Labels or Instructions | A | Keeps input rules out of working memory | Visible `<label>` + upfront format instructions before the user submits. |
| **3.3.3** | Error Suggestion | AA | Accelerates calm recovery from mistakes | Suggest concrete fixes ("Enter a 5-digit ZIP code, like 44120") rather than generic "Invalid input". |
| **3.3.4** | Error Prevention | AA | Protects impulsive clicks on high-stakes actions | Legal, financial, or data-deleting actions are reversible (Undo), checked for errors before submit, OR confirmed on a clear review screen. |
| **3.3.7** | Redundant Entry | A | Eliminates working-memory & tedium drop-off | Information entered earlier in a process is auto-populated or selectable (e.g., "Same as shipping address"), never re-typed. |
| **3.3.8** | Accessible Authentication (Min) | AA | Removes cognitive memory walls at login | Do not require transcribing/memorizing passwords or solving object/text puzzles. Must allow password managers, paste (`onPaste` never blocked), magic links, OAuth, or passkeys. |
| **3.3.9** | Accessible Authentication (Enh) | AAA | Gold standard for ADHD login | Eliminates even image-recognition CAPTCHAs in favor of passkeys, WebAuthn, email links, or invisible risk checks. |

## Mandatory Technical Checks

### 1. Dynamic Document Titles (WCAG 2.4.2)
Users with ADHD commonly keep 20-50 browser tabs open. Front-load the specific screen name:
- Bad: `<title>Acme Workspace</title>`
- Good: `<title>Step 2: Team Setup - Acme</title>`

### 2. Sticky Header Focus Protection (WCAG 2.4.11)
Whenever an app has a `position: sticky` or `position: fixed` header of height `H`, set:
```css
html {
  scroll-padding-top: calc(var(--header-height, 64px) + 24px);
}
```

### 3. Authentication & Paste Integrity (WCAG 3.3.8)
Never attach `onPaste={(e) => e.preventDefault()}` or `autocomplete="off"` to password or confirmation fields. Always include a visible "Show password" toggle (`aria-pressed`) so users can verify typed characters without re-typing from scratch.

### 4. Accessible Live Feedback Without Interruption
Use `aria-live="polite"` for calm autosave confirmations and Undo toasts. Reserve `aria-live="assertive"` strictly for urgent blocking errors.
