export const StarIcon = ({ size = 26, smile = false }: { size?: number; smile?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" />
    {smile && (<g fill="#2a1650"><circle cx="9.6" cy="11" r="1" /><circle cx="14.4" cy="11" r="1" /><path d="M9.5 13.5q2.5 2.2 5 0" stroke="#2a1650" strokeWidth="1" fill="none" strokeLinecap="round" /></g>)}
  </svg>
);
export const XIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
);
export const Chevron = ({ dir }: { dir: "l" | "r" }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
);

export const Crown = () => (
  <svg width="84" height="72" viewBox="0 0 84 72" aria-label="Coroa MM">
    <path d="M6 24l16 14 20-30 20 30 16-14-6 40H12z" fill="var(--gold)" stroke="#fff3c4" strokeWidth="2" />
    <circle cx="6" cy="22" r="5" fill="var(--g-comport)" /><circle cx="42" cy="8" r="6" fill="var(--g-escola)" /><circle cx="78" cy="22" r="5" fill="var(--g-refeicao)" />
    <text x="42" y="56" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="20" fill="var(--primary)">MM</text>
  </svg>
);

export const Castle = () => (
  <svg viewBox="0 0 400 120" className="absolute bottom-0 right-0 h-28 w-auto opacity-30 md:h-36" aria-hidden>
    <path fill="#1c0b3a" d="M0 120V80h30V60l15-20 15 20v20h40V50h-8l23-40 23 40h-8v30h40V30h-8l28-30 28 30h-8v50h40V60l15-20 15 20v20h40V70l20-25 20 25v50z" />
  </svg>
);

export function Robot({ jump }: { jump: number }) {
  return (<svg key={jump} className="jump" width="64" height="80" viewBox="0 0 64 80" aria-label="Robozinho">
    <line x1="32" y1="2" x2="32" y2="14" stroke="#9aa3b5" strokeWidth="3" /><circle cx="32" cy="4" r="4" fill="var(--g-comport)" />
    <rect x="12" y="14" width="40" height="28" rx="8" fill="var(--g-escola)" /><circle cx="24" cy="28" r="5" fill="#fff" /><circle cx="40" cy="28" r="5" fill="#fff" />
    <circle cx="24" cy="28" r="2" fill="#2a1650" /><circle cx="40" cy="28" r="2" fill="#2a1650" />
    <rect x="16" y="44" width="32" height="26" rx="6" fill="var(--g-coracao)" /><circle cx="32" cy="56" r="5" fill="var(--gold)" />
    <rect x="18" y="70" width="8" height="8" rx="2" fill="#5a4a7a" /><rect x="38" y="70" width="8" height="8" rx="2" fill="#5a4a7a" />
  </svg>);
}
export function Rocket({ jump }: { jump: number }) {
  return (<svg key={jump} className="jump" width="56" height="80" viewBox="0 0 56 80" aria-label="Foguete">
    <path d="M28 2c14 12 16 34 12 52H16C12 36 14 14 28 2z" fill="#fff" stroke="var(--g-comport)" strokeWidth="3" />
    <circle cx="28" cy="28" r="7" fill="var(--g-escola)" stroke="var(--primary)" strokeWidth="2" />
    <path d="M16 44L4 62h14zM40 44l12 18H38z" fill="var(--g-comport)" />
    <path d="M20 56h16l-8 22z" fill="var(--g-manha)" />
  </svg>);
}
export function Blocks({ jump }: { jump: number }) {
  const b = [["A", "var(--g-manha)", 4, 40], ["B", "var(--g-refeicao)", 34, 40], ["C", "var(--g-brinq)", 19, 8]] as const;
  return (<svg key={jump} className="jump" width="66" height="76" viewBox="0 0 66 76" aria-label="Cubos ABC">
    {b.map(([l, c, x, y]) => (<g key={l}><rect x={x} y={y} width="28" height="28" rx="4" fill={c} /><text x={x + 14} y={y + 21} textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="18" fill="#fff">{l}</text></g>))}
  </svg>);
}

export type Mood = "sono" | "atento" | "animado" | "festa" | "susto";
export function Genie({ mood }: { mood: Mood }) {
  const eyes = {
    sono: <g stroke="#1b3a38" strokeWidth="3" strokeLinecap="round"><path d="M68 70h12M92 70h12" /></g>,
    atento: <g fill="#1b3a38"><circle cx="74" cy="70" r="5" /><circle cx="98" cy="70" r="5" /></g>,
    animado: <g fill="#1b3a38"><circle cx="74" cy="69" r="6" /><circle cx="98" cy="69" r="6" /><circle cx="76" cy="67" r="2" fill="#fff" /><circle cx="100" cy="67" r="2" fill="#fff" /></g>,
    festa: <g stroke="#1b3a38" strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M67 72q7-9 14 0M91 72q7-9 14 0" /></g>,
    susto: <g><circle cx="74" cy="69" r="8" fill="#fff" stroke="#1b3a38" strokeWidth="2" /><circle cx="98" cy="69" r="8" fill="#fff" stroke="#1b3a38" strokeWidth="2" /><circle cx="74" cy="69" r="3" fill="#1b3a38" /><circle cx="98" cy="69" r="3" fill="#1b3a38" /></g>,
  }[mood];
  const mouth = {
    sono: <path d="M80 90q6 3 12 0" stroke="#1b3a38" strokeWidth="3" fill="none" strokeLinecap="round" />,
    atento: <path d="M78 88q8 5 16 0" stroke="#1b3a38" strokeWidth="3" fill="none" strokeLinecap="round" />,
    animado: <path d="M74 86q12 14 24 0z" fill="#1b3a38" />,
    festa: <path d="M70 84q16 20 32 0z" fill="#1b3a38" />,
    susto: <ellipse cx="86" cy="92" rx="7" ry="9" fill="#1b3a38" />,
  }[mood];
  return (
    <svg viewBox="0 0 172 230" className="h-56 w-auto" aria-label={`Gênio ${mood}`}>
      {mood === "sono" && <text x="120" y="40" fontFamily="Fredoka" fontSize="18" fill="var(--primary)">z z</text>}
      {/* fez */}
      <path d="M66 34h40l-4 -22h-32z" fill="var(--gold)" /><path d="M86 12q20 0 24 22" stroke="var(--g-comport)" strokeWidth="3" fill="none" /><circle cx="110" cy="38" r="6" fill="var(--g-comport)" />
      {/* head */}
      <ellipse cx="86" cy="76" rx="38" ry="40" fill="#43c7b4" />
      <ellipse cx="48" cy="76" rx="8" ry="12" fill="#3ab3a2" /><ellipse cx="124" cy="76" rx="8" ry="12" fill="#3ab3a2" />
      {eyes}{mouth}
      <circle cx="64" cy="86" r="5" fill="#f38fb0" opacity=".6" /><circle cx="108" cy="86" r="5" fill="#f38fb0" opacity=".6" />
      {/* body + vest */}
      <path d="M50 116q36 -10 72 0l-6 50q-30 10 -60 0z" fill="#43c7b4" />
      <path d="M52 118l22 -4 -4 50 -14 -4zM120 118l-22 -4 4 50 14 -4z" fill="var(--gold)" />
      <path d={mood === "festa" ? "M52 124L22 90M120 124l30 -34" : "M52 128L30 150M120 128l22 22"} stroke="#43c7b4" strokeWidth="12" strokeLinecap="round" />
      {/* smoke tail into lamp */}
      <path d="M58 164q28 30 4 46q30 -4 40 -46z" fill="#7fe0d2" />
      <path d="M40 210q46 -16 92 0l-10 14h-72z" fill="var(--gold)" /><path d="M132 212q18 -6 26 -16" stroke="var(--gold)" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
