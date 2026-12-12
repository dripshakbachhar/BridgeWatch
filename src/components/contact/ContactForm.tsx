'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';

interface FormValues {
  name: string;
  email: string;
  organization: string;
  topic: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  organization: '',
  topic: 'Engineering Collaboration',
  subject: '',
  message: '',
};

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<FormValues | null>(null);

  function validate(next: FormValues): FormErrors {
    const nextErrors: FormErrors = {};
    if (next.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (next.subject.trim().length < 4) {
      nextErrors.subject = 'Please provide a concise subject (at least 4 characters).';
    }
    if (next.message.trim().length < 20) {
      nextErrors.message = 'Please share brief engineering context (at least 20 characters).';
    }
    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmittedRecord(null);
      return;
    }

    setSubmittedRecord(values);
    setValues(INITIAL_VALUES);
  }

  return (
    <div className="space-y-8">
      {submittedRecord && (
        <div
          role="status"
          aria-live="polite"
          className="border border-[var(--bw-olive)] bg-[var(--bw-olive)]/12 p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bw-olive)]" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-xl text-[var(--bw-charcoal)]">
                Enquiry prepared for {submittedRecord.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                Your form validation succeeded locally. Because this public site currently operates without a hosted mail-relay backend or published studio email address, no automated email was transmitted from your browser. To connect directly with the BridgeWatch engineering initiative, please open a thread or technical issue on GitHub referencing subject{' '}
                <span className="font-mono text-xs text-[var(--bw-charcoal)]">
                  &ldquo;{submittedRecord.subject}&rdquo;
                </span>
                .
              </p>
              <a
                href={`${SITE_CONFIG.githubUrl}/issues/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 border border-[var(--bw-charcoal)] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] hover:bg-[var(--bw-charcoal)] hover:text-[var(--bw-ivory)]"
              >
                Continue on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
              Full Name *
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              placeholder="e.g. Aarav Shrestha"
              className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
            />
            {errors.name && (
              <p id="contact-name-error" className="mt-1.5 font-mono text-xs text-[var(--bw-terracotta)]">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
              Email Address *
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              placeholder="name@organization.org"
              className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
            />
            {errors.email && (
              <p id="contact-email-error" className="mt-1.5 font-mono text-xs text-[var(--bw-terracotta)]">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-org" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
              Organization / University
            </label>
            <input
              id="contact-org"
              name="organization"
              type="text"
              value={values.organization}
              onChange={(e) => setValues({ ...values, organization: e.target.value })}
              placeholder="Optional"
              className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
              Enquiry Scope
            </label>
            <select
              id="contact-topic"
              name="topic"
              value={values.topic}
              onChange={(e) => setValues({ ...values, topic: e.target.value })}
              className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
            >
              <option value="Engineering Collaboration">Engineering Collaboration</option>
              <option value="Research Partnership">Research Partnership</option>
              <option value="Academic Collaboration">Academic Collaboration</option>
              <option value="Technical Discussion">Technical Discussion</option>
              <option value="Project Enquiry">Project Enquiry</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
            Subject *
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={values.subject}
            onChange={(e) => setValues({ ...values, subject: e.target.value })}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            placeholder="e.g. SRN dataset verification or SHM experiment feedback"
            className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
          />
          {errors.subject && (
            <p id="contact-subject-error" className="mt-1.5 font-mono text-xs text-[var(--bw-terracotta)]">
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className="block font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-charcoal)]">
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            value={values.message}
            onChange={(e) => setValues({ ...values, message: e.target.value })}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            placeholder="Describe your research question, dataset, or collaboration interest..."
            className="mt-2 w-full border border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-sm text-[var(--bw-charcoal)]"
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1.5 font-mono text-xs text-[var(--bw-terracotta)]">
              {errors.message}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--bw-rule)] pt-4">
          <p className="text-xs text-[var(--bw-charcoal-soft)]">
            Required fields marked with *. No external analytics or hidden tracking.
          </p>
          <button
            type="submit"
            className="bg-[var(--bw-charcoal)] px-6 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] transition-colors hover:bg-[var(--bw-terracotta)]"
          >
            Validate &amp; Prepare Enquiry
          </button>
        </div>
      </form>
    </div>
  );
}
