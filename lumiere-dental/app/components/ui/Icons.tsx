import type { SVGProps } from "react";

/** Small inline icons so we do not need an icon package. */
type P = SVGProps<SVGSVGElement>;

function Base(props: P & { children: React.ReactNode }) {
  const { children, ...rest } = props;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width={20}
      height={20}
      {...rest}
    >
      {children}
    </svg>
  );
}

export const CheckIcon = (p: P) => (
  <Base {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Base>
);
export const CloseIcon = (p: P) => (
  <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
);
export const MenuIcon = (p: P) => (
  <Base {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Base>
);
export const ArrowRightIcon = (p: P) => (
  <Base {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Base>
);
export const ChevronLeftIcon = (p: P) => (
  <Base {...p}><path d="M15 6l-6 6 6 6" /></Base>
);
export const ChevronRightIcon = (p: P) => (
  <Base {...p}><path d="M9 6l6 6-6 6" /></Base>
);
export const HeartIcon = (p: P) => (
  <Base {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></Base>
);
export const SparkleIcon = (p: P) => (
  <Base {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7L19 17z" /></Base>
);
export const ShieldIcon = (p: P) => (
  <Base {...p}><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></Base>
);
export const CalendarIcon = (p: P) => (
  <Base {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></Base>
);
export const ClockIcon = (p: P) => (
  <Base {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Base>
);
export const PhoneIcon = (p: P) => (
  <Base {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></Base>
);
export const MailIcon = (p: P) => (
  <Base {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></Base>
);
export const PinIcon = (p: P) => (
  <Base {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1113 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10" r="2.3" /></Base>
);
export const ToothIcon = (p: P) => (
  <Base {...p}><path d="M8 4c-2.5 0-4 2-4 4.5 0 2 1 3.5 1.5 5.5.6 2.4.8 6 2.5 6 1.5 0 1.5-3.5 4-3.5s2.5 3.5 4 3.5c1.7 0 1.9-3.6 2.5-6C19 12 20 10.5 20 8.5 20 6 18.5 4 16 4c-1.6 0-2.4.9-4 .9S9.6 4 8 4z" /></Base>
);

export const featureIcons = {
  heart: HeartIcon,
  sparkle: SparkleIcon,
  shield: ShieldIcon,
  calendar: CalendarIcon,
} as const;