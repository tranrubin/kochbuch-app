const RED = '#e8453c'
const ORANGE = '#f0803c'
const CREAM = '#fdf6ec'
const INK = '#17181a'

/** Line-art chef in a kitchen, matching the reference onboarding screen. */
export function ChefIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 330" className={className} role="img" aria-label="Koch rührt in einer Schüssel">
      {/* extractor hood, top left */}
      <g stroke={RED} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 30h56l-8 28H20z" />
        <path d="M20 58h40M30 16h22v14H30z" />
      </g>

      {/* hanging utensil rail */}
      <path d="M92 40h150" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="2" strokeLinecap="round">
        <path d="M112 40v10M148 40v10M184 40v10M220 40v10" />
      </g>
      <g stroke={ORANGE} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M112 50l14 14-14 14-14-14z" />
        <path d="M148 50c7 0 11 5 11 12s-4 10-11 10-11-3-11-10 4-12 11-12z" />
        <path d="M184 50v24M177 50h14" />
        <path d="M212 50h16l4 24h-24z" />
      </g>

      {/* shelf with bottles, top right */}
      <path d="M250 68h78" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <g stroke={RED} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M262 34h15v34h-15zM266 26h7v8h-7z" />
        <path d="M296 44h19v24h-19zM302 36h7v8h-7z" />
      </g>

      {/* steam curls */}
      <g stroke={ORANGE} strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M240 132c7-5 15-3 19 4" />
        <path d="M246 146c7-5 15-3 19 4" />
      </g>

      {/* torso, drawn before the head so the neck is covered */}
      <path d="M104 286c0-58 25-104 57-104s57 46 57 104z" fill={RED} />

      {/* chef hat */}
      <path
        d="M132 118c-10-4-14-14-9-23 5-9 17-12 25-6 6-9 21-11 28-2 10-2 18 6 16 15-1 8-7 13-14 15z"
        fill={RED}
      />
      <path d="M131 116h58v20h-58z" fill={RED} />

      {/* head */}
      <circle cx="160" cy="162" r="25" fill={CREAM} stroke={RED} strokeWidth="2.6" />
      <circle cx="150" cy="159" r="2.9" fill={INK} />
      <circle cx="170" cy="159" r="2.9" fill={INK} />
      <path d="M151 170c6 6 12 6 18 0" stroke={RED} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="139" cy="167" r="4.8" fill="#f4a08c" opacity="0.7" />
      <circle cx="181" cy="167" r="4.8" fill="#f4a08c" opacity="0.7" />

      {/* jacket buttons */}
      <path d="M160 200v62" stroke={CREAM} strokeWidth="2.4" strokeLinecap="round" />
      <g fill={CREAM}>
        <circle cx="160" cy="214" r="3" />
        <circle cx="160" cy="232" r="3" />
        <circle cx="160" cy="250" r="3" />
      </g>

      {/* arms reaching down into the bowl */}
      <path d="M116 232c-17 11-24 25-22 40" stroke={RED} strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d="M204 232c17 11 24 24 23 38" stroke={RED} strokeWidth="17" fill="none" strokeLinecap="round" />
      <circle cx="96" cy="276" r="9.5" fill={CREAM} stroke={RED} strokeWidth="2.4" />
      <circle cx="228" cy="274" r="9.5" fill={CREAM} stroke={RED} strokeWidth="2.4" />

      {/* mixing bowl, in front of the torso */}
      <path d="M108 268h108c0 28-23 42-54 42s-54-14-54-42z" fill={CREAM} stroke={RED} strokeWidth="2.8" />
      <path d="M108 268h108" stroke={RED} strokeWidth="2.8" strokeLinecap="round" />

      {/* whisk, drawn after the bowl so the head of it stays visible */}
      <path d="M172 292l46-46" stroke={ORANGE} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M166 294c-7-12 0-24 12-22" stroke={ORANGE} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M174 296c-8-13 1-26 14-23" stroke={ORANGE} strokeWidth="3" fill="none" strokeLinecap="round" />

      <ellipse cx="162" cy="314" rx="56" ry="6" fill={RED} opacity="0.18" />

      {/* counter props */}
      <g stroke={ORANGE} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 254h38l-9 36H33zM28 264h30" />
        <path d="M266 258h32v34h-32zM274 258c0-9 15-9 15 0M266 270h32" />
      </g>
      <circle cx="246" cy="288" r="11" fill={RED} />
      <path d="M246 274c3-5 8-4 8 1" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M254 272c5-3 9 0 8 5" stroke="#3f8f4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />

      {/* sparkles */}
      <g fill={INK} opacity="0.85">
        <path d="M70 136l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" />
        <path d="M290 158l2.6 6 6 2.6-6 2.6-2.6 6-2.6-6-6-2.6 6-2.6z" />
        <path d="M84 208l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" />
        <path d="M212 104l2.4 5.5 5.5 2.4-5.5 2.4-2.4 5.5-2.4-5.5-5.5-2.4 5.5-2.4z" />
      </g>
    </svg>
  )
}
