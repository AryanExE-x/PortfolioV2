import type { ProjectItem } from '../../types/portfolio';

/**
 * Shared SVG displacement filter giving card borders an authentic hand-drawn
 * sketchy uneven ink edge (inspired by ramaa.tech) without blurring text.
 */
export function SketchInkDefs() {
  return (
    <svg className="sr-only" aria-hidden="true" width="0" height="0">
      <defs>
        <filter
          id="ink-edge"
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.032"
            numOctaves="1"
            seed="3"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

interface ProjectSketchArtProps {
  project: ProjectItem;
  className?: string;
}

/**
 * Bespoke hand-drawn sketchy monochrome illustrations for each project,
 * rendered on a subtle dot-grid backdrop and adapting seamlessly to light & dark themes.
 */
export function ProjectSketchArt({ project, className = '' }: ProjectSketchArtProps) {
  const ink = 'var(--text-primary)';
  const muted = 'var(--text-muted)';
  const surface = 'var(--bg-surface)';
  const wash = 'var(--sketch-wash)';
  const washSoft = 'var(--sketch-wash-soft)';

  const renderIllustration = () => {
    switch (project.id) {
      case 'phi-dro':
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            {/* Soft organic monochrome wash backdrop */}
            <ellipse cx="192" cy="128" rx="134" ry="88" fill={wash} transform="rotate(-4 192 128)" />

            {/* Subtle motion / flight lines */}
            <path d="M52 106 L34 102" stroke={ink} strokeWidth="1.6" opacity="0.65" />
            <path d="M48 118 L26 118" stroke={ink} strokeWidth="1.6" opacity="0.55" />
            <path d="M56 130 L38 134" stroke={ink} strokeWidth="1.6" opacity="0.45" />

            {/* Quadcopter carbon arms (sketchy hand-drawn lines) */}
            <path d="M98 112 Q146 118 176 116" stroke={ink} strokeWidth="3.2" />
            <path d="M222 115 Q260 112 300 106" stroke={ink} strokeWidth="3.2" />
            <path d="M126 134 Q158 128 176 126" stroke={ink} strokeWidth="2.4" />
            <path d="M224 125 Q250 129 278 135" stroke={ink} strokeWidth="2.4" />

            {/* Motor pods & spinning sketchy propellers */}
            {/* Front-left motor */}
            <path d="M88 96 L108 95 L109 114 L88 114 Z" fill={surface} stroke={ink} strokeWidth="2" />
            <path d="M58 88 Q98 84 136 89" stroke={ink} strokeWidth="2.6" />
            <path d="M72 82 Q98 80 122 83" stroke={muted} strokeWidth="1.3" strokeDasharray="3 4" />

            {/* Front-right motor */}
            <path d="M292 90 L312 89 L313 108 L292 108 Z" fill={surface} stroke={ink} strokeWidth="2" />
            <path d="M262 82 Q302 78 342 84" stroke={ink} strokeWidth="2.6" />
            <path d="M276 76 Q302 74 328 77" stroke={muted} strokeWidth="1.3" strokeDasharray="3 4" />

            {/* Rear-left small motor */}
            <path d="M118 122 L134 121 L134 136 L118 136 Z" fill={surface} stroke={ink} strokeWidth="1.7" />
            <path d="M98 117 Q126 114 152 118" stroke={ink} strokeWidth="1.8" opacity="0.7" />

            {/* Rear-right small motor */}
            <path d="M270 121 L286 121 L286 136 L270 136 Z" fill={surface} stroke={ink} strokeWidth="1.7" />
            <path d="M250 117 Q278 114 304 118" stroke={ink} strokeWidth="1.8" opacity="0.7" />

            {/* Central fuselage box (ESP32 + Radiolink F722 bay) */}
            <path
              d="M168 98 L228 96 Q234 116 230 136 L168 137 Q164 118 168 98 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.4"
            />
            <path d="M174 106 L222 105" stroke={ink} strokeWidth="1.4" opacity="0.55" />
            <circle cx="192" cy="117" r="9.5" fill={washSoft} stroke={ink} strokeWidth="2" />
            <circle cx="192" cy="117" r="3.8" fill={ink} />
            <circle cx="215" cy="114" r="2.2" fill={ink} />
            <path d="M211 124 L221 124" stroke={ink} strokeWidth="1.4" />

            {/* Antenna mast */}
            <path d="M220 96 L226 68" stroke={ink} strokeWidth="1.8" />
            <circle cx="227" cy="65" r="3.2" fill={surface} stroke={ink} strokeWidth="1.8" />

            {/* Underside MQ-135 cylindrical smoke sensor mesh */}
            <path
              d="M174 137 L200 137 L201 163 Q187 167 173 163 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path d="M177 144 L197 144 M177 150 L197 150 M177 156 L197 156" stroke={ink} strokeWidth="1.1" opacity="0.65" />
            <path d="M182 138 L182 162 M188 138 L188 163 M194 138 L194 162" stroke={ink} strokeWidth="1.1" opacity="0.65" />

            {/* PIR dome sensor beside MQ-135 */}
            <path
              d="M204 137 L226 137 L226 155 Q215 162 204 155 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M208 147 Q215 139 222 147" fill={washSoft} stroke={ink} strokeWidth="1.8" />

            {/* Wireless SBUS / Wi-Fi arcs radiating up-right to hand-drawn phone */}
            <path d="M236 58 Q246 52 254 60" stroke={ink} strokeWidth="1.5" opacity="0.8" />
            <path d="M233 49 Q249 40 264 53" stroke={ink} strokeWidth="1.4" opacity="0.55" />
            <path d="M274 52 Q306 42 336 48" stroke={muted} strokeWidth="1.3" strokeDasharray="4 4" />

            {/* Mini smartphone ESP32 web dashboard sketch (cleanly separated from right prop) */}
            <path
              d="M342 32 L380 34 L377 98 L339 96 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M347 46 L373 47" stroke={ink} strokeWidth="1.4" />
            <circle cx="352" cy="62" r="4" fill={washSoft} stroke={ink} strokeWidth="1.4" />
            <path d="M361 61 L372 61 M361 67 L370 67" stroke={muted} strokeWidth="1.3" />
            <circle cx="359" cy="83" r="6" stroke={ink} strokeWidth="1.4" strokeDasharray="2 2" />
            <circle cx="359" cy="83" r="2" fill={ink} />

            {/* Ground smoke wisps & alert ticks underneath MQ-135 */}
            <path d="M168 188 Q178 180 184 190 Q192 178 202 188" stroke={ink} strokeWidth="1.7" opacity="0.72" />
            <path d="M158 200 Q174 192 188 202 Q204 192 218 200" stroke={muted} strokeWidth="1.5" opacity="0.65" />
            <path d="M187 170 L187 176" stroke={ink} strokeWidth="1.6" strokeDasharray="2 2" />

            {/* Handwritten monospace callouts */}
            <text
              x="44"
              y="222"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="11"
            >
              esp32 · sbus · mq-135
            </text>
            <text
              x="337"
              y="115"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
              opacity="0.82"
            >
              web rc
            </text>
          </svg>
        );

      case 'rescuegrid':
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            {/* Soft organic monochrome wash backdrop */}
            <ellipse cx="196" cy="126" rx="136" ry="86" fill={wash} transform="rotate(-2 196 126)" />

            {/* Sketchy 12x12-inspired city dispatch grid panel */}
            <path
              d="M58 48 L272 46 L274 196 L56 198 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.3"
            />
            {/* Grid header bar */}
            <path d="M57 68 L272 67" stroke={ink} strokeWidth="1.6" />
            <text
              x="68"
              y="61"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.5"
              fontWeight="600"
            >
              12×12 city map · live
            </text>
            <circle cx="256" cy="57" r="3" fill={ink} />

            {/* Subtle internal grid lines */}
            <path
              d="M93 68 L93 197 M129 68 L129 197 M165 68 L165 197 M201 68 L201 197 M237 68 L237 197"
              stroke={muted}
              strokeWidth="0.9"
              opacity="0.35"
            />
            <path
              d="M58 94 L272 93 M58 120 L272 119 M58 146 L272 145 M58 172 L272 171"
              stroke={muted}
              strokeWidth="0.9"
              opacity="0.35"
            />

            {/* Dashed Manhattan dispatch routes */}
            <path
              d="M78 106 L147 106 L147 132"
              stroke={ink}
              strokeWidth="1.7"
              strokeDasharray="4 4"
            />
            <path
              d="M254 158 L219 158 L219 106 L147 106"
              stroke={muted}
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
            <path
              d="M111 184 L111 132 L147 132"
              stroke={ink}
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.7"
            />

            {/* Fire incident marker (F) with severity ring */}
            <circle cx="147" cy="132" r="14" stroke={ink} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
            <circle cx="147" cy="132" r="9.5" fill={ink} stroke={ink} strokeWidth="1.6" />
            <text
              x="143.5"
              y="135.5"
              fill={surface}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
              fontWeight="700"
            >
              F
            </text>

            {/* Flood incident marker (W) */}
            <circle cx="219" cy="106" r="8.5" fill={washSoft} stroke={ink} strokeWidth="1.8" />
            <text
              x="215.5"
              y="109.5"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.5"
              fontWeight="700"
            >
              W
            </text>

            {/* Responder squares: FF, PM, RD */}
            <path d="M68 97 L86 97 L86 115 L68 115 Z" fill={surface} stroke={ink} strokeWidth="1.7" />
            <text
              x="72"
              y="109"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.5"
              fontWeight="600"
            >
              FF
            </text>

            <path d="M245 149 L263 149 L263 167 L245 167 Z" fill={surface} stroke={ink} strokeWidth="1.7" />
            <text
              x="248.5"
              y="161"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.5"
              fontWeight="600"
            >
              RD
            </text>

            {/* Shelter box (S) */}
            <path d="M102 175 L120 175 L120 191 L102 191 Z" fill={wash} stroke={ink} strokeWidth="1.7" />
            <text
              x="107.8"
              y="186.5"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.5"
              fontWeight="700"
            >
              S
            </text>

            {/* Connector arc from grid to floating alert/thread panel */}
            <path d="M276 92 Q286 90 296 92" stroke={muted} strokeWidth="1.4" strokeDasharray="3 3" />

            {/* Side Notification / Thread status card */}
            <path
              d="M296 62 L364 64 L362 176 L294 174 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2"
            />
            <path d="M296 82 L362 83" stroke={ink} strokeWidth="1.4" />
            <text
              x="303"
              y="76"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.5"
              fontWeight="600"
            >
              alerts (3)
            </text>

            {/* Three thread/alert bars */}
            <path d="M304 98 L350 98" stroke={ink} strokeWidth="2.1" />
            <path d="M304 106 L338 106" stroke={muted} strokeWidth="1.4" />
            <path d="M304 122 L352 122" stroke={ink} strokeWidth="1.8" />
            <path d="M304 130 L342 130" stroke={muted} strokeWidth="1.4" />
            <path d="M304 146 L346 146" stroke={ink} strokeWidth="1.8" strokeDasharray="3 2" />
            <rect x="304" y="156" width="48" height="7" rx="3" fill={washSoft} stroke={ink} strokeWidth="1.2" />
            <rect x="304" y="156" width="32" height="7" rx="3" fill={ink} />

            {/* Handwritten monospace callouts */}
            <text
              x="46"
              y="222"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10.2"
            >
              emergency · response unit · resolved
            </text>
            <text
              x="298"
              y="194"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.5"
              opacity="0.82"
            >
              34/34 pass
            </text>
          </svg>
        );

      case 'helm':
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            <ellipse cx="206" cy="128" rx="130" ry="86" fill={wash} transform="rotate(3 206 128)" />

            {/* Sketchy Laptop workstation */}
            <path
              d="M52 72 L182 70 L184 156 L50 158 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.3"
            />
            <path d="M36 158 L198 156 L186 172 L44 173 Z" fill={surface} stroke={ink} strokeWidth="2.2" />
            {/* Terminal lines inside laptop */}
            <path d="M68 92 L120 91" stroke={ink} strokeWidth="2" />
            <path d="M68 106 L154 105" stroke={muted} strokeWidth="1.7" />
            <path d="M68 120 L138 119" stroke={muted} strokeWidth="1.7" />
            <path d="M68 134 L162 133" stroke={ink} strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="62" cy="81" r="2.2" fill={ink} />
            <circle cx="71" cy="81" r="2.2" fill={muted} />
            <circle cx="80" cy="81" r="2.2" fill={muted} />

            {/* Encrypted dashed link arc */}
            <path
              d="M190 98 Q232 56 276 86"
              stroke={ink}
              strokeWidth="1.8"
              strokeDasharray="5 5"
            />
            <path d="M268 78 L277 86 L267 92" stroke={ink} strokeWidth="1.8" />
            <text
              x="208"
              y="64"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
            >
              38ms · qr
            </text>

            {/* Sketchy Titanium Smartphone */}
            <path
              d="M276 58 Q314 55 344 59 L342 192 Q308 196 274 192 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.4"
            />
            <path d="M298 66 L320 66" stroke={ink} strokeWidth="2" />

            {/* Approval card inside phone */}
            <path
              d="M285 88 L333 88 L332 142 L284 142 Z"
              fill={washSoft}
              stroke={ink}
              strokeWidth="1.8"
            />
            <text
              x="291"
              y="105"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              diff ok?
            </text>
            <path d="M292 117 L324 117 M292 126 L316 126" stroke={muted} strokeWidth="1.4" />

            {/* Approve check button */}
            <path
              d="M287 154 L331 154 L331 174 L287 174 Z"
              fill={ink}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M303 164 L308 169 L318 159" stroke={surface} strokeWidth="2.2" />

            <text
              x="52"
              y="214"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="11"
            >
              local bridge · approve
            </text>
          </svg>
        );

      case 'termcute':
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            <ellipse cx="200" cy="126" rx="136" ry="86" fill={wash} transform="rotate(-2 200 126)" />

            {/* Sketchy Terminal Window */}
            <path
              d="M54 54 L344 52 L346 188 L52 190 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.4"
            />
            <path d="M53 82 L344 80" stroke={ink} strokeWidth="1.8" />
            <circle cx="72" cy="68" r="3.4" stroke={ink} strokeWidth="1.8" />
            <circle cx="86" cy="68" r="3.4" stroke={ink} strokeWidth="1.8" />
            <circle cx="100" cy="68" r="3.4" fill={ink} />
            <text
              x="162"
              y="72"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10.5"
            >
              ~/termcute
            </text>

            {/* Prompt & command */}
            <text
              x="72"
              y="108"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="13"
              fontWeight="600"
            >
              &gt;_ theme swap
            </text>

            {/* Crescent moon & nocturnal water ripples inside terminal */}
            <path
              d="M294 98 A16 16 0 1 0 306 122 A12 12 0 1 1 294 98 Z"
              fill={washSoft}
              stroke={ink}
              strokeWidth="1.8"
            />
            <path d="M74 134 Q108 124 142 134 T210 134 T278 134 T324 132" stroke={ink} strokeWidth="1.7" />
            <path d="M88 148 Q126 140 164 148 T242 148 T316 146" stroke={muted} strokeWidth="1.5" />

            {/* Monochrome palette swatches row */}
            <rect x="74" y="160" width="26" height="14" rx="4" fill={ink} stroke={ink} strokeWidth="1.6" />
            <rect x="110" y="160" width="26" height="14" rx="4" fill={muted} stroke={ink} strokeWidth="1.6" />
            <rect x="146" y="160" width="26" height="14" rx="4" fill={wash} stroke={ink} strokeWidth="1.6" />
            <rect x="182" y="160" width="26" height="14" rx="4" fill={surface} stroke={ink} strokeWidth="1.6" />
            <text
              x="222"
              y="171"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
            >
              12 palettes
            </text>

            {/* Sparkle accent */}
            <path d="M358 46 L358 60 M351 53 L365 53" stroke={ink} strokeWidth="1.8" />
            <path d="M36 166 L36 176 M31 171 L41 171" stroke={muted} strokeWidth="1.6" />

            <text
              x="58"
              y="218"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="11"
            >
              ansi · ghostty · kitty
            </text>
          </svg>
        );

      case 'tastecode':
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            <ellipse cx="200" cy="126" rx="134" ry="86" fill={wash} transform="rotate(4 200 126)" />

            {/* Stacked anodized rule slabs */}
            <path
              d="M78 148 L210 116 L320 144 L188 178 Z"
              fill={washSoft}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path
              d="M78 126 L210 94 L320 122 L188 156 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path
              d="M78 102 L210 70 L320 98 L188 132 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.5"
            />

            {/* Connecting vertical slab thickness lines */}
            <path d="M78 102 L78 158 M188 132 L188 188 M320 98 L320 154" stroke={ink} strokeWidth="2.1" />
            <path d="M78 158 L188 188 L320 154" stroke={ink} strokeWidth="2.1" />

            {/* Code bracket glyph etched on top slab */}
            <text
              x="166"
              y="108"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="24"
              fontWeight="700"
            >
              {'{ }'}
            </text>

            {/* Small floating spec tag & arrow */}
            <path
              d="M62 56 L142 54 L142 80 L62 82 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="1.8"
              transform="rotate(-4 102 68)"
            />
            <text
              x="71"
              y="72"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
              transform="rotate(-4 102 68)"
            >
              rules.json
            </text>

            {/* Ruler tick marks on right */}
            <path d="M338 80 L356 80 M344 92 L356 92 M338 104 L356 104 M344 116 L356 116 M338 128 L356 128" stroke={muted} strokeWidth="1.5" />

            <text
              x="80"
              y="220"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="11"
            >
              ast rules · -41% tokens
            </text>
          </svg>
        );

      default:
        // Brutal Awake & any future custom projects
        return (
          <svg
            viewBox="0 0 400 250"
            className="w-full h-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={project.imageAlt}
          >
            <ellipse cx="200" cy="126" rx="126" ry="84" fill={wash} />

            {/* Radiating chime rings */}
            <path d="M84 82 Q64 124 84 168" stroke={muted} strokeWidth="1.6" strokeDasharray="3 5" />
            <path d="M316 82 Q336 124 316 168" stroke={muted} strokeWidth="1.6" strokeDasharray="3 5" />
            <path d="M68 68 Q40 124 68 182" stroke={ink} strokeWidth="1.5" opacity="0.45" />
            <path d="M332 68 Q360 124 332 182" stroke={ink} strokeWidth="1.5" opacity="0.45" />

            {/* Brutalist clock frame */}
            <path
              d="M110 74 L292 72 L294 176 L108 178 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.6"
            />
            <text
              x="132"
              y="140"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="44"
              fontWeight="700"
              letterSpacing="-2"
            >
              06:00
            </text>
            <path d="M132 156 L268 156" stroke={ink} strokeWidth="1.6" strokeDasharray="6 4" />
            <path d="M174 58 L226 58" stroke={ink} strokeWidth="2.6" />
            <path d="M138 178 L126 196 M262 178 L274 196" stroke={ink} strokeWidth="2.6" />

            <text
              x="126"
              y="222"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="11"
            >
              web audio · 0 kb payload
            </text>
          </svg>
        );
    }
  };

  return (
    <div
      className={`sketch-art-surface relative w-full h-full flex items-center justify-center p-4 sm:p-5 select-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025] ${className}`}
    >
      {renderIllustration()}
    </div>
  );
}
