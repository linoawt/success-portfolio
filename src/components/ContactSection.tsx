import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, Mail, Send } from 'lucide-react';
import { INQUIRY_DISCIPLINES } from '../data/portfolioData';
import { submitPublicInquiry } from '../lib/portfolioStore';
import type { SiteSettings } from '../types/cms';
import {
  formatMailtoHref,
  validateContactForm,
  type ContactFormInput,
  type SubmittedInquiry,
} from '../utils/portfolioLogic';

interface ContactSectionProps {
  settings: SiteSettings;
  selectedDiscipline: string;
  onDisciplineChange: (discipline: string) => void;
}

interface ConfirmationState extends SubmittedInquiry {
  emailDispatched: boolean;
}

export function ContactSection({
  settings,
  selectedDiscipline,
  onDisciplineChange,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<ConfirmationState | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!copiedEmail) return;
    const timer = window.setTimeout(() => setCopiedEmail(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedEmail]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.ownerEmail);
      setCopiedEmail(true);
    } catch {
      setCopiedEmail(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError('');
    const input: ContactFormInput = {
      name,
      email,
      discipline: selectedDiscipline,
      message,
    };

    const result = validateContactForm(input);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const saved = await submitPublicInquiry(input);
      const entry: ConfirmationState = {
        id: saved.id,
        name: input.name.trim(),
        email: input.email.trim(),
        discipline: input.discipline.trim(),
        message: input.message.trim(),
        submittedAt: saved.submittedAt,
        emailDispatched: saved.emailDispatched,
      };
      setSubmitted(entry);
      setName('');
      setEmail('');
      setMessage('');
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message && !error.message.startsWith('{')
          ? error.message
          : `Unable to send your message right now. Please email ${settings.ownerEmail} directly.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-28"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left info column */}
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[var(--ink-subtle)]">Contact</p>
          <h2
            id="contact-heading"
            className="font-display headline-balance mt-2 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
          >
            Let’s Build Something Lasting
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Reach out for software development engagements, cybersecurity reviews,
            brand identity design, bespoke illustration, or partnerships with{' '}
            <span className="font-medium text-[var(--ink)]">{settings.studioName}</span>.
          </p>

          <div className="mt-8 border-t border-[var(--border)] pt-6">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Direct Email</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${settings.ownerEmail}`}
                className="font-display text-lg font-semibold text-[var(--ink)] hover:text-[var(--accent)] transition-colors break-all"
              >
                {settings.ownerEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--border)] pt-6">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Location &amp; Hours</p>
            <p className="mt-1.5 text-sm text-[var(--ink)]">{settings.location}</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{settings.availability}</p>
          </div>
        </div>

        {/* Right form column */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              className="animate-modal-in rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--cta-bg)] text-[var(--cta-fg)]">
                <Check className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold tracking-tight text-[var(--ink)]">
                Message Received
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                Thank you, <span className="font-medium text-[var(--ink)]">{submitted.name}</span>.
                Your inquiry regarding{' '}
                <span className="font-medium text-[var(--ink)]">{submitted.discipline}</span>{' '}
                has been securely delivered to our private inbox
                {submitted.emailDispatched
                  ? ` and forwarded to ${settings.ownerEmail}.`
                  : '. You can also send a direct copy from your email client below.'}
              </p>

              <div className="mt-6 space-y-2 border-y border-[var(--border)] py-4 text-sm">
                <p>
                  <span className="text-[var(--ink-subtle)]">From: </span>
                  <span className="text-[var(--ink)]">{submitted.email}</span>
                </p>
                <p className="leading-relaxed text-[var(--ink-muted)]">
                  “{submitted.message}”
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={formatMailtoHref(settings.ownerEmail, submitted)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-medium text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] transition-colors whitespace-nowrap shrink-0"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Open in Email App</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="inline-flex min-h-11 items-center rounded-md border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[var(--ink)]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[var(--ink)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@organization.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-discipline"
                  className="block text-xs font-medium text-[var(--ink)]"
                >
                  Inquiry Focus
                </label>
                <select
                  id="contact-discipline"
                  name="discipline"
                  value={selectedDiscipline}
                  onChange={(e) => {
                    onDisciplineChange(e.target.value);
                    if (errors.discipline) {
                      setErrors((prev) => ({ ...prev, discipline: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.discipline)}
                  aria-describedby={errors.discipline ? 'contact-discipline-error' : undefined}
                  className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {INQUIRY_DISCIPLINES.map((discipline) => (
                    <option key={discipline} value={discipline}>
                      {discipline}
                    </option>
                  ))}
                </select>
                {errors.discipline && (
                  <p
                    id="contact-discipline-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.discipline}</span>
                  </p>
                )}
              </div>

              <div className="mt-6">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[var(--ink)]"
                >
                  Project Details
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Share goals, scope, or timeline for your project..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="mt-2 block w-full resize-y rounded-md border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none"
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="mt-5 flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[var(--ink-subtle)]">
                  Messages go directly to our private inbox &amp; prepare a draft for{' '}
                  {settings.ownerEmail}.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
