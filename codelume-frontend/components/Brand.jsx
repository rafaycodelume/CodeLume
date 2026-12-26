import { useId } from "react";
function LogoMark({ height = 36 }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return <svg width={height * 1.5} height={height} viewBox="0 0 72 48" aria-hidden="true" className="brand-mark">
    <defs>
      <linearGradient id={id+"l"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2563EB"/><stop offset="1" stopColor="#14B8A6"/></linearGradient>
      <linearGradient id={id+"m"} x1="0" y1="1" x2="0" y2="0"><stop stopColor="#2563EB"/><stop offset=".48" stopColor="#65C878"/><stop offset="1" stopColor="#FACC32"/></linearGradient>
      <linearGradient id={id+"r"} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#FBBF24"/><stop offset="1" stopColor="#EF3340"/></linearGradient>
    </defs>
    <g fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 8 10 24 24 40" stroke={`url(#${id}l)`}/>
      <path d="M44 6 30 42" stroke={`url(#${id}m)`}/>
      <path d="M52 8 66 24 52 40" stroke={`url(#${id}r)`}/>
    </g>
  </svg>;
}
export default function LogoLockup() {
  return <span className="brand-lockup"><LogoMark/><span className="brand-name">Rafay <span>CodeLume</span></span></span>;
}
