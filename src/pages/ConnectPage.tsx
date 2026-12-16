import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  RotateCcw,
  Send,
} from 'lucide-react';
import { profile } from '../data/portfolio';
import { StatusSwitcher } from '../components/StatusSwitcher';
import { Reveal } from '../components/ui/Reveal';
import { MagneticButton } from '../components/ui/MagneticButton';
import { useSound } from '../context/SoundContext';
import { useToast } from '../context/ToastContext';
import { copyText } from '../lib/utils';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

type SubmitState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'error'; message: string }
  | { status: 'sent'; firstName: string; email: string }
  | { status: 'draft'; draftHref: string; draftText: string };

const EMPTY: FormValues = { name: '', email: '', subject: '', message: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email, like you@company.com.';
  }
  if (values.subject.trim().length < 3) {
    errors.subject = 'Add a short subject (at least 3 characters).';
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Tell me a little more (at least 10 characters).';
  }
  return errors;
}

const FIELDS: {
  name: FieldName;
  index: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  maxLength: number;
  type: string;
  multiline?: boolean;
}[] = [
  {
    name: 'name',
    index: '01',
    label: 'name',
    placeholder: 'Your name',
    autoComplete: 'name',
    maxLength: 80,
    type: 'text',
  },
  {
    name: 'email',
    index: '02',
    label: 'email',
    placeholder: 'you@company.com',
    autoComplete: 'email',
    maxLength: 120,
    type: 'email',
  },
  {
    name: 'subject',
    index: '03',
    label: 'subject',
    placeholder: 'Role, project, or idea',
    autoComplete: 'off',
    maxLength: 120,
    type: 'text',
  },
  {
    name: 'message',
    index: '04',
    label: 'message',
    placeholder: 'A few lines about the idea, role, or problem…',
    autoComplete: 'off',
    maxLength: 3000,
    type: 'textarea',
    multiline: true,
  },
];

export default function ConnectPage() {
  const { play } = useSound();
  const { notify } = useToast();
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submit, setSubmit] = useState<SubmitState>({ status: 'idle' });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const hasEndpoint = Boolean(profile.contact.endpointKey);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const draftMessage = useMemo(() => {
    return `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`;
  }, [values]);

  const handleCopyEmail = async () => {
    const ok = await copyText(profile.email);
    if (ok) {
      setCopiedEmail(true);
      notify('Email copied to clipboard');
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    } else {
      notify(`Email: ${profile.email}`);
    }
  };

  const handleChange =
    (field: FieldName) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = { ...values, [field]: event.target.value };
      setValues(next);
      if (errors[field]) {
        const fieldError = validate(next)[field];
        setErrors((prev) => ({ ...prev, [field]: fieldError }));
      }
      if (submit.status === 'error') setSubmit({ status: 'idle' });
    };

  const handleBlur = (field: FieldName) => {
    const fieldError = validate(values)[field];
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submit.status === 'sending') return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstError = (Object.keys(nextErrors) as FieldName[])[0];
    if (firstError) {
      document.getElementById(`contact-${firstError}`)?.focus();
      return;
    }

    const cleanName = values.name.trim();
    const cleanEmail = values.email.trim();
    const cleanSubject = values.subject.trim();
    const cleanMessage = values.message.trim();

    if (!hasEndpoint) {
      const subject = `[Portfolio] ${cleanSubject}`;
      const draftHref = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draftMessage)}`;
      setSubmit({
        status: 'draft',
        draftHref,
        draftText: `To: ${profile.email}\nSubject: ${subject}\n\n${draftMessage}`,
      });
      play('success');
      window.location.href = draftHref;
      return;
    }

    setSubmit({ status: 'sending' });
    try {
      const response = await fetch(profile.contact.web3formsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: profile.contact.endpointKey,
          subject: `[Portfolio] ${cleanSubject}`,
          from_name: `${cleanName} via portfolio`,
          name: cleanName,
          email: cleanEmail,
          replyto: cleanEmail,
          message: cleanMessage,
          botcheck: '',
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'The form service rejected the request.');
      }
      setSubmit({ status: 'sent', firstName: cleanName.split(/\s+/)[0], email: cleanEmail });
      setValues(EMPTY);
      setErrors({});
      play('success');
      notify('Message sent');
    } catch {
      setSubmit({
        status: 'error',
        message: 'Your message was not sent. Check your connection and try again, or email me directly.',
      });
      play('open');
    }
  };

  const resetForm = () => {
    setValues(EMPTY);
    setErrors({});
    setSubmit({ status: 'idle' });
  };

  const sending = submit.status === 'sending';

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 xl:px-12">
      {/* Heading */}
      <header>
        <Reveal>
          <div className="kicker flex items-center gap-3">
            <span className="text-accent">APP 06</span>
            <span className="h-px w-8 bg-white/15" aria-hidden="true" />
            <span>CONNECT</span>
            <span className="h-px w-8 bg-white/10" aria-hidden="true" />
            <span className="hidden text-mist-500 sm:inline">OPEN CHANNEL</span>
          </div>
        </Reveal>
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <Reveal delay={0.05} className="lg:col-span-8">
            <h1 className="display-tight text-[clamp(2.1rem,5.1vw,4.9rem)] text-mist-50">
              Have an interesting idea?
              <br />
              <span className="outline-text">Let&apos;s build something.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-1">
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-mist-400">
              I&apos;m open to conversations about full-stack roles, freelance builds, and product
              ideas that need a thoughtful engineer. Use the form or reach me directly.
            </p>
          </Reveal>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">
        {/* Direct channels */}
        <div className="min-w-0 lg:col-span-5">
          <Reveal className="relative mx-auto mb-5 w-full max-w-[520px] lg:mx-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[4%] rotate-[2deg] rounded-[26px] border border-dashed border-accent/25"
            />
            <figure className="relative overflow-hidden rounded-[21px] border border-white/12 bg-gradient-to-br from-accent/60 via-white/10 to-blue/40 p-[2px] shadow-[0_0_45px_rgba(143,140,255,0.12)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[19px] bg-[#0b0b10]">
                <img
                  src="/portrait.webp"
                  alt={`${profile.name}, ${profile.role}`}
                  width={993}
                  height={745}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_24%]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#09090b]/95 via-[#09090b]/10 to-transparent"
                />
                <figcaption className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-5 sm:bottom-5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[17px] font-medium leading-tight tracking-[-0.02em] text-white sm:text-lg">
                      {profile.name}
                    </p>
                    <p className="mt-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-accent-strong sm:text-[10px]">
                      {profile.role}
                    </p>
                  </div>
                  <p className="shrink-0 text-right font-mono leading-none text-white/85">
                    <span className="block text-[8px] tracking-[0.2em] text-white/45">BASE</span>
                    <span className="mt-1 block text-[11px] font-semibold tracking-[0.06em]">BLR</span>
                  </p>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          <Reveal>
            <div className="space-y-2.5">
              {/* Email */}
              <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.085] bg-white/[0.025] p-3.5 transition-colors hover:border-white/18 hover:bg-white/[0.04] sm:gap-4 sm:p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-mist-200 transition-colors group-hover:border-accent/30 group-hover:text-accent-strong">
                  <Mail size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 rounded-lg">
                  <span className="kicker block text-[8.5px] text-mist-500">Email</span>
                  <span className="mt-1 block truncate text-[13.5px] font-medium text-mist-100 transition-colors group-hover:text-white sm:text-[14px]">
                    {profile.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  title="Copy email address"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-mist-400 transition-colors hover:border-white/25 hover:text-white"
                >
                  {copiedEmail ? (
                    <Check size={14} className="text-mint" aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* GitHub */}
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-center gap-3 rounded-2xl border border-white/[0.085] bg-white/[0.025] p-3.5 transition-colors hover:border-white/18 hover:bg-white/[0.04] sm:gap-4 sm:p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-mist-200 transition-colors group-hover:border-accent/30 group-hover:text-accent-strong">
                  <Github size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="kicker block text-[8.5px] text-mist-500">GitHub</span>
                  <span className="mt-1 block truncate text-[13.5px] font-medium text-mist-100 group-hover:text-white sm:text-[14px]">
                    {profile.githubHandle}
                  </span>
                </span>
                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-mist-600 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </a>

              {/* LinkedIn */}
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-center gap-3 rounded-2xl border border-white/[0.085] bg-white/[0.025] p-3.5 transition-colors hover:border-white/18 hover:bg-white/[0.04] sm:gap-4 sm:p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-mist-200 transition-colors group-hover:border-accent/30 group-hover:text-accent-strong">
                  <Linkedin size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="kicker block text-[8.5px] text-mist-500">LinkedIn</span>
                  <span className="mt-1 block truncate text-[13.5px] font-medium text-mist-100 group-hover:text-white sm:text-[14px]">
                    Rajesh Anuragi
                  </span>
                </span>
                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-mist-600 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </a>

              {/* Resume */}
              <a
                href={profile.resume}
                download={profile.resumeFileName}
                className="group flex items-center gap-3 rounded-2xl border border-white/[0.085] bg-white/[0.025] p-3.5 transition-colors hover:border-white/18 hover:bg-white/[0.04] sm:gap-4 sm:p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-mist-200 transition-colors group-hover:border-accent/30 group-hover:text-accent-strong">
                  <FileDown size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="kicker block text-[8.5px] text-mist-500">Résumé</span>
                  <span className="mt-1 block truncate text-[13.5px] font-medium text-mist-100 group-hover:text-white sm:text-[14px]">
                    Rajesh Anuragi — PDF
                  </span>
                </span>
                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-mist-600 transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </a>

              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.05] px-4 py-3.5 text-[12.5px] text-mist-500">
                <MapPin size={15} className="shrink-0 text-mist-600" aria-hidden="true" />
                Based in {profile.location}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="mt-4 rounded-2xl border border-white/[0.075] bg-white/[0.018] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="kicker text-[8.5px] text-mist-500">Availability</p>
                <span className="font-mono text-[8.5px] text-mist-600">Tap to edit</span>
              </div>
              <StatusSwitcher className="mt-2.5 max-w-[300px]" align="left" />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-[12px] text-mist-500">
              <span>Prefer a quick overview?</span>
              <MagneticButton to="/projects" variant="ghost" className="min-h-9 px-0 py-1.5 text-[12.5px] text-mist-200">
                Open Project Lab
                <ArrowUpRight size={13} aria-hidden="true" />
              </MagneticButton>
            </div>
          </Reveal>
        </div>

        {/* Contact terminal */}
        <div className="min-w-0 lg:col-span-7">
          <Reveal delay={0.08} y={16}>
            <div className="panel overflow-hidden">
              <div className="flex h-11 items-center gap-3 border-b border-white/[0.075] bg-white/[0.025] px-4">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <p className="flex-1 truncate text-center font-mono text-[10px] text-mist-500">
                  visitor@ra-os <span className="text-mist-600">—</span> ~/connect/new-message
                </p>
                <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
                  ready
                </span>
              </div>

              <div className="p-5 sm:p-7">
                {(submit.status === 'sent' || submit.status === 'draft') && (
                  <div role="status" aria-live="polite" className="flex min-h-[430px] flex-col justify-center py-4">
                    {submit.status === 'sent' ? (
                      <>
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-mint/30 bg-mint/10 text-mint">
                          <CheckCircle2 size={22} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <p className="kicker mt-5 text-mint">Transmission complete</p>
                        <h2 className="display-tight mt-3 text-[clamp(2rem,4vw,3rem)] text-mist-50">
                          Message sent<span className="text-accent">.</span>
                        </h2>
                        <p className="mt-4 max-w-[48ch] text-[14.5px] leading-relaxed text-mist-300">
                          Thanks, {submit.firstName}. Your message is on its way. I&apos;ll reply to{' '}
                          <span className="font-medium text-mist-100">{submit.email}</span>.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={resetForm}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mist-50 px-5 text-[12.5px] font-semibold text-ink-950 transition-colors hover:bg-white"
                          >
                            <RotateCcw size={14} aria-hidden="true" />
                            Send another message
                          </button>
                          <MagneticButton to="/projects" variant="secondary" className="min-h-11">
                            Back to the work
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </MagneticButton>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
                          <Mail size={22} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <p className="kicker mt-5 text-accent">Draft ready</p>
                        <h2 className="display-tight mt-3 text-[clamp(2rem,4vw,3rem)] text-mist-50">
                          One step left<span className="text-accent">.</span>
                        </h2>
                        <p className="mt-4 max-w-[52ch] text-[14.5px] leading-relaxed text-mist-300">
                          Your mail app should open with the message filled in. Press send there to
                          finish. If nothing opened, copy the draft or open it again.
                        </p>
                        <pre className="thin-scroll mt-5 max-h-[150px] overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-black/25 p-3.5 font-mono text-[10.5px] leading-relaxed text-mist-400">
                          {submit.draftText}
                        </pre>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          <a
                            href={submit.draftHref}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mist-50 px-5 text-[12.5px] font-semibold text-ink-950 transition-colors hover:bg-white"
                          >
                            <Mail size={14} aria-hidden="true" />
                            Open draft again
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await copyText(submit.draftText);
                              notify(ok ? 'Draft copied to clipboard' : 'Could not copy the draft');
                            }}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/14 bg-white/[0.035] px-5 text-[12.5px] font-medium text-mist-100 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
                          >
                            <Copy size={14} aria-hidden="true" />
                            Copy draft
                          </button>
                          <button
                            type="button"
                            onClick={() => setSubmit({ status: 'idle' })}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[12.5px] font-medium text-mist-400 transition-colors hover:text-white"
                          >
                            Edit message
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {submit.status !== 'sent' && submit.status !== 'draft' && (
                  <form noValidate onSubmit={handleSubmit} aria-label="Contact form">
                    <div className="mb-6 flex items-start justify-between gap-4">
                      <div>
                        <p className="kicker text-[9px] text-accent">New message</p>
                        <h2 className="mt-2 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em] text-mist-50">
                          Start a conversation.
                        </h2>
                      </div>
                      <span className="hidden shrink-0 rounded-full border border-white/[0.08] px-2.5 py-1 font-mono text-[9px] text-mist-500 sm:inline-flex">
                        4 fields
                      </span>
                    </div>

                    {submit.status === 'error' && (
                      <div
                        role="alert"
                        className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/[0.07] px-3.5 py-3 text-[12.5px] leading-relaxed text-mist-200"
                      >
                        <AlertCircle size={15} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
                        <p>
                          {submit.message}{' '}
                          <a
                            href={`mailto:${profile.email}`}
                            className="font-medium text-white underline decoration-white/30 underline-offset-4"
                          >
                            {profile.email}
                          </a>
                        </p>
                      </div>
                    )}

                    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                      {FIELDS.slice(0, 2).map((field) => (
                        <div key={field.name}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <label
                              htmlFor={`contact-${field.name}`}
                              className="flex items-baseline gap-2 font-mono text-[10px] text-mist-400"
                            >
                              <span className="text-accent">{field.index}</span>
                              <span>{field.label}</span>
                            </label>
                            {errors[field.name] && (
                              <span
                                id={`contact-${field.name}-error`}
                                role="alert"
                                className="text-[10.5px] leading-snug text-danger"
                              >
                                {errors[field.name]}
                              </span>
                            )}
                          </div>
                          <input
                            id={`contact-${field.name}`}
                            name={field.name}
                            type={field.type}
                            value={values[field.name]}
                            onChange={handleChange(field.name)}
                            onBlur={() => handleBlur(field.name)}
                            placeholder={field.placeholder}
                            autoComplete={field.autoComplete}
                            maxLength={field.maxLength}
                            disabled={sending}
                            aria-invalid={Boolean(errors[field.name])}
                            aria-describedby={
                              errors[field.name] ? `contact-${field.name}-error` : undefined
                            }
                            className="field-input mt-1"
                            required
                          />
                        </div>
                      ))}

                      {FIELDS.slice(2).map((field) => (
                        <div key={field.name} className="sm:col-span-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <label
                              htmlFor={`contact-${field.name}`}
                              className="flex items-baseline gap-2 font-mono text-[10px] text-mist-400"
                            >
                              <span className="text-accent">{field.index}</span>
                              <span>{field.label}</span>
                            </label>
                            {errors[field.name] ? (
                              <span
                                id={`contact-${field.name}-error`}
                                role="alert"
                                className="text-[10.5px] leading-snug text-danger"
                              >
                                {errors[field.name]}
                              </span>
                            ) : field.multiline ? (
                              <span className="font-mono text-[9px] tabular-nums text-mist-600">
                                {values.message.length} / {field.maxLength}
                              </span>
                            ) : null}
                          </div>
                          {field.multiline ? (
                            <textarea
                              id={`contact-${field.name}`}
                              name={field.name}
                              value={values[field.name]}
                              onChange={handleChange(field.name)}
                              onBlur={() => handleBlur(field.name)}
                              placeholder={field.placeholder}
                              rows={5}
                              maxLength={field.maxLength}
                              disabled={sending}
                              aria-invalid={Boolean(errors[field.name])}
                              aria-describedby={
                                errors[field.name] ? `contact-${field.name}-error` : undefined
                              }
                              className="field-input mt-1 min-h-[124px] resize-y"
                              required
                            />
                          ) : (
                            <input
                              id={`contact-${field.name}`}
                              name={field.name}
                              type={field.type}
                              value={values[field.name]}
                              onChange={handleChange(field.name)}
                              onBlur={() => handleBlur(field.name)}
                              placeholder={field.placeholder}
                              autoComplete={field.autoComplete}
                              maxLength={field.maxLength}
                              disabled={sending}
                              aria-invalid={Boolean(errors[field.name])}
                              aria-describedby={
                                errors[field.name] ? `contact-${field.name}-error` : undefined
                              }
                              className="field-input mt-1"
                              required
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-mist-50 px-5 text-[13px] font-semibold text-ink-950 shadow-[0_10px_34px_-14px_rgba(245,245,247,0.45)] transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:min-w-[196px]"
                      >
                        {sending ? (
                          <>
                            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                            Sending…
                          </>
                        ) : (
                          <>
                            {hasEndpoint ? 'Send message' : 'Open email draft'}
                            <Send size={14} aria-hidden="true" />
                          </>
                        )}
                      </button>
                      <p className="max-w-[40ch] text-[11px] leading-relaxed text-mist-500">
                        {hasEndpoint
                          ? 'Your message goes straight to my inbox. I reply to the address you enter.'
                          : 'This opens your mail app with the message ready to send. Nothing is stored on this site.'}
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
