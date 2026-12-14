"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  useForm,
  useWatch,
  type SubmitErrorHandler,
  type SubmitHandler,
} from "react-hook-form";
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
 * already renders both branches of `ReservationResult`.
 */
export async function submitReservation(
  draft: ReservationDraft,
): Promise<ReservationResult> {
  void draft;
  return { ok: true };
}

/** Form state uses `model`; the API-shaped draft calls it `modelSlug`. */
type ReservationFormValues = {
  name: string;
  email: string;
  model: string;
  message: string;
};

const FIELD_ORDER = ["name", "email", "model", "message"] as const;
type FieldName = (typeof FIELD_ORDER)[number];

const FIELD_COPY: Record<FieldName, { missing: string; invalid?: string }> = {
  name: { missing: "Enter your name." },
  email: {
    missing: "Enter your email address.",
    invalid: "Enter a valid email address.",
  },
  model: { missing: "Choose a model." },
  message: { missing: "Add a message." },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_LIMIT = 1200;

const INPUT_CLASSES =
  "mt-3 w-full border-b border-graphite bg-transparent pb-3 pt-2 text-base text-porcelain caret-champagne placeholder:text-mist/35 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-expo)] focus:border-champagne focus:outline-none aria-[invalid=true]:border-[#e0a48c]";
const ERROR_TEXT_CLASSES = "text-[#e0a48c]";

function Field({
  id,
  index,
  label,
  error,
  valid,
  hint,
  children,
}: {
  id: string;
  index: string;
  label: string;
  error?: string;
  valid: boolean;
  hint?: { id: string; text: string };
  children: ReactNode;
}) {
  return (
    <div data-reserve-field={label.toLowerCase()} className="group">
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="text-[0.625rem] tabular-nums tracking-[0.2em] text-champagne/70">
            {index}
          </span>
          <label
            htmlFor={id}
            className="block text-[0.6875rem] uppercase tracking-[0.3em] text-mist"
          >
            {label}
          </label>
        </div>
        <span
          aria-hidden="true"
          className={`text-xs transition-colors duration-[var(--dur-base)] motion-reduce:transition-none ${
            error ? ERROR_TEXT_CLASSES : valid ? "text-champagne" : "text-mist/30"
          }`}
        >
          {error ? "!" : valid ? "✓" : "—"}
        </span>
      </div>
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

function describedBy(id: string, hintId?: string, error?: string) {
  return [hintId, error ? `${id}-error` : null].filter(Boolean).join(" ");
}

/**
 * The reservation request - a client island on the /reserve server page.
 *
 * React Hook Form owns field state, validation and focus. Rendering stays a
 * two-column editorial plate: 01 for who is asking, 02 for what they want,
 * with a progress rule driven by the filled fields. The accessible contract
 * is unchanged - errors are linked with aria-describedby, the summary takes
 * focus on a failed submit, and links in it focus the offending field.
 * `submitReservation` remains the documented backend seam.
 */
export function ReserveForm({
  models,
  defaultModelSlug,
}: {
  models: readonly ReserveModelOption[];
  defaultModelSlug?: string;
}) {
  const pendingFocus = useRef<
    "summary" | "form-error" | "confirmation" | "first-field" | null
  >(null);
  const [confirmation, setConfirmation] = useState<ReservationDraft | null>(
    null,
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Ref callbacks only run on the client: the attribute marks when React
  // Hook Form's handlers are attached. Server HTML is readable before this,
  // but validation only exists after hydration.
  const markReady = useCallback((node: HTMLFormElement | null) => {
    node?.setAttribute("data-reserve-ready", "");
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormValues>({
    defaultValues: {
      name: "",
      email: "",
      model: defaultModelSlug ?? "",
      message: "",
    },
    mode: "onTouched",
    // The summary takes focus instead of the first field - a longer form
    // needs the list of problems before the individual input.
    shouldFocusError: false,
  });

  const watched = useWatch({ control });
  const filled = FIELD_ORDER.filter((field) => Boolean(watched[field]?.trim()))
    .length;

  function focusIfPending(target: NonNullable<typeof pendingFocus.current>, node: HTMLElement | null) {
    if (!node || pendingFocus.current !== target) return;
    pendingFocus.current = null;
    node.focus();
  }

  const onValid: SubmitHandler<ReservationFormValues> = async (data) => {
    const draft: ReservationDraft = {
      name: data.name.trim(),
      email: data.email.trim(),
      modelSlug: data.model,
      message: data.message.trim(),
    };

    setFormError(null);
    const result = await submitReservation(draft);
    if (result.ok) {
      setConfirmation(draft);
      pendingFocus.current = "confirmation";
    } else {
      setFormError(result.message);
      pendingFocus.current = "form-error";
    }
  };

  const onInvalid: SubmitErrorHandler<ReservationFormValues> = () => {
    pendingFocus.current = "summary";
  };

  function handleReset() {
    pendingFocus.current = "first-field";
    reset();
    setConfirmation(null);
    setFormError(null);
  }

  const nameField = register("name", {
    required: FIELD_COPY.name.missing,
    validate: (value) =>
      value.trim().length > 0 || FIELD_COPY.name.missing,
  });
  const emailField = register("email", {
    required: FIELD_COPY.email.missing,
    pattern: {
      value: EMAIL_PATTERN,
      message: FIELD_COPY.email.invalid ?? FIELD_COPY.email.missing,
    },
  });
  const modelField = register("model", { required: FIELD_COPY.model.missing });
  const messageField = register("message", {
    maxLength: { value: MESSAGE_LIMIT, message: "Keep it under 1,200 characters." },
  });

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

        <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-champagne/20 pt-6 text-xs md:grid-cols-2">
          <div className="flex items-baseline justify-between gap-4 border-b border-graphite/40 pb-3">
            <dt className="text-[0.625rem] uppercase tracking-[0.2em] text-mist">
              Requested
            </dt>
            <dd className="tabular-nums text-porcelain">
              {model?.name ?? "VEYRA"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-graphite/40 pb-3">
            <dt className="text-[0.625rem] uppercase tracking-[0.2em] text-mist">
              Reply to
            </dt>
            <dd className="truncate text-porcelain">{confirmation.email}</dd>
          </div>
        </dl>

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
      ref={markReady}
      data-reserve-form=""
      aria-label="Reservation request"
      aria-busy={isSubmitting || undefined}
      noValidate
      onSubmit={(event) => handleSubmit(onValid, onInvalid)(event)}
      className="flex flex-col gap-10"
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
                    setFocus(name);
                  }}
                  className={`text-sm underline underline-offset-4 transition-colors duration-[var(--dur-fast)] hover:text-porcelain ${ERROR_TEXT_CLASSES}`}
                >
                  {errors[name]?.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div data-reserve-progress="" className="border-t border-graphite/40 pt-5">
        <div className="flex items-baseline justify-between gap-6">
          <p className="text-[0.6875rem] uppercase tracking-[0.3em] text-mist">
            Your reservation
          </p>
          <p className="text-[0.625rem] tabular-nums tracking-[0.2em] text-champagne">
            {String(filled).padStart(2, "0")} / 04
          </p>
        </div>
        <div className="mt-4 h-px w-full bg-graphite/60">
          <div
            aria-hidden="true"
            className="h-px w-full origin-left bg-champagne transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] motion-reduce:transition-none"
            style={{ transform: `scaleX(${filled / FIELD_ORDER.length})` }}
          />
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
        <section aria-labelledby="reserve-identity-title">
          <h3
            id="reserve-identity-title"
            className="text-[0.625rem] uppercase tracking-[0.3em] text-champagne/70"
          >
            01 — Identity
          </h3>
          <div className="mt-8 flex flex-col gap-10">
            <Field
              id="reserve-name"
              index="01"
              label="Name"
              error={errors.name?.message}
              valid={Boolean(watched.name?.trim()) && !errors.name}
            >
              <input
                id="reserve-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describedBy(
                  "reserve-name",
                  undefined,
                  errors.name?.message,
                )}
                className={INPUT_CLASSES}
                {...nameField}
                ref={(node) => {
                  nameField.ref(node);
                  focusIfPending("first-field", node);
                }}
              />
            </Field>

            <Field
              id="reserve-email"
              index="02"
              label="Email"
              error={errors.email?.message}
              valid={Boolean(watched.email?.trim()) && !errors.email}
            >
              <input
                id="reserve-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy(
                  "reserve-email",
                  undefined,
                  errors.email?.message,
                )}
                className={INPUT_CLASSES}
                {...emailField}
              />
            </Field>
          </div>
        </section>

        <section aria-labelledby="reserve-request-title">
          <h3
            id="reserve-request-title"
            className="text-[0.625rem] uppercase tracking-[0.3em] text-champagne/70"
          >
            02 — Request
          </h3>
          <div className="mt-8 flex flex-col gap-10">
            <Field
              id="reserve-model"
              index="03"
              label="Model"
              error={errors.model?.message}
              valid={Boolean(watched.model) && !errors.model}
            >
              <div className="relative">
                <select
                  id="reserve-model"
                  aria-invalid={errors.model ? true : undefined}
                  aria-describedby={describedBy(
                    "reserve-model",
                    undefined,
                    errors.model?.message,
                  )}
                  className={`${INPUT_CLASSES} appearance-none pr-8`}
                  {...modelField}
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
                  className="pointer-events-none absolute bottom-3 right-0 text-xs text-champagne"
                >
                  ▾
                </span>
              </div>
            </Field>

            <Field
              id="reserve-message"
              index="04"
              label="Message"
              error={errors.message?.message}
              valid={Boolean(watched.message?.trim()) && !errors.message}
              hint={{
                id: "reserve-message-hint",
                text: "Optional - the configuration, the timing, anything the concierge should know.",
              }}
            >
              <div className="relative">
                <textarea
                  id="reserve-message"
                  rows={3}
                  placeholder="Tell the concierge what you have in mind"
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={describedBy(
                    "reserve-message",
                    "reserve-message-hint",
                    errors.message?.message,
                  )}
                  className={`${INPUT_CLASSES} resize-none pb-8`}
                  {...messageField}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-0 text-[0.625rem] tabular-nums tracking-[0.1em] text-mist/80"
                >
                  {String(watched.message?.length ?? 0).padStart(4, "0")} / {MESSAGE_LIMIT}
                </span>
              </div>
            </Field>
          </div>
        </section>
      </div>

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
        <Button type="submit" variant="solid" disabled={isSubmitting}>
          Request reservation
        </Button>
        <p className="max-w-xs text-[0.625rem] uppercase leading-relaxed tracking-[0.2em] text-mist">
          No payment. The concierge confirms every reservation personally.
        </p>
      </div>
    </form>
  );
}
