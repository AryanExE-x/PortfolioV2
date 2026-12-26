# Aryan Prasad — Portfolio

Aryan Prasad — Full-stack developer & CSE undergrad building AI tools, interactive 3D web experiences, software systems, and computational research. Includes circular View Transitions dark/light theme reveal, ambient snowfall, smooth scrolling, animated sakura & meadow canvases, `Ctrl+K` command search, case study modals, research report viewer, 1-page PDF resume export, and a guestbook Drawboard.

## Folder Map

```text
├── index.html                        # Fonts, title, OpenGraph SEO metadata
├── package.json                      # Dependencies and scripts (dev, build, lint)
├── vite.config.ts                    # Vite + Tailwind v4 configuration
├── .env.example                      # Public Supabase connection settings
├── SUPABASE_VERCEL_GUIDE.md          # Step-by-step Supabase + Vercel setup guide
├── supabase/
│   ├── schema.sql                    # Drawings, call requests and Resend notifications
│   ├── drawboard-storage.sql          # Automatic PNG copies, backfill and retries
│   └── functions/portfolio-drawboard-sync/index.ts  # Upload and verify private PNGs
└── src/
    ├── main.tsx                      # App entry point
    ├── App.tsx                       # Root state, modals, theme transition, keyboard shortcuts
    ├── index.css                     # Tailwind v4 theme tokens, dark/light vars, marquees
    ├── assets/
    │   └── images/                   # Portrait and project showcase images
    ├── data/
    │   └── portfolioConfig.ts        # ★ Main file to edit your name, bio, projects & links
    ├── types/
    │   └── portfolio.ts              # Shared TypeScript interfaces
    ├── hooks/
    │   └── useSmoothScroll.ts        # Eased anchor & damped wheel smooth scrolling
    ├── services/
    │   └── drawboardStorage.ts       # Supabase API for the Drawboard and call form
    ├── utils/
    │   ├── portfolioLogic.ts         # Pure helpers (age counter, search, validation, clipboard)
    │   └── portfolioLogic.test.ts    # Validation and search tests
    └── components/
        ├── layout/                   # Structural chrome & visual atmosphere
        │   ├── BrandMark.tsx         # Minimal butterfly monogram SVG
        │   ├── DitherBanner.tsx      # Dynamic animated aurora-dither header/footer canvas
        │   ├── Header.tsx            # Sticky nav bar, Search trigger, theme switch
        │   └── SnowfallOverlay.tsx   # Theme-aware full-window drifting snowfall canvas
        ├── sections/                 # Main page sections in visual order
        │   ├── ProfileHero.tsx       # Avatar, ticking age, About, Hire me, Resume
        │   ├── ProjectsSection.tsx   # 2×2 project showcase grid
        │   ├── SkillsSection.tsx     # Editable categorized technical skills matrix
        │   ├── ExperienceEducation.tsx # Experience, Education, closing email CTA
        │   └── DrawboardSection.tsx  # Scrolling guestbook sketch wall
        └── modals/                   # Overlays and lightboxes
            ├── SearchPalette.tsx     # Ctrl+K / Cmd+K keyboard search palette
            ├── PortfolioModals.tsx   # Case Study, Archive, Resume modal & 1-page PDF sheet
            └── DrawboardModals.tsx   # Interactive HTML5 drawing canvas & Gallery modal
```

## Quick Editing

1. **Content & Skills**: Edit `src/data/portfolioConfig.ts` to update your name, bio, LinkedIn skills (`skillGroups`), resume summary, project case studies, social links, and birth date.
2. **Images**: Drop your own portrait and project screenshots into `src/assets/images/` and update the URLs in `src/data/portfolioConfig.ts`.
3. **Colors, Theme & Print PDF**: Adjust CSS variables and `@media print` single-page A4 rules in `src/index.css` (`:root` for light mode, `.dark` for matte-black mode).

## Commands

```bash
npm install                                          # Install dependencies
npm run dev                                          # Start dev server
npm run build                                        # Production build
npm run lint                                         # TypeScript check
npm test                                             # Local tests with isolated Postgres
```

## Connecting Supabase & Deploying to Vercel

Follow the complete step-by-step walkthrough in **[SUPABASE_VERCEL_GUIDE.md](./SUPABASE_VERCEL_GUIDE.md)**.
