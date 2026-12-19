import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';
import {
  buildGmailWebComposeUrl,
  copyTextToClipboard,
  handleGmailComposeClick,
} from '../../utils/portfolioLogic';
import { BrandMark } from '../layout/BrandMark';

function getCompanyMonogram(company: string): string {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return company.slice(0, 2).toUpperCase();
}

function ButterflyMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 10.6c-.4-2.1-1.3-4.6-2.4-6.4-.2-.3-.7-.1-.5.2 1 1.7 1.8 4 2.2 6-1.8-2.2-5.1-5.1-7.8-4.7-1.9.3-2.5 2.4-1.7 4.7.6 1.7 1.8 3.2 3.3 3.9-1.1.4-2 1.3-2.2 2.5-.3 2 .9 3.7 2.8 3.7 2.1 0 4.3-1.9 5.5-4.4V19c0 .4.4.8.8.8s.8-.4.8-.8v-2.9c1.2 2.5 3.4 4.4 5.5 4.4 1.9 0 3.1-1.7 2.8-3.7-.2-1.2-1.1-2.1-2.2-2.5 1.5-.7 2.7-2.2 3.3-3.9.8-2.3.2-4.4-1.7-4.7-2.7-.4-6 2.5-7.8 4.7.4-2 1.2-4.3 2.2-6 .2-.3-.3-.5-.5-.2-1.1 1.8-2 4.3-2.4 6.4z" />
    </svg>
  );
}

interface ExperienceEducationProps {
  experience: ExperienceItem[];
  education: EducationItem[];
  closingHeadline: string;
  email: string;
  onNotify: (msg: string) => void;
}

export function ExperienceEducation({
  experience,
  education,
  closingHeadline,
  email,
  onNotify,
}: ExperienceEducationProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(email);
    if (ok) {
      setCopied(true);
      onNotify(`Copied ${email}`);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="px-5 sm:px-10">
      {/* Experience */}
      <section id="experience" className="py-12 scroll-mt-20">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight mb-6"
          style={{ color: 'var(--text-primary)' }}
        >
          Experience
        </h2>

        <div className="divide-y border-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {experience.map((item) => (
            <div key={item.id} className="py-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 overflow-hidden ${
                      item.logoUrl ? 'bg-white' : ''
                    }`}
                    style={{
                      backgroundColor: item.logoUrl
                        ? '#ffffff'
                        : item.logoType === 'brand'
                          ? 'var(--text-primary)'
                          : 'var(--bg-subtle)',
                      borderColor: 'var(--border-hairline)',
                      color: item.logoType === 'brand' ? 'var(--bg-canvas)' : 'var(--text-primary)',
                    }}
                  >
                    {item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={`${item.company} logo`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain scale-[1.08]"
                      />
                    ) : item.logoType === 'brand' ? (
                      <BrandMark className="w-7 h-7" inverted />
                    ) : item.logoType === 'butterfly' ? (
                      <ButterflyMark className="w-6 h-6" />
                    ) : (
                      <span className="font-display text-[13px] font-bold">
                        {getCompanyMonogram(item.company)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="font-display text-[16px] font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.company}
                    </h3>
                    <p className="text-[13.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {item.role} <span aria-hidden="true">·</span> {item.location}
                    </p>
                    {item.description && (
                      <p
                        className="mt-2 text-[13.5px] leading-[1.6] max-w-[62ch]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span aria-hidden="true" className="mr-1.5 opacity-60">
                          —
                        </span>
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <p
                  className="text-[13px] font-mono-tabular sm:text-right shrink-0 pl-15 sm:pl-0 sm:pt-0.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.period}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section id="education" className="py-12 scroll-mt-20">
        <h2
          className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight mb-6"
          style={{ color: 'var(--text-primary)' }}
        >
          Education
        </h2>

        <div className="divide-y border-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {education.map((item) => (
            <div
              key={item.id}
              className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden font-display text-[11px] font-bold tracking-tight ${
                      item.logoUrl ? '' : 'bg-gradient-to-br from-[#581c2c] to-[#2e0e18] text-white'
                    }`}
                    style={{
                      backgroundColor: item.logoUrl
                        ? item.id === 'edu-2'
                          ? '#f3eef8'
                          : '#ffffff'
                        : undefined,
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    {item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={`${item.institution} logo`}
                        referrerPolicy="no-referrer"
                        className={
                          item.id === 'edu-2'
                            ? 'w-full h-full object-contain scale-[1.02]'
                            : 'w-full h-full object-contain scale-[1.08]'
                        }
                      />
                    ) : (
                      item.shortMark
                    )}
                  </div>
                  <div>
                    <h3
                      className="font-display text-[16px] font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.institution}
                    </h3>
                    <p className="text-[13.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {item.degree} <span aria-hidden="true">·</span> {item.location}
                    </p>
                  </div>
                </div>

                {item.period && (
                  <p
                    className="text-[13px] font-mono-tabular sm:text-right shrink-0 pl-15 sm:pl-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {item.period}
                  </p>
                )}
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-12">
        <h2
          className="font-display text-[20px] sm:text-[24px] font-medium tracking-tight leading-snug max-w-[34ch]"
          style={{ color: 'var(--text-primary)' }}
        >
          {closingHeadline}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={buildGmailWebComposeUrl(email)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleGmailComposeClick(e, email)}
            className="text-[15px] font-medium underline underline-offset-4 decoration-zinc-400 dark:decoration-zinc-500 hover:decoration-[var(--text-primary)] hover:text-[var(--text-primary)] transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            {email}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label="Copy email address"
            className="inline-flex items-center gap-1 text-[12.5px] cursor-pointer transition-colors hover:text-[var(--text-primary)]"
            style={{ color: copied ? '#10b981' : 'var(--text-muted)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
