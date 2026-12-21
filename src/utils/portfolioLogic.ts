import type {
  InquiryFormData,
  InquiryValidationResult,
  PortfolioConfig,
  SearchEntry,
} from '../types/portfolio';

const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

export function computeDecimalAge(birthDateIso: string, nowMs: number = Date.now()): number {
  const birthMs = Date.parse(birthDateIso);
  if (Number.isNaN(birthMs)) {
    return 0;
  }
  const diff = Math.max(0, nowMs - birthMs);
  return diff / MS_PER_YEAR;
}

export function formatDecimalAge(age: number, precision: number = 9): string {
  const clampedPrecision = Math.max(0, Math.min(12, precision));
  const safeAge = Number.isFinite(age) && age >= 0 ? age : 0;
  return `${safeAge.toFixed(clampedPrecision)} yrs`;
}

export function buildSearchEntries(config: PortfolioConfig): SearchEntry[] {
  const sections: SearchEntry[] = [
    {
      id: 'sec-about',
      label: 'About',
      subtitle: 'Introduction & philosophy',
      group: 'Sections',
      actionType: 'scroll',
      target: 'about',
    },
    {
      id: 'sec-contact',
      label: 'Contact',
      subtitle: config.email,
      group: 'Sections',
      actionType: 'scroll',
      target: 'contact',
    },
    {
      id: 'sec-projects',
      label: 'Projects',
      subtitle: `${config.projects.length} selected builds`,
      group: 'Sections',
      actionType: 'scroll',
      target: 'projects',
    },
    {
      id: 'sec-research',
      label: 'My Research',
      subtitle: `${config.research.length} research ${config.research.length === 1 ? 'report' : 'reports'}`,
      group: 'Sections',
      actionType: 'scroll',
      target: 'research',
    },
    {
      id: 'sec-github',
      label: 'GitHub Activity',
      subtitle: 'Contribution graph & recent commit streak',
      group: 'Sections',
      actionType: 'scroll',
      target: 'github-activity',
    },
    {
      id: 'sec-dsa',
      label: 'DSA & LeetCode',
      subtitle: 'LeetCode stats, difficulty bars & progress graph',
      group: 'Sections',
      actionType: 'scroll',
      target: 'dsa',
    },
    {
      id: 'sec-skills',
      label: 'Skills',
      subtitle: 'Languages, frameworks, design & tooling',
      group: 'Sections',
      actionType: 'scroll',
      target: 'skills',
    },
    {
      id: 'sec-experience',
      label: 'Experience',
      subtitle: 'Roles & independent practice',
      group: 'Sections',
      actionType: 'scroll',
      target: 'experience',
    },
    {
      id: 'sec-education',
      label: 'Education',
      subtitle: config.education[0]?.institution ?? 'Academic background',
      group: 'Sections',
      actionType: 'scroll',
      target: 'education',
    },
    {
      id: 'sec-drawboard',
      label: 'Drawboard',
      subtitle: 'Guestbook sketch wall',
      group: 'Sections',
      actionType: 'scroll',
      target: 'drawboard',
    },
  ];

  const projects: SearchEntry[] = config.projects.map((project) => ({
    id: `proj-${project.id}`,
    label: `${project.title} · Case study`,
    subtitle: project.tagline,
    group: 'Case Studies',
    actionType: 'project',
    target: project.id,
  }));

  const research: SearchEntry[] = config.research.map((item) => ({
    id: `research-${item.id}`,
    label: `${item.title} · Research`,
    subtitle: item.subtitle,
    group: 'Research',
    actionType: 'research',
    target: item.id,
  }));

  const skills: SearchEntry[] = config.skillGroups.map((group) => ({
    id: `skill-${group.id}`,
    label: group.title.replace(/^\d+\.\s*/, ''),
    subtitle: group.items.join(' · '),
    group: 'Skills',
    actionType: 'scroll',
    target: 'skills',
  }));

  const actions: SearchEntry[] = [
    {
      id: 'act-theme',
      label: 'Toggle color theme',
      subtitle: 'Switch between matte black and light mode',
      group: 'Actions',
      actionType: 'theme',
      target: 'toggle',
    },
    {
      id: 'act-hire',
      label: 'Request a call',
      subtitle: 'Open inquiry dialog',
      group: 'Actions',
      actionType: 'modal',
      target: 'hire',
    },
    {
      id: 'act-resume',
      label: 'View resume',
      subtitle: 'Preview CV and print 1-page PDF',
      group: 'Actions',
      actionType: 'modal',
      target: 'resume',
    },
    {
      id: 'act-draw',
      label: 'Draw on Drawboard',
      subtitle: 'Leave a quick sketch in the gallery',
      group: 'Actions',
      actionType: 'modal',
      target: 'draw',
    },
  ];

  return [...sections, ...projects, ...research, ...skills, ...actions];
}

export function filterSearchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return entries.filter(
      (item) => item.group === 'Sections' || item.group === 'Case Studies' || item.group === 'Research'
    );
  }

  const scored = entries
    .map((entry) => {
      const label = entry.label.toLowerCase();
      const subtitle = entry.subtitle.toLowerCase();
      const group = entry.group.toLowerCase();
      let score = 0;

      if (label === normalized) score = 100;
      else if (label.startsWith(normalized)) score = 70;
      else if (label.includes(normalized)) score = 45;
      else if (subtitle.includes(normalized)) score = 25;
      else if (group.includes(normalized)) score = 10;

      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label));

  return scored.map((item) => item.entry);
}

const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

export function validateInquiryForm(data: InquiryFormData): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormData, string>> = {};

  if (data.name.trim().length < 2 || data.name.trim().length > 80) {
    errors.name = 'Enter a name between 2 and 80 characters.';
  }

  if (data.email.trim().length > 254 || !EMAIL_PATTERN.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!data.role.trim() || data.role.trim().length > 100) {
    errors.role = 'Enter a role of up to 100 characters.';
  }

  if (data.message.trim().length < 10 || data.message.trim().length > 2000) {
    errors.message = 'Describe your request in 10 to 2,000 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeAuthorName(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'Anonymous';
  return trimmed.slice(0, 28);
}

export function isValidSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document === 'undefined') return false;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function buildGmailWebComposeUrl(email: string): string {
  const encoded = encodeURIComponent(email.trim());
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encoded}`;
}

export function buildGmailAppComposeUrl(email: string, userAgent: string = ''): string {
  const encoded = encodeURIComponent(email.trim());
  if (/Android/i.test(userAgent)) {
    const encodedFallback = encodeURIComponent(buildGmailWebComposeUrl(email));
    return `intent://co?to=${encoded}#Intent;scheme=googlegmail;package=com.google.android.gm;S.browser_fallback_url=${encodedFallback};end;`;
  }
  return `googlegmail:///co?to=${encoded}`;
}

export function isMobileDeviceForGmail(
  userAgent: string = '',
  hasCoarsePointer: boolean = false,
): boolean {
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
    return true;
  }
  return hasCoarsePointer;
}

export function handleGmailComposeClick(
  event: { preventDefault: () => void },
  email: string,
): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  const userAgent = navigator.userAgent || '';
  const hasCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

  if (!isMobileDeviceForGmail(userAgent, hasCoarsePointer)) {
    // Desktop: allow the anchor's native target="_blank" to open Gmail web compose
    return;
  }

  event.preventDefault();
  const webUrl = buildGmailWebComposeUrl(email);
  const appUrl = buildGmailAppComposeUrl(email, userAgent);

  if (/Android/i.test(userAgent)) {
    window.location.href = appUrl;
    return;
  }

  let appOpened = false;
  const markOpened = () => {
    appOpened = true;
    window.clearTimeout(fallbackTimer);
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      markOpened();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
  const fallbackTimer = window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (!appOpened && document.visibilityState === 'visible') {
      window.location.href = webUrl;
    }
  }, 900);

  window.addEventListener('blur', markOpened, { once: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.location.href = appUrl;
}

