import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  X,
} from 'lucide-react';
import { database } from '../../services/drawboardStorage';
import { createSubmissionId } from '../../utils/submissionId';
import type { InquiryFormData, PortfolioConfig, SocialLink } from '../../types/portfolio';
import {
  buildGmailWebComposeUrl,
  copyTextToClipboard,
  handleGmailComposeClick,
  validateInquiryForm,
} from '../../utils/portfolioLogic';

const EMPTY_INQUIRY: InquiryFormData = { name: '', email: '', role: '', message: '' };

interface ProfileHeroProps {
  config: PortfolioConfig;
  hirePopoverOpen: boolean;
  onToggleHirePopover: (open: boolean) => void;
  onOpenResume: () => void;
  onNotify: (message: string) => void;
}

function SocialGlyph({ id }: { id: SocialLink['id'] }) {
  switch (id) {
    case 'mail':
      return <Mail className="w-[17px] h-[17px]" />;
    case 'linkedin':
      return <Linkedin className="w-[17px] h-[17px]" />;
    case 'github':
      return <Github className="w-[17px] h-[17px]" />;
  }
}

export function ProfileHero({
  config,
  hirePopoverOpen,
  onToggleHirePopover,
  onOpenResume,
  onNotify,
}: ProfileHeroProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [formData, setFormData] = useState(EMPTY_INQUIRY);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const requestId = useRef<string | null>(null);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof InquiryFormData, string>>>({});
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [config.avatarUrl]);

  useEffect(() => {
    if (!hirePopoverOpen || sending) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleHirePopover(false);
        setShowInquiryForm(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onToggleHirePopover(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [hirePopoverOpen, onToggleHirePopover, sending]);

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(config.email);
    if (ok) {
      setCopiedEmail(true);
      onNotify(`Copied ${config.email}`);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSubmitError('');
    const result = validateInquiryForm(formData);
    setFormErrors(result.errors);
    if (!result.valid) return;

    setSending(true);
    try {
      requestId.current ??= createSubmissionId();
      await database.requestCall(requestId.current, formData);
      requestId.current = null;
      setFormData(EMPTY_INQUIRY);
      setSubmitted(true);
      onNotify('Call request received.');
    } catch {
      setSubmitError(`Couldn’t confirm your request. Try again or email ${config.email}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="about" className="px-5 sm:px-10 pt-2 pb-10 scroll-mt-20">
      {/* Profile row */}
      <section aria-label="Profile" className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div className="flex items-start gap-5">
          <div className="sketchy-card w-[102px] h-[102px] sm:w-[112px] sm:h-[112px] p-[4px] shrink-0">
            <div
              className="w-full h-full overflow-hidden border"
              style={{
                borderRadius: '12px 18px 10px 20px / 18px 10px 20px 12px',
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              {avatarFailed ? (
                <div className="w-full h-full flex items-center justify-center font-display text-2xl font-semibold bg-gradient-to-br from-zinc-800 via-zinc-900 to-black text-white">
                  {config.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)}
                </div>
              ) : (
                <img
                  src={config.avatarUrl}
                  alt={config.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-full h-full object-cover object-[50%_54%] scale-[1.08]"
                />
              )}
            </div>
          </div>

          <div className="min-w-0 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="font-display text-[26px] sm:text-[30px] font-semibold tracking-tight leading-tight text-luxury-gradient"
              >
                {config.fullName}
              </h1>
              <span
                className="inline-flex items-center justify-center shrink-0 translate-y-[1px]"
                title="Verified"
                aria-label="Verified"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 1.8l2.12 1.9 2.83-.28.94 2.68 2.65 1.03-.42 2.81 1.72 2.26-1.72 2.26.42 2.81-2.65 1.03-.94 2.68-2.83-.28L12 22.2l-2.12-1.9-2.83.28-.94-2.68-2.65-1.03.42-2.81L2.16 12l1.72-2.26-.42-2.81 2.65-1.03.94-2.68 2.83.28L12 1.8z"
                    fill="var(--text-primary)"
                  />
                  <path
                    d="M8.85 12.15l2.1 2.1 4.3-4.5"
                    stroke="var(--bg-canvas)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {config.pronouns && (
                <span className="text-[13px] ml-0.5" style={{ color: 'var(--text-muted)' }}>
                  {config.pronouns}
                </span>
              )}
            </div>
            <p className="mt-1 text-[15px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              {config.role}
            </p>
            <p
              className="mt-1 inline-flex items-center gap-1.5 text-[13.5px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{config.location}</span>
            </p>
          </div>
        </div>

        {/* Right availability status */}
        <div className="flex sm:flex-col items-center sm:items-end justify-start pt-1 shrink-0">
          <div className="inline-flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>{config.availability}</span>
          </div>
        </div>
      </section>

      {/* About prose */}
      <section className="mt-10">
        <h2 className="sr-only">About</h2>
        <div
          className="space-y-1.5 text-[15px] sm:text-[15.5px] leading-[1.68] max-w-[76ch]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {config.aboutLines.map((line, index) => (
            <p
              key={`${index}-${line.slice(0, 12)}`}
              className={index === 0 ? 'font-medium' : ''}
              style={index === 0 ? { color: 'var(--text-primary)' } : undefined}
            >
              {line}
            </p>
          ))}
        </div>
      </section>

      {/* Contact action row */}
      <section id="contact" className="mt-8 scroll-mt-24">
        <h2 className="sr-only">Contact</h2>
        <div className="relative flex flex-wrap items-center gap-3 sm:gap-4" ref={popoverRef}>
          <button
            type="button"
            onClick={() => {
              onToggleHirePopover(!hirePopoverOpen);
              setSubmitted(false);
            }}
            aria-expanded={hirePopoverOpen}
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border text-[13.5px] font-medium transition-transform duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--text-primary)',
              color: 'var(--bg-canvas)',
              borderColor: 'transparent',
            }}
          >
            <span>Hire me</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          {/* Quick Hire me popover; shifts to a centered scrollable dialog when the inquiry form opens so buttons never clip */}
          {hirePopoverOpen && (
            <div
              className={
                showInquiryForm
                  ? 'fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]'
                  : 'contents'
              }
            >
              <div
                role="dialog"
                aria-label="Hire me options"
                className={
                  showInquiryForm
                    ? 'animate-dialog-in relative w-full max-w-[400px] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border p-5'
                    : 'animate-popover-in absolute left-0 top-[calc(100%+12px)] z-[60] w-[min(360px,calc(100vw-2.5rem))] rounded-2xl border p-5'
                }
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    className="font-display text-[17px] font-semibold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {config.hireModalTitle}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {config.hireModalBody}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleHirePopover(false);
                    setShowInquiryForm(false);
                  }}
                  disabled={sending}
                  aria-label="Close Hire me dialog"
                  className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!showInquiryForm ? (
                <>
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setShowInquiryForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--text-primary)',
                        color: 'var(--bg-canvas)',
                      }}
                    >
                      <span>Request a call</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleHirePopover(false)}
                      className="h-9 px-3 text-[13px] font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Not now
                    </button>
                  </div>

                  <div
                    className="mt-4 pt-3.5 border-t flex items-center justify-between gap-2"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer hover:opacity-80 truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span className="truncate">{config.email}</span>
                      {copiedEmail ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>
                  </div>
                </>
              ) : submitted ? (
                <div className="mt-4 pt-3.5 border-t space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                  <p className="text-[13.5px] font-medium text-emerald-500">
                    Thanks, your call request was received.
                  </p>
                  <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                    Reach out anytime at {config.email} or close this card to keep exploring.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setShowInquiryForm(false);
                      onToggleHirePopover(false);
                    }}
                    className="h-9 px-4 rounded-lg border text-[13px] font-medium cursor-pointer"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} onChange={() => {
                  requestId.current = null;
                  setSubmitError('');
                }} aria-busy={sending} className="mt-4 pt-3.5 border-t" style={{ borderColor: 'var(--border-hairline)' }} noValidate>
                  <fieldset disabled={sending} className="space-y-3">
                    <div>
                      <label htmlFor="hire-name" className="block text-[12px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Your name
                      </label>
                      <input
                        id="hire-name"
                        autoComplete="name"
                        maxLength={80}
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Maya Patel"
                        className="w-full h-9 px-3 rounded-lg border text-[13px] bg-transparent outline-none focus:border-[var(--text-primary)]"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                      {formErrors.name && (
                        <p className="mt-1 text-[12px] text-rose-500">{formErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="hire-email" className="block text-[12px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Email
                      </label>
                      <input
                        id="hire-email"
                        autoComplete="email"
                        maxLength={254}
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="maya@company.com"
                        className="w-full h-9 px-3 rounded-lg border text-[13px] bg-transparent outline-none focus:border-[var(--text-primary)]"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-[12px] text-rose-500">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="hire-role" className="block text-[12px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Role
                      </label>
                      <input
                        id="hire-role"
                        type="text"
                        required
                        maxLength={100}
                        value={formData.role}
                        onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
                        placeholder="e.g. Frontend engineer"
                        className="w-full h-9 px-3 rounded-lg border text-[13px] bg-transparent outline-none focus:border-[var(--text-primary)]"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                      {formErrors.role && (
                        <p className="mt-1 text-[12px] text-rose-500">{formErrors.role}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="hire-message" className="block text-[12px] font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                        Your request
                      </label>
                      <textarea
                        id="hire-message"
                        maxLength={2000}
                        required
                        rows={3}
                        value={formData.message}
                        onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                        placeholder="What would you like to discuss on the call?"
                        className="w-full px-3 py-2 rounded-lg border text-[13px] bg-transparent outline-none focus:border-[var(--text-primary)] resize-none"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                      {formErrors.message && (
                        <p className="mt-1 text-[12px] text-rose-500">{formErrors.message}</p>
                      )}
                    </div>

                    {submitError && <p role="alert" className="text-[12px] text-rose-500">{submitError}</p>}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer hover:opacity-90 transition-opacity"
                        style={{
                          backgroundColor: 'var(--text-primary)',
                          color: 'var(--bg-canvas)',
                        }}
                      >
                        {sending ? 'Sending…' : 'Send request'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowInquiryForm(false)}
                        className="h-9 px-3 text-[13px] cursor-pointer"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Back
                      </button>
                    </div>
                  </fieldset>
                </form>
              )}
              </div>
            </div>
          )}

          {/* Social links */}
          <div className="flex items-center gap-1.5">
            {config.socials.map((social) => {
              const isMail = social.id === 'mail';
              const href = isMail ? buildGmailWebComposeUrl(config.email) : social.url;
              return (
                <a
                  key={social.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={isMail ? (e) => handleGmailComposeClick(e, config.email) : undefined}
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors duration-150 hover:bg-black/5 dark:hover:bg-white/10"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <SocialGlyph id={social.id} />
                </a>
              );
            })}
          </div>

          <span
            className="hidden sm:inline-block h-5 w-px"
            style={{ backgroundColor: 'var(--border-hairline)' }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-[13.5px] font-medium cursor-pointer transition-colors duration-150 hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap"
            style={{ color: 'var(--text-secondary)' }}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Resume</span>
          </button>
        </div>
      </section>
    </div>
  );
}
