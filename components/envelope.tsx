import type { ReactNode } from "react";
import { Art } from "./art";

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
      <div className="absolute inset-x-[6%] bottom-[8%] top-[6%] rounded bg-paper" />
      <div className="envelope-front" />
      <div className="envelope-flap" />
      <div className="absolute left-1/2 top-[56%] w-[20%] -translate-x-1/2 -translate-y-1/2 drop-shadow-md" aria-hidden>
        <div className="seal-half" style={{ clipPath: "polygon(0 0,54% 0,44% 34%,57% 62%,48% 100%,0 100%)" }}>
          <Art name="seal" className="w-full" />
        </div>
        <div
          className="seal-half absolute inset-0"
          style={{ clipPath: "polygon(54% 0,100% 0,100% 100%,48% 100%,57% 62%,44% 34%)" }}
        >
          <Art name="seal" className="w-full" />
        </div>
      </div>
      <p className="absolute inset-x-[8%] bottom-[7%] truncate pb-1 text-center font-display text-[clamp(1.2rem,5.5vw,1.8rem)] leading-tight text-[#fbe3b0]">
        For {name}
      </p>
      {children}
    </div>
  );
}
