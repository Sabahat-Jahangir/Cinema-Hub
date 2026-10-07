import { site } from "../config/site";

// Brand mark: a brass cinema ticket with a play symbol
export const TicketMark = ({ className = "w-9 h-9" }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 6H27A3 3 0 0 1 30 9V12.5A3.5 3.5 0 0 0 30 19.5V23A3 3 0 0 1 27 26H5A3 3 0 0 1 2 23V19.5A3.5 3.5 0 0 0 2 12.5V9A3 3 0 0 1 5 6Z"
      fill="#D9A441"
    />
    <path
      d="M23 9.5V22.5"
      stroke="#150D10"
      strokeWidth="1.5"
      strokeDasharray="2 2"
      strokeLinecap="round"
      opacity="0.55"
    />
    <path d="M10.5 11.5V20.5L18 16Z" fill="#150D10" />
  </svg>
);

const Logo = ({ className = "" }) => (
  <span
    className={`inline-flex items-center gap-2.5 select-none ${className}`}
    aria-label={site.name}
  >
    <TicketMark />
    <span className="flex flex-col leading-none">
      <span className="font-display text-[22px] text-primary">
        {site.shortName}
      </span>
      <span className="text-[11px] font-semibold text-gray-300 mt-1 tracking-wide">
        {site.tagline}
      </span>
    </span>
  </span>
);

export default Logo;
