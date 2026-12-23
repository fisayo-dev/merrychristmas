import type { ReactNode } from "react";

const WAX =
  "M50 4c9-3 15 5 22 8s15 4 18 12-2 14 0 22 5 15 0 22-13 8-18 14-11 14-20 13-13-6-21-7-17-1-22-8 1-15-2-23-7-14-3-22 13-8 19-14S41 7 50 4z";

function Wax() {
  return (
    <svg viewBox="0 0 100 100" className="block w-full">
      <path d={WAX} fill="#d8a146" />
      <circle cx="50" cy="50" r="31" fill="#c48a32" />
      <circle cx="50" cy="50" r="28" fill="#dba94f" />
      <g stroke="#9c6a20" strokeWidth="4" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((turn) => (
          <path key={turn} transform={`rotate(${turn} 50 50)`} d="M50 29v42M44 33l6 5 6-5M44 67l6-5 6 5" />
        ))}
      </g>
    </svg>
  );
}

export function Envelope({
  name,
  open = false,
  children,
}: {
  name: string;
  open?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="envelope" data-open={open}>
      <div className="absolute inset-x-[6%] bottom-[8%] top-[6%] rounded bg-cream" />
      <div className="envelope-front" />
      <div className="envelope-flap" />
      <div className="absolute left-1/2 top-[56%] w-[19%] -translate-x-1/2 -translate-y-1/2 drop-shadow-md" aria-hidden>
        <div className="seal-half" style={{ clipPath: "polygon(0 0,54% 0,44% 34%,57% 62%,48% 100%,0 100%)" }}>
          <Wax />
        </div>
        <div
          className="seal-half absolute inset-0"
          style={{ clipPath: "polygon(54% 0,100% 0,100% 100%,48% 100%,57% 62%,44% 34%)" }}
        >
          <Wax />
        </div>
      </div>
      <p className="absolute inset-x-[8%] bottom-[7%] truncate pb-1 text-center font-display text-[clamp(1.2rem,5.5vw,1.8rem)] leading-tight text-cream">
        For {name}
      </p>
      {children}
    </div>
  );
}
