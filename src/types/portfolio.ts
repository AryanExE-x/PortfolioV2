export type ThemeMode = 'dark' | 'light';

export interface SocialLink {
  id: 'mail' | 'linkedin' | 'github';
  label: string;
  url: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  category:
    | 'Robotics & IoT'
    | 'Software & Simulation'
    | 'Creative Tools'
    | 'AI Systems'
    | 'Developer Tools'
    | 'Design Systems'
    | 'Social Impact';
  year: string;
  role: string;
  timeline: string;
  liveUrl: string;
  repoUrl?: string;
  inProgress?: boolean;
  statusLabel?: string;
  topPick?: boolean;
  imageUrl?: string;
  imageAlt: string;
  featured: boolean;
  stack: string[];
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  resumeBullets?: string[];
  metrics: ProjectMetric[];
  accentColor: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  description: string;
  logoUrl?: string;
  logoType?: 'brand' | 'butterfly';
}

export interface EducationItem {
  id: string;
  institution: string;
  shortMark: string;
  degree: string;
  location: string;
  period: string;
  logoUrl?: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  subtitle: string;
  tagline: string;
  institution: string;
  department: string;
  period: string;
  year: string;
  role: string;
  repoUrl?: string;
  pdfUrl?: string;
  pdfPages?: number;
  imageAlt: string;
  tools: string[];
  summary: string;
  methodology: string;
  highlights: string[];
  specs: ProjectMetric[];
  keywords: string[];
}

export interface PortfolioConfig {
  brandWordmark: string;
  fullName: string;
  pronouns: string;
  role: string;
  location: string;
  availability: string;
  birthDateIso: string;
  avatarUrl: string;
  email: string;
  aboutLines: string[];
  hireModalTitle: string;
  hireModalBody: string;
  closingHeadline: string;
  footerCopyright: string;
  ambientAudioUrl?: string;
  ambientYoutubeId?: string;
  resumeSummary: string;
  resumeSkills: string[];
  skillGroups: SkillGroup[];
  socials: SocialLink[];
  projects: ProjectItem[];
  research: ResearchItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
}

export interface DrawingStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface DrawboardEntry {
  id: string;
  author: string;
  createdAt: string;
  dataUrl: string;
}

export interface SearchEntry {
  id: string;
  label: string;
  subtitle: string;
  group: 'Sections' | 'Case Studies' | 'Research' | 'Skills' | 'Actions';
  actionType: 'scroll' | 'project' | 'research' | 'modal' | 'theme';
  target: string;
}

export interface InquiryFormData {
  name: string;
  email: string;
  role: string;
  message: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormData, string>>;
}
