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
      case 'memoport':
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
            <ellipse cx="200" cy="126" rx="142" ry="86" fill={wash} transform="rotate(-2 200 126)" />

            {/* Left source AI chat card (hits token limit) */}
            <path
              d="M36 58 L142 56 L144 172 L34 174 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path d="M35 78 L142 77" stroke={ink} strokeWidth="1.5" />
            <circle cx="48" cy="68" r="2.4" fill={ink} />
            <circle cx="57" cy="68" r="2.4" fill={muted} />
            <text
              x="66"
              y="71.5"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.6"
              fontWeight="600"
            >
              agent A
            </text>

            {/* Message lines in Agent A */}
            <path d="M46 94 L120 93" stroke={ink} strokeWidth="1.9" />
            <path d="M46 105 L104 104" stroke={muted} strokeWidth="1.5" />
            <path d="M46 121 L128 120" stroke={ink} strokeWidth="1.8" />
            <path d="M46 132 L112 131" stroke={muted} strokeWidth="1.5" />

            {/* Token limit cutoff bar */}
            <path d="M44 148 L134 148" stroke={ink} strokeWidth="1.4" strokeDasharray="3 3" />
            <text
              x="47"
              y="162"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8"
            >
              token limit
            </text>

            {/* Dashed curved handoff arcs through center bundle */}
            <path
              d="M144 102 Q160 88 172 94"
              stroke={ink}
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />
            <path
              d="M230 94 Q244 88 258 102"
              stroke={ink}
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />
            <path d="M251 94 L259 102 L249 107" stroke={ink} strokeWidth="1.7" />

            {/* Center portable handoff.zip memory bundle card */}
            <path
              d="M168 62 L234 60 L236 176 L166 178 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.4"
            />
            {/* Top zip tab fold */}
            <path d="M168 82 L234 81" stroke={ink} strokeWidth="1.5" />
            <text
              x="175"
              y="75"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="7.8"
              fontWeight="700"
            >
              handoff.zip
            </text>

            {/* Minimal monochrome memoport loop glyph inside top area */}
            <path
              d="M180 112 V98 A6 6 0 0 1 192 98 V112 M192 112 V97 A6.5 6.5 0 0 1 198.5 90.5 H214 A11 11 0 0 1 214 112.5 H203"
              stroke={ink}
              strokeWidth="2.8"
            />

            {/* Packed memory file pills/bars */}
            <rect x="175" y="124" width="52" height="11" rx="2.5" fill={washSoft} stroke={ink} strokeWidth="1.1" />
            <text x="179" y="132" fill={ink} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.4">
              MEMORY.md
            </text>
            <rect x="175" y="140" width="52" height="11" rx="2.5" fill={washSoft} stroke={ink} strokeWidth="1.1" />
            <text x="179" y="148" fill={ink} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.1">
              START_HERE
            </text>
            <rect x="175" y="156" width="52" height="11" rx="2.5" fill={ink} stroke={ink} strokeWidth="1.1" />
            <text x="180" y="164" fill={surface} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.2" fontWeight="600">
              memory.json
            </text>

            {/* Right destination AI agent card (continues seamlessly) */}
            <path
              d="M258 58 L364 56 L366 172 L256 174 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path d="M257 78 L364 77" stroke={ink} strokeWidth="1.5" />
            <circle cx="270" cy="68" r="2.4" fill={muted} />
            <circle cx="279" cy="68" r="2.4" fill={ink} />
            <text
              x="288"
              y="71.5"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.6"
              fontWeight="600"
            >
              agent B
            </text>

            {/* Resumed context lines + checkmark button */}
            <path d="M268 94 L344 93" stroke={ink} strokeWidth="1.9" />
            <path d="M268 105 L332 104" stroke={muted} strokeWidth="1.5" />
            <path d="M268 119 L348 118" stroke={ink} strokeWidth="1.8" />
            <path d="M268 130 L322 129" stroke={muted} strokeWidth="1.5" />
            <rect x="268" y="144" width="84" height="18" rx="4" fill={ink} />
            <text
              x="280"
              y="156"
              fill={surface}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8"
              fontWeight="600"
            >
              continue →
            </text>

            {/* Handwritten monospace callouts */}
            <text
              x="36"
              y="206"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="10"
            >
              chatgpt · claude · gemini · cursor
            </text>
            <text
              x="282"
              y="206"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.4"
              opacity="0.82"
            >
              no secrets
            </text>
            <text
              x="126"
              y="224"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.4"
            >
              switch ai · keep context
            </text>
          </svg>
        );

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

      case 'rewind':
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
            <ellipse cx="200" cy="118" rx="146" ry="86" fill={wash} transform="rotate(-1.5 200 118)" />

            {/* Outer viewport frame for the 3D particle canvas */}
            <path
              d="M42 36 L358 34 L360 184 L40 186 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path d="M41 56 L358 55" stroke={ink} strokeWidth="1.4" />
            <circle cx="54" cy="46" r="2.2" fill={ink} />
            <circle cx="63" cy="46" r="2.2" fill={muted} />
            <text
              x="74"
              y="49.5"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.5"
              fontWeight="600"
            >
              rewind · 3d timeline
            </text>
            <text
              x="284"
              y="49.5"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="7.6"
            >
              graph · replay
            </text>

            {/* Subtle orbital ellipse representing contributor activity path */}
            <ellipse
              cx="202"
              cy="118"
              rx="108"
              ry="42"
              stroke={muted}
              strokeWidth="1.1"
              strokeDasharray="3 4"
              opacity="0.5"
              transform="rotate(-8 202 118)"
            />
            <ellipse
              cx="202"
              cy="118"
              rx="70"
              ry="26"
              stroke={muted}
              strokeWidth="1"
              strokeDasharray="2 4"
              opacity="0.4"
              transform="rotate(9 202 118)"
            />

            {/* Interconnected dependency lines between file particles */}
            <path d="M98 112 L144 86 L202 114 L258 84 L306 106" stroke={ink} strokeWidth="1.3" opacity="0.6" />
            <path d="M144 86 L160 144 L202 114 L244 146 L296 142" stroke={muted} strokeWidth="1.2" opacity="0.55" />
            <path d="M98 112 L118 148 L160 144" stroke={muted} strokeWidth="1.1" strokeDasharray="3 3" opacity="0.55" />
            <path d="M258 84 L244 146" stroke={muted} strokeWidth="1.1" strokeDasharray="2 3" opacity="0.5" />
            <path d="M202 114 L204 72 L258 84" stroke={ink} strokeWidth="1.15" opacity="0.5" />
            <path d="M144 86 L204 72" stroke={muted} strokeWidth="1" opacity="0.4" />
            <path d="M306 106 L296 142" stroke={muted} strokeWidth="1.1" strokeDasharray="2 3" opacity="0.5" />
            <path d="M74 84 L98 112" stroke={muted} strokeWidth="1" strokeDasharray="2 3" opacity="0.45" />
            <path d="M306 106 L328 82" stroke={muted} strokeWidth="1" strokeDasharray="2 3" opacity="0.45" />

            {/* Ambient tiny background file particles */}
            <circle cx="72" cy="134" r="1.8" fill={muted} opacity="0.55" />
            <circle cx="122" cy="70" r="1.7" fill={muted} opacity="0.5" />
            <circle cx="176" cy="162" r="1.9" fill={muted} opacity="0.5" />
            <circle cx="228" cy="68" r="1.6" fill={muted} opacity="0.5" />
            <circle cx="278" cy="162" r="1.8" fill={muted} opacity="0.45" />
            <circle cx="332" cy="136" r="1.9" fill={muted} opacity="0.55" />
            <circle cx="130" cy="118" r="1.6" fill={ink} opacity="0.45" />
            <circle cx="280" cy="116" r="1.7" fill={ink} opacity="0.45" />

            {/* Core root / architecture hub particle */}
            <circle cx="202" cy="114" r="15" stroke={ink} strokeWidth="1.1" strokeDasharray="3 3" opacity="0.6" />
            <circle cx="202" cy="114" r="8.5" fill={ink} stroke={ink} strokeWidth="1.5" />
            <circle cx="199.5" cy="111.5" r="2.2" fill={surface} opacity="0.85" />

            {/* Folder & file nodes */}
            <circle cx="144" cy="86" r="6" fill={surface} stroke={ink} strokeWidth="2" />
            <circle cx="144" cy="86" r="2" fill={ink} />

            <circle cx="258" cy="84" r="6.5" fill={washSoft} stroke={ink} strokeWidth="2" />
            <circle cx="258" cy="84" r="2.1" fill={ink} />

            <circle cx="160" cy="144" r="5" fill={surface} stroke={ink} strokeWidth="1.8" />
            <circle cx="244" cy="146" r="5.5" fill={surface} stroke={ink} strokeWidth="1.8" />
            <circle cx="204" cy="72" r="4.5" fill={wash} stroke={ink} strokeWidth="1.6" />
            <circle cx="98" cy="112" r="4.8" fill={surface} stroke={ink} strokeWidth="1.7" />
            <circle cx="306" cy="106" r="4.8" fill={surface} stroke={ink} strokeWidth="1.7" />
            <circle cx="118" cy="148" r="3.6" fill={ink} />
            <circle cx="296" cy="142" r="3.6" fill={ink} />
            <circle cx="74" cy="84" r="3.1" fill={surface} stroke={muted} strokeWidth="1.5" />
            <circle cx="328" cy="82" r="3.1" fill={surface} stroke={muted} strokeWidth="1.5" />

            {/* Tiny floating node labels */}
            <text
              x="184"
              y="138"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="7"
              fontWeight="600"
            >
              src/core
            </text>
            <text
              x="248"
              y="72"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="6.6"
            >
              graph.tsx
            </text>
            <text
              x="108"
              y="81"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="6.6"
            >
              api.ts
            </text>

            {/* Bottom timeline scrubber bar inside canvas */}
            <path d="M56 171 L344 171" stroke={muted} strokeWidth="1.8" opacity="0.45" />
            <path d="M80 171 L242 171" stroke={ink} strokeWidth="2.4" />
            {/* Play icon button */}
            <circle cx="62" cy="171" r="7.5" fill={ink} />
            <path d="M60 167.8 L65.5 171 L60 174.2 Z" fill={surface} />
            {/* Commit milestone ticks along timeline */}
            <path d="M114 166 L114 176 M156 167 L156 175 M198 165 L198 177 M288 167 L288 175 M324 168 L324 174" stroke={muted} strokeWidth="1.2" opacity="0.7" />
            {/* Active timeline scrubber handle */}
            <circle cx="242" cy="171" r="4.6" fill={surface} stroke={ink} strokeWidth="2" />

            {/* Handwritten monospace captions underneath frame */}
            <text
              x="44"
              y="208"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.8"
            >
              commits · files · deps
            </text>
            <text
              x="284"
              y="208"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.4"
              opacity="0.82"
            >
              rewind replay
            </text>
            <text
              x="126"
              y="226"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.2"
            >
              every codebase has a story
            </text>
          </svg>
        );

      case 'after':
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
            {/* Soft organic wash backdrop */}
            <ellipse cx="200" cy="122" rx="158" ry="86" fill={wash} transform="rotate(-1.2 200 122)" />

            {/* Left card: Voice Q&A + Photo scan intake */}
            <path
              d="M22 48 L124 46 L126 186 L20 188 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path d="M21 68 L124 67" stroke={ink} strokeWidth="1.3" />
            <text
              x="31"
              y="61"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.2"
              fontWeight="600"
            >
              1. intake
            </text>

            {/* Voice waveform pill */}
            <rect
              x="32"
              y="80"
              width="82"
              height="32"
              rx="6"
              fill={washSoft}
              stroke={ink}
              strokeWidth="1.3"
            />
            <path d="M44 96 L44 96" stroke={ink} strokeWidth="2.4" />
            <path d="M51 90 L51 102" stroke={ink} strokeWidth="2" />
            <path d="M58 86 L58 106" stroke={ink} strokeWidth="2" />
            <path d="M65 91 L65 101" stroke={ink} strokeWidth="2" />
            <path d="M72 88 L72 104" stroke={ink} strokeWidth="2" />
            <path d="M79 93 L79 99" stroke={ink} strokeWidth="2" />
            <path d="M86 89 L86 103" stroke={muted} strokeWidth="1.8" />
            <path d="M93 93 L93 99" stroke={muted} strokeWidth="1.8" />
            <path d="M100 96 L100 96" stroke={muted} strokeWidth="2" />

            <text
              x="33"
              y="124"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="7"
            >
              voice · local lang
            </text>

            {/* Passbook / payslip scan frame */}
            <path
              d="M35 135 L110 134 L111 172 L34 173 Z"
              fill={surface}
              stroke={muted}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <path d="M35 142 L35 135 L42 135" stroke={ink} strokeWidth="1.6" />
            <path d="M103 134 L110 134 L110 141" stroke={ink} strokeWidth="1.6" />
            <path d="M34 166 L34 173 L41 173" stroke={ink} strokeWidth="1.6" />
            <path d="M104 172 L111 172 L111 165" stroke={ink} strokeWidth="1.6" />
            <path d="M44 148 L92 148" stroke={ink} strokeWidth="1.5" />
            <path d="M44 156 L78 156" stroke={muted} strokeWidth="1.3" />
            <path d="M44 164 L98 164" stroke={muted} strokeWidth="1.2" />

            {/* Connector arrow 1 -> 2 */}
            <path d="M128 118 L146 118" stroke={ink} strokeWidth="1.7" />
            <path d="M141 113 L147 118 L141 123" stroke={ink} strokeWidth="1.7" />

            {/* Center card: Ordered Claim Unlock Roadmap */}
            <path
              d="M149 42 L262 40 L264 192 L148 194 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path d="M148 62 L262 61" stroke={ink} strokeWidth="1.3" />
            <text
              x="159"
              y="55"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.2"
              fontWeight="600"
            >
              2. claim plan
            </text>

            {/* Vertical unlock dependency spine */}
            <path d="M167 84 L167 166" stroke={muted} strokeWidth="1.3" strokeDasharray="3 3" />

            {/* Step rows */}
            {[
              { y: 84, label: 'provident fund', filled: true },
              { y: 112, label: 'insurance policy', filled: true },
              { y: 140, label: 'family pension', filled: false },
              { y: 168, label: 'bank balances', filled: false },
            ].map((step) => (
              <g key={step.label}>
                <circle
                  cx="167"
                  cy={step.y}
                  r="5.5"
                  fill={step.filled ? ink : surface}
                  stroke={ink}
                  strokeWidth="1.5"
                />
                {step.filled && (
                  <path
                    d={`M164.5 ${step.y} L166.5 ${step.y + 2} L170 ${step.y - 2}`}
                    stroke={surface}
                    strokeWidth="1.3"
                  />
                )}
                <text
                  x="179"
                  y={step.y + 3}
                  fill={step.filled ? ink : muted}
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                  fontSize="7.4"
                  fontWeight={step.filled ? '600' : '400'}
                >
                  {step.label}
                </text>
              </g>
            ))}

            {/* Connector arrow 2 -> 3 */}
            <path d="M266 118 L284 118" stroke={ink} strokeWidth="1.7" />
            <path d="M279 113 L285 118 L279 123" stroke={ink} strokeWidth="1.7" />

            {/* Right card: Draft Filled Form */}
            <path
              d="M287 48 L378 46 L380 186 L286 188 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.1"
            />
            <path d="M286 68 L378 67" stroke={ink} strokeWidth="1.3" />
            <text
              x="297"
              y="61"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.2"
              fontWeight="600"
            >
              3. draft form
            </text>

            {/* Pre-filled form lines */}
            <rect x="298" y="82" width="68" height="10" rx="2.5" fill={washSoft} stroke={muted} strokeWidth="1" />
            <path d="M302 87 L344 87" stroke={ink} strokeWidth="1.4" />
            <rect x="298" y="100" width="68" height="10" rx="2.5" fill={washSoft} stroke={muted} strokeWidth="1" />
            <path d="M302 105 L356 105" stroke={ink} strokeWidth="1.4" />
            <rect x="298" y="118" width="68" height="10" rx="2.5" fill={washSoft} stroke={muted} strokeWidth="1" />
            <path d="M302 123 L338 123" stroke={ink} strokeWidth="1.4" />
            <rect x="298" y="136" width="68" height="10" rx="2.5" fill={washSoft} stroke={muted} strokeWidth="1" />
            <path d="M302 141 L350 141" stroke={muted} strokeWidth="1.3" />

            {/* Ready check badge inside form */}
            <circle cx="352" cy="167" r="9.5" fill={ink} />
            <path d="M348 167 L351 170 L356.5 164" stroke={surface} strokeWidth="1.7" />
            <text
              x="298"
              y="170"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="7"
            >
              ngo-ready
            </text>

            {/* Bottom captions */}
            <text
              x="26"
              y="214"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.4"
            >
              passbook · payslip · voice
            </text>
            <text
              x="292"
              y="214"
              fill={ink}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="9.2"
              opacity="0.85"
            >
              free · ngo help
            </text>
            <text
              x="126"
              y="232"
              fill={muted}
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontSize="8.8"
            >
              ordered recovery plan for families
            </text>
          </svg>
        );

      default:
        // Neutral placeholder schematic for future custom projects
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
            <ellipse cx="200" cy="126" rx="124" ry="82" fill={wash} />
            <path
              d="M92 66 L308 64 L310 182 L90 184 Z"
              fill={surface}
              stroke={ink}
              strokeWidth="2.2"
            />
            <path d="M91 92 L309 90" stroke={ink} strokeWidth="1.6" />
            <circle cx="110" cy="79" r="3" fill={ink} />
            <circle cx="122" cy="79" r="3" fill={muted} />
            <path d="M114 118 L216 118" stroke={ink} strokeWidth="2.2" />
            <path d="M114 136 L278 136" stroke={muted} strokeWidth="1.8" />
            <path d="M114 152 L248 152" stroke={muted} strokeWidth="1.8" strokeDasharray="5 5" />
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

interface ResearchSketchArtProps {
  alt: string;
  className?: string;
}

/**
 * Bespoke hand-drawn sketchy monochrome electronic-structure schematic:
 * left panel shows orbital-projected "fat-band" dispersion along a k-path,
 * right panel shows mirrored spin-up / spin-down LPDOS curves relative to E_F.
 */
export function ResearchSketchArt({ alt, className = '' }: ResearchSketchArtProps) {
  const ink = 'var(--text-primary)';
  const muted = 'var(--text-muted)';
  const surface = 'var(--bg-surface)';
  const wash = 'var(--sketch-wash)';
  const washSoft = 'var(--sketch-wash-soft)';

  return (
    <div
      className={`sketch-art-surface relative w-full h-full flex items-center justify-center p-4 sm:p-5 select-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025] ${className}`}
    >
      <svg
        viewBox="0 0 400 250"
        className="w-full h-full overflow-visible"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={alt}
      >
        {/* Soft organic wash backdrop */}
        <ellipse cx="200" cy="124" rx="150" ry="88" fill={wash} transform="rotate(-1.5 200 124)" />

        {/* Left panel: Orbital-projected band structure */}
        <path
          d="M34 44 L232 42 L234 192 L32 194 Z"
          fill={surface}
          stroke={ink}
          strokeWidth="2.1"
        />
        <path d="M33 64 L232 63" stroke={ink} strokeWidth="1.3" />
        <text
          x="44"
          y="57"
          fill={ink}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="8.2"
          fontWeight="600"
        >
          band structure · fat-band
        </text>

        {/* Fermi energy dashed line */}
        <path d="M40 124 L224 124" stroke={muted} strokeWidth="1.2" strokeDasharray="4 3" />
        <text
          x="40"
          y="120"
          fill={muted}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="7"
        >
          E_F
        </text>

        {/* Vertical high-symmetry guide */}
        <path d="M132 66 L132 186" stroke={muted} strokeWidth="0.9" strokeDasharray="2 4" opacity="0.45" />

        {/* Upper conduction band curves + orbital weight circles */}
        <path d="M44 100 Q88 74 132 104 Q178 118 220 84" stroke={ink} strokeWidth="1.5" />
        <circle cx="58" cy="91" r="2.6" fill={ink} />
        <circle cx="88" cy="83" r="4.2" fill={washSoft} stroke={ink} strokeWidth="1.4" />
        <circle cx="114" cy="92" r="3.1" fill={ink} />
        <circle cx="132" cy="104" r="4.8" fill={surface} stroke={ink} strokeWidth="1.6" />
        <circle cx="162" cy="108" r="2.8" fill={ink} />
        <circle cx="192" cy="99" r="4" fill={washSoft} stroke={ink} strokeWidth="1.4" />
        <circle cx="214" cy="88" r="2.4" fill={ink} />

        {/* Secondary conduction curve */}
        <path d="M44 82 Q96 106 132 82 Q174 70 220 100" stroke={muted} strokeWidth="1.2" opacity="0.7" />
        <circle cx="72" cy="93" r="2.1" fill={muted} />
        <circle cx="132" cy="82" r="2.8" fill={surface} stroke={muted} strokeWidth="1.3" />
        <circle cx="182" cy="78" r="2.3" fill={muted} />

        {/* Lower valence band curves + orbital weight circles */}
        <path d="M44 164 Q88 134 132 146 Q178 160 220 140" stroke={ink} strokeWidth="1.5" />
        <circle cx="62" cy="151" r="3.4" fill={surface} stroke={ink} strokeWidth="1.5" />
        <circle cx="94" cy="140" r="5" fill={washSoft} stroke={ink} strokeWidth="1.5" />
        <circle cx="132" cy="146" r="3.6" fill={ink} />
        <circle cx="168" cy="152" r="4.2" fill={surface} stroke={ink} strokeWidth="1.5" />
        <circle cx="204" cy="144" r="2.7" fill={ink} />

        {/* Deep O p-band curve */}
        <path d="M44 178 Q104 168 138 176 Q180 184 220 168" stroke={muted} strokeWidth="1.3" opacity="0.8" />
        <circle cx="80" cy="173" r="2.4" fill={muted} />
        <circle cx="146" cy="177" r="3.1" fill={muted} />
        <circle cx="196" cy="174" r="2.2" fill={muted} />

        {/* k-path axis labels */}
        <text x="44" y="187" fill={muted} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.8">
          Γ
        </text>
        <text x="129" y="187" fill={muted} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.8">
          K
        </text>
        <text x="214" y="187" fill={muted} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.8">
          Γ
        </text>

        {/* Connector dashed line linking E_F across both panels */}
        <path d="M234 124 L250 124" stroke={muted} strokeWidth="1.2" strokeDasharray="3 3" />

        {/* Right panel: Spin-polarized LPDOS curve */}
        <path
          d="M250 44 L366 42 L368 192 L248 194 Z"
          fill={surface}
          stroke={ink}
          strokeWidth="2.1"
        />
        <path d="M249 64 L366 63" stroke={ink} strokeWidth="1.3" />
        <text
          x="260"
          y="57"
          fill={ink}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="8.2"
          fontWeight="600"
        >
          lpdos · spin ↑↓
        </text>

        {/* Center vertical zero axis */}
        <path d="M308 72 L308 186" stroke={ink} strokeWidth="1.1" opacity="0.65" />
        {/* Fermi horizontal line */}
        <path d="M256 124 L360 124" stroke={muted} strokeWidth="1.2" strokeDasharray="4 3" />

        {/* Spin-up curve (right side of zero axis) */}
        <path
          d="M308 182 Q314 166 326 158 Q348 148 318 136 Q308 130 308 118 Q336 106 346 96 Q356 88 324 80 Q312 76 308 72"
          fill={washSoft}
          stroke={ink}
          strokeWidth="1.7"
        />

        {/* Spin-down curve (left side of zero axis) */}
        <path
          d="M308 182 Q298 170 282 162 Q264 152 292 140 Q306 132 308 120 Q284 108 272 98 Q262 88 290 80 Q302 76 308 72"
          fill={wash}
          stroke={muted}
          strokeWidth="1.5"
        />

        {/* Spin labels */}
        <text x="320" y="183" fill={ink} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="7">
          spin ↑
        </text>
        <text x="260" y="183" fill={muted} fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="7">
          spin ↓
        </text>

        {/* Bottom schematic captions */}
        <text
          x="36"
          y="214"
          fill={muted}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="9.6"
        >
          vaspkit · ase · xmgrace · vesta
        </text>
        <text
          x="270"
          y="214"
          fill={ink}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="9.2"
          opacity="0.82"
        >
          mn–ni–o · pdos
        </text>
      </svg>
    </div>
  );
}

