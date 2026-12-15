# Sample Agent Audit Report (`adhd-design` Mode B)

Use this exact structure and level of specificity when auditing a screen or component.

---

## ADHD Accessibility Audit: `BillingCheckout.tsx`

- **Overall Readiness:** Usable with Friction
- **Findings Count:** 2 Critical (P0) · 3 High (P1) · 2 Medium (P2)

---

### Critical Issues (P0)

#### 1. Silent 5-Minute Countdown Timer Wipes Form State
- **Location:** `BillingCheckout.tsx:42-55`
- **Standard Violated:** WCAG 2.2.1 (Timing Adjustable), W3C COGA 4.5.9 (Avoid Data Loss and Timeouts)
- **ADHD Impact:** Users with time blindness or mid-task interruptions lose their entire entered checkout form unexpectedly, triggering frustration and checkout abandonment.
- **Concrete Fix:** Remove the arbitrary checkout reset timer, or if inventory reservation is required, show a calm warning 60 seconds early with a one-click **Extend 10 minutes** button and persist entered shipping fields in `sessionStorage`.

#### 2. Promo Modal Pops Up 12 Seconds After Page Load
- **Location:** `PromoNewsletterModal.tsx:18`
- **Standard Violated:** W3C COGA 4.6.1 (Limit Interruptions)
- **ADHD Impact:** Hijacks attention right as the user is entering payment info, breaking working memory and causing high drop-off.
- **Concrete Fix:** Remove timed modals from checkout flows completely. Offer newsletter opt-in as an unchecked checkbox on the confirmation screen instead.

---

### High-Priority Issues (P1)

#### 3. Placeholder-Only Inputs Lose Context While Typing
- **Location:** `BillingCheckout.tsx:88-114`
- **Standard Violated:** WCAG 3.3.2 (Labels or Instructions), W3C COGA 4.5.6 (Use Clear Visible Labels)
- **ADHD Impact:** Once a user starts typing their card or billing address, the field label vanishes—forcing them to delete text to verify what the field asked for.
- **Concrete Fix:**
```tsx
<label htmlFor="card-expiry" className="block font-semibold mb-1">
  Expiration date (MM/YY)
</label>
<input id="card-expiry" autoComplete="cc-exp" placeholder="04/28" />
```

#### 4. Redundant Shipping & Billing Address Entry
- **Location:** `BillingCheckout.tsx:120-165`
- **Standard Violated:** WCAG 3.3.7 (Redundant Entry)
- **ADHD Impact:** Re-typing an identical 5-line address adds repetitive friction and increases typo rates.
- **Concrete Fix:** Default to a checked `"Billing address is the same as shipping"` checkbox and only expand billing fields when unchecked.

#### 5. Strict Card Input Rejects Spaces
- **Location:** `BillingCheckout.tsx:96` (`pattern="\d{16}"`)
- **Standard Violated:** W3C COGA 4.5.8 (Accept Different Input Formats)
- **ADHD Impact:** Rejecting standard 4-digit grouped card numbers creates unnecessary error states.
- **Concrete Fix:** Strip spaces and hyphens on submit (`card.replace(/[\s-]/g, "")`) while displaying formatted groups as the user types.

---

### Medium-Priority Polish (P2)

#### 6. Sticky Header Covers Focused Inputs on Shift+Tab
- **Location:** `CheckoutHeader.css:4` (`position: sticky; height: 72px`)
- **Standard Violated:** WCAG 2.4.11 (Focus Not Obscured - Minimum)
- **Concrete Fix:** Add `html { scroll-padding-top: 96px; }` in global CSS.

#### 7. Icon-Only "Remove Item" Trash Button Without Undo
- **Location:** `OrderSummary.tsx:61` (`<button><TrashIcon /></button>`)
- **Standard Violated:** WCAG 2.5.8 (Target Size), W3C COGA 4.2.7 & 4.5.5
- **Concrete Fix:** Add visible `"Remove"` text, expand button to `min-h-[44px]`, and show a 6-second `"Item removed — Undo"` toast on click.

---

### What Already Works Well
- **Order summary stays visible** alongside the payment form, reducing working-memory load (COGA 4.7.5).
- **Single clear primary CTA** (`"Pay $49.00"`) with concrete action language and upfront total cost (COGA 4.5.3).
