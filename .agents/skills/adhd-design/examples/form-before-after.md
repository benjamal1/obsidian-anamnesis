# Example: ADHD-Friendly Form Refactor (Before & After)

Use this example when building or refactoring signup, onboarding, checkout, or settings forms.

---

## BEFORE (Anti-Pattern: High Cognitive Load & Memory Traps)

Problems in this common form:
- 9 fields dumped at once with no grouping or progress cue (overwhelm / task initiation freeze)
- Placeholder-only labels that vanish as soon as typing begins (working memory failure)
- `onPaste` blocked on confirm password (violates WCAG 3.3.8)
- Strict phone regex rejects spaces/hyphens (violates COGA 4.5.8)
- Generic red border + vague "Error in form" banner (violates WCAG 1.4.1, 3.3.1, 3.3.3)
- Zero draft persistence if user accidentally refreshes

```tsx
// ANTI-PATTERN: Do not generate code like this
export function BadSignupForm() {
  return (
    <form>
      <input placeholder="First Name" />
      <input placeholder="Last Name" />
      <input placeholder="Email" />
      <input placeholder="Phone (10 digits only, no dashes)" pattern="\d{10}" />
      <input type="password" placeholder="Password" />
      <input
        type="password"
        placeholder="Confirm Password"
        onPaste={(e) => e.preventDefault()}
      />
      <input placeholder="Company" />
      <input placeholder="Job Title" />
      <input placeholder="Billing Street Address" />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## AFTER (ADHD-Friendly: Progressive Disclosure, Autosave, Forgiving Input)

Key patterns applied:
1. **Upfront expectation:** States total steps and estimated time (`2 steps · about 1 minute`).
2. **Progressive disclosure:** Splits into 2 focused steps (3 fields per step) with a clear step indicator.
3. **Working memory support:** Persistent `<label>`, visible format hint *above* input, `autocomplete` tokens, show-password toggle, and paste allowed.
4. **Autosave:** Persists non-sensitive draft fields to `localStorage` with a calm `aria-live="polite"` status label.
5. **Forgiving validation:** Automatically strips spaces, hyphens, and parentheses from phone numbers before validating.
6. **Actionable error recovery:** Inline error linked via `aria-describedby` explaining exactly how to fix it.

```tsx
import React, { useEffect, useState } from "react";

interface SignupDraft {
  fullName: string;
  email: string;
  phone: string;
  company: string;
}

const DRAFT_KEY = "signup_form_draft_v1";

function normalizePhone(raw: string): string {
  return raw.replace(/[\s().-]/g, "");
}

export function AdhdFriendlySignupForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState(""); // Never store passwords in localStorage
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [draft, setDraft] = useState<SignupDraft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      return saved
        ? JSON.parse(saved)
        : { fullName: "", email: "", phone: "", company: "" };
    } catch {
      return { fullName: "", email: "", phone: "", company: "" };
    }
  });

  // Autosave non-sensitive fields so interruptions never erase progress
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setSaveStatus("Draft saved automatically");
    }, 500);
    return () => clearTimeout(timer);
  }, [draft]);

  function updateField(field: keyof SignupDraft, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  function handleNextStep(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!draft.fullName.trim()) {
      nextErrors.fullName = "Enter your full name so we know what to call you.";
    }
    if (!draft.email.includes("@")) {
      nextErrors.email = "Enter a valid email address, like alex@example.com.";
    }
    if (password.length < 10) {
      nextErrors.password = "Use at least 10 characters (a passphrase works great).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setStep(2);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedPhone = normalizePhone(draft.phone);
    if (draft.phone && !/^\+?\d{10,15}$/.test(cleanedPhone)) {
      setErrors({
        phone: "Enter 10 digits for your phone number. Spaces or dashes are fine.",
      });
      return;
    }
    localStorage.removeItem(DRAFT_KEY);
    // Submit { ...draft, phone: cleanedPhone, password }
  }

  return (
    <section aria-labelledby="signup-heading" className="max-w-lg mx-auto p-6">
      <header className="mb-6">
        <p className="text-sm font-medium text-slate-600" aria-live="polite">
          Step {step} of 2 · Takes about 1 minute
        </p>
        <h1 id="signup-heading" className="text-2xl font-bold mt-1">
          {step === 1 ? "Create your account" : "Optional workspace details"}
        </h1>
        <p className="text-sm text-slate-600 mt-1" role="status" aria-live="polite">
          {saveStatus}
        </p>
      </header>

      {step === 1 ? (
        <form onSubmit={handleNextStep} noValidate className="space-y-5">
          <div>
            <label htmlFor="fullName" className="block font-semibold mb-1">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={draft.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
              className="w-full min-h-[44px] px-3 border rounded-lg"
            />
            {errors.fullName && (
              <p id="fullName-error" className="mt-1 text-sm text-red-700 font-medium">
                Warning: {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block font-semibold mb-1">
              Work email
            </label>
            <p id="email-hint" className="text-sm text-slate-600 mb-1">
              We will send your sign-in link and receipts here.
            </p>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={draft.email}
              onChange={(e) => updateField("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-hint email-error" : "email-hint"}
              className="w-full min-h-[44px] px-3 border rounded-lg"
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-700 font-medium">
                Warning: {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block font-semibold mb-1">
              Password
            </label>
            <p id="password-hint" className="text-sm text-slate-600 mb-1">
              At least 10 characters. Password managers and pasting are supported.
            </p>
            <div className="flex gap-2">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-hint password-error" : "password-hint"
                }
                className="flex-1 min-h-[44px] px-3 border rounded-lg"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="min-h-[44px] px-4 border rounded-lg font-medium"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-700 font-medium">
                Warning: {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] px-5 bg-blue-700 text-white font-semibold rounded-lg"
          >
            Continue to Step 2
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="phone" className="block font-semibold mb-1">
              Phone number <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <p id="phone-hint" className="text-sm text-slate-600 mb-1">
              Any format works, such as (216) 555-0192 or 2165550192.
            </p>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={draft.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "phone-hint phone-error" : "phone-hint"}
              className="w-full min-h-[44px] px-3 border rounded-lg"
            />
            {errors.phone && (
              <p id="phone-error" className="mt-1 text-sm text-red-700 font-medium">
                Warning: {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="company" className="block font-semibold mb-1">
              Team or company name <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <input
              id="company"
              name="company"
              type="text"
              autoComplete="organization"
              value={draft.company}
              onChange={(e) => updateField("company", e.target.value)}
              className="w-full min-h-[44px] px-3 border rounded-lg"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-5 border rounded-lg font-medium"
            >
              Back to Step 1
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-5 bg-blue-700 text-white font-semibold rounded-lg"
            >
              Finish creating account
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
```
