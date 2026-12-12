"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

/** The model option the select needs - the page maps the repository to this. */
export interface ReserveModelOption {
  slug: string;
  name: string;
}

/** What the form collects. The shape a future reservations API would receive. */
export interface ReservationDraft {
  name: string;
  email: string;
  modelSlug: string;
  message: string;
}

/** Both outcomes the UI renders; a real API maps onto the same union. */
export type ReservationResult = { ok: true } | { ok: false; message: string };

/**
 * The backend seam.
 *
 * There is no reservations API yet - the site is front-end only by design
 * (spec §3), so this resolves locally and the form moves to its confirmation
 * state. When the backend exists, replace the body with a POST to
 * `/api/reservations` (or a server action) and return its outcome: the form
 * already renders both branches of `ReservationResult`, including a
 * form-level error. Nothing else in the UI needs to change.
 */
export async function submitReservation(
  draft: ReservationDraft,
): Promise<ReservationResult> {
  void draft;
  return { ok: true };
}

const FIELD_ORDER = ["name", "email", "model", "message"] as const;
type FieldName = (typeof FIELD_ORDER)[number];
type FieldErrors = Partial<Record<FieldName, string>>;

/**
 * The copy for each field's native validity states. Anything not listed falls
 * back to the browser's own `validationMessage` - native validation, spoken
 * in the brand's voice where it matters.
 */
const FIELD_COPY: Partial<
  Record<FieldName, { missing: string; invalid?: string }>
> = {
  name: { missing: "Enter your name." },
  email: {
    missing: "Enter your email address.",
    invalid: "Enter a valid email address.",
  },
  model: { missing: "Choose a model." },
};

const INPUT_CLASSES =
  "mt-3 w-full border-b border-graphite bg-transparent py-3 text-base text-porcelain caret-champagne transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] focus:border-champagne focus:outline-none aria-[invalid=true]:border-[#e0a48c]";

const ERROR_TEXT_CLASSES = "text-[#e0a48c]";

function fieldNamed(
  form: HTMLFormElement | null,
  name: FieldName,
): HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null {
  return (form?.elements.namedItem(name) ?? null) as
    | HTMLInputElement
    | HTMLSelectElement
    | HTMLTextAreaElement
    | null;
}

/** The native validity state, translated to the field's brand message. */
function validationMessage(
  field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
): string | null {
  const copy = FIELD_COPY[field.name as FieldName];
  if (field.validity.valid) return null;
  if (copy && field.validity.valueMissing) return copy.missing;
  if (copy?.invalid && field.validity.typeMismatch) return copy.invalid;
  return field.validationMessage || "Check this field.";
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: { id: string; text: string };
  children: ReactNode;
}

/** Label, control, optional hint and the error the control describes. */
function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div data-reserve-field={label.toLowerCase()}>
      <label
        htmlFor={id}
        className="block text-[0.6875rem] uppercase tracking-[0.3em] text-mist"
      >
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hint.id} className="mt-2 text-xs leading-relaxed text-mist">
          {hint.text}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          data-field-error=""
          className={`mt-2 text-xs leading-relaxed ${ERROR_TEXT_CLASSES}`}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The reservation form - a client island on the /reserve server page.
 *
 * Validation is the browser's own constraint validation (required, email,
 * maxlength), enhanced with the brand's messages: the form is `noValidate` so
 * errors can be rendered in-place, but every message comes from the control's
 * `validity` state. Errors are linked to their field with `aria-describedby`,
 * the field carries `aria-invalid`, and an error summary receives focus on a
 * failed submit with links that focus each offending field. The summary and the
 * form-level error are focused, not live regions: an element that is both
 * `role="alert"` and focused is announced twice. A valid submit lands on the
 * static confirmation state - there is no backend, only the documented
 * `submitReservation` seam.
 */
export function ReserveForm({
  models,
  defaultModelSlug,
}: {
  models: readonly ReserveModelOption[];
  /**
   * Pre-selects the model select - the reserve CTA on a model page links to
   * `/reserve?model=<slug>`, and the page resolves that (validated) slug here.
   */
  defaultModelSlug?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ReservationDraft | null>(
    null,
  );

  /**
   * Focus can only move to an element that exists, so the request is recorded
   * here and claimed by the target's callback ref on the commit that mounts it
   * (or re-renders it) - no effect, no cascading state.
   */
  type FocusTarget = "summary" | "form-error" | "confirmation" | "first-field";
  const pendingFocus = useRef<FocusTarget | null>(null);

  function focusIfPending(target: FocusTarget, node: HTMLElement | null) {
    if (!node || pendingFocus.current !== target) return;
    pendingFocus.current = null;
    node.focus();
  }

  function validateField(name: FieldName): string | undefined {
    const field = fieldNamed(formRef.current, name);
    return field ? (validationMessage(field) ?? undefined) : undefined;
  }

  function validateAll(): FieldErrors {
    const next: FieldErrors = {};
    for (const name of FIELD_ORDER) {
      const message = validateField(name);
      if (message) next[name] = message;
    }
    return next;
  }

  /** Re-check one field, but only after the first submit - no premature nagging. */
  function revalidate(name: FieldName) {
    if (!hasSubmitted) return;
    const message = validateField(name);
    setErrors((current) => {
      if ((current[name] ?? null) === (message ?? null)) return current;
      const next = { ...current };
      if (message) next[name] = message;
      else delete next[name];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);

    const nextErrors = validateAll();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      pendingFocus.current = "summary";
      return;
    }

    const data = new FormData(event.currentTarget);
    const draft: ReservationDraft = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      modelSlug: String(data.get("model") ?? ""),
      message: String(data.get("message") ?? "").trim(),
    };

    setSubmitting(true);
    setFormError(null);
    const result = await submitReservation(draft);
    setSubmitting(false);

    if (result.ok) {
      setConfirmation(draft);
      pendingFocus.current = "confirmation";
    } else {
      setFormError(result.message);
      pendingFocus.current = "form-error";
    }
  }

  function handleReset() {
    // The form unmounts while the confirmation shows, so remounting it is
    // already empty; only React state needs clearing.
    pendingFocus.current = "first-field";
    setConfirmation(null);
    setErrors({});
    setHasSubmitted(false);
    setFormError(null);
  }

  if (confirmation) {
    const model = models.find((option) => option.slug === confirmation.modelSlug);

    return (
      <div
        data-reserve-confirmation=""
        className="border border-champagne/30 bg-champagne/[0.04] p-8 md:p-10"
      >
        <p className="flex items-center gap-3 text-[0.625rem] uppercase tracking-[0.3em] text-champagne">
          <span aria-hidden="true" className="h-px w-8 bg-champagne/60" />
          Received
        </p>

        <h2
          ref={(node) => focusIfPending("confirmation", node)}
          tabIndex={-1}
          className="mt-6 text-[clamp(2rem,4vw,3.5rem)] font-light leading-[0.95] tracking-[-0.02em] text-porcelain focus:outline-none"
        >
          Reservation <em className="font-serif italic">requested.</em>
        </h2>

        <p className="mt-8 max-w-md text-sm leading-relaxed text-mist">
          Thank you,{" "}
          <span className="text-porcelain">{confirmation.name}</span>. The{" "}
          <span className="text-porcelain">{model?.name ?? "VEYRA"}</span> is
          noted in your name.
        </p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
          The concierge will write to{" "}
          <span className="text-porcelain">{confirmation.email}</span> within
          one business day to arrange the details.
        </p>

        {confirmation.message ? (
          <blockquote className="mt-8 border-l border-champagne/40 pl-5 font-serif text-lg italic leading-snug text-mist">
            {confirmation.message}
          </blockquote>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-champagne/20 pt-8">
          <Button variant="ghost" onClick={handleReset}>
            Start another request
          </Button>
          <p className="text-[0.625rem] uppercase tracking-[0.2em] text-mist">
            No payment has been taken.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      data-reserve-form=""
      aria-label="Reservation request"
      aria-busy={submitting || undefined}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-8"
    >
      {Object.keys(errors).length > 0 ? (
        <div
          ref={(node) => focusIfPending("summary", node)}
          data-error-summary=""
          tabIndex={-1}
          className="border border-[#e0a48c]/40 bg-[#e0a48c]/[0.06] p-6"
        >
          <h2
            id="reserve-error-summary-title"
            className="text-sm tracking-[0.02em] text-porcelain"
          >
            Your reservation needs attention
          </h2>
          <ul className="mt-4 flex flex-col gap-2">
            {FIELD_ORDER.filter((name) => errors[name]).map((name) => (
              <li key={name}>
                <a
                  href={`#reserve-${name}`}
                  onClick={(event) => {
                    event.preventDefault();
                    fieldNamed(formRef.current, name)?.focus();
                  }}
                  className={`text-sm underline underline-offset-4 transition-colors duration-[var(--dur-fast)] hover:text-porcelain ${ERROR_TEXT_CLASSES}`}
                >
                  {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-8 md:grid-cols-2 md:gap-6">
        <Field id="reserve-name" label="Name" error={errors.name}>
          <input
            id="reserve-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            ref={(node) => focusIfPending("first-field", node)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "reserve-name-error" : undefined}
            onChange={() => revalidate("name")}
            onBlur={() => revalidate("name")}
            className={INPUT_CLASSES}
          />
        </Field>

        <Field id="reserve-email" label="Email" error={errors.email}>
          <input
            id="reserve-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "reserve-email-error" : undefined}
            onChange={() => revalidate("email")}
            onBlur={() => revalidate("email")}
            className={INPUT_CLASSES}
          />
        </Field>
      </div>

      <Field id="reserve-model" label="Model" error={errors.model}>
        <div className="relative">
          <select
            id="reserve-model"
            name="model"
            required
            defaultValue={defaultModelSlug ?? ""}
            aria-invalid={errors.model ? true : undefined}
            aria-describedby={errors.model ? "reserve-model-error" : undefined}
            onChange={() => revalidate("model")}
            onBlur={() => revalidate("model")}
            className={`${INPUT_CLASSES} appearance-none pr-8`}
          >
            <option value="">Select a model</option>
            {models.map((model) => (
              <option key={model.slug} value={model.slug}>
                {model.name}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-0 text-xs text-champagne"
          >
            ▾
          </span>
        </div>
      </Field>

      <Field
        id="reserve-message"
        label="Message"
        error={errors.message}
        hint={{
          id: "reserve-message-hint",
          text: "Optional - the configuration, the timing, anything the concierge should know.",
        }}
      >
        <textarea
          id="reserve-message"
          name="message"
          rows={4}
          maxLength={1200}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={[
            "reserve-message-hint",
            errors.message ? "reserve-message-error" : null,
          ]
            .filter(Boolean)
            .join(" ")}
          onChange={() => revalidate("message")}
          onBlur={() => revalidate("message")}
          className={`${INPUT_CLASSES} resize-y`}
        />
      </Field>

      {formError ? (
        <p
          ref={(node) => focusIfPending("form-error", node)}
          tabIndex={-1}
          className={`border border-[#e0a48c]/40 bg-[#e0a48c]/[0.06] p-4 text-sm ${ERROR_TEXT_CLASSES}`}
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-6 border-t border-graphite/60 pt-8">
        <Button type="submit" variant="solid" disabled={submitting}>
          Request reservation
        </Button>
        <p className="max-w-xs text-[0.625rem] uppercase leading-relaxed tracking-[0.2em] text-mist">
          No payment. The concierge confirms every reservation personally.
        </p>
      </div>
    </form>
  );
}
