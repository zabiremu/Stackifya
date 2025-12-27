import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Placement = "top" | "right" | "bottom" | "left";

interface CustomTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;           // the trigger
  placement?: Placement;
  offset?: number;                     // px from trigger
  delay?: number;                      // show delay in ms
  className?: string;                  // extra classes for tooltip box
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  content,
  children,
  placement = "top",
  offset = 8,
  delay = 80,
  className = "",
}) => {
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: -9999, top: -9999 });
  const [showTimer, setShowTimer] = useState<number | null>(null);

  // Compute position whenever open or size changes
  const position = () => {
    const t = triggerRef.current;
    const tip = tipRef.current;
    if (!t || !tip) return;

    const rect = t.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = rect.left;
    let top = rect.top;

    switch (placement) {
      case "top":
        left = rect.left + rect.width / 2 - tipRect.width / 2;
        top = rect.top - tipRect.height - offset;
        break;
      case "bottom":
        left = rect.left + rect.width / 2 - tipRect.width / 2;
        top = rect.bottom + offset;
        break;
      case "left":
        left = rect.left - tipRect.width - offset;
        top = rect.top + rect.height / 2 - tipRect.height / 2;
        break;
      case "right":
        left = rect.right + offset;
        top = rect.top + rect.height / 2 - tipRect.height / 2;
        break;
      default:
        break;
    }

    // Keep fully in viewport with a 8px padding
    const pad = 8;
    left = clamp(left, pad, vw - tipRect.width - pad);
    top = clamp(top, pad, vh - tipRect.height - pad);

    setCoords({ left, top });
  };

  useLayoutEffect(() => {
    if (open) position();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, placement, content]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => position();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleEnter = () => {
    if (showTimer) window.clearTimeout(showTimer);
    const id = window.setTimeout(() => setOpen(true), delay);
    setShowTimer(id);
  };

  const handleLeave = () => {
    if (showTimer) window.clearTimeout(showTimer);
    setOpen(false);
  };

  // Small arrow position classes
  const arrowByPlacement: Record<Placement, string> = {
    top:    "bottom-[-5px] left-1/2 -translate-x-1/2 border-t-gray-900",
    bottom: "top-[-5px] left-1/2 -translate-x-1/2 border-b-gray-900",
    left:   "right-[-5px] top-1/2 -translate-y-1/2 border-l-gray-900",
    right:  "left-[-5px] top-1/2 -translate-y-1/2 border-r-gray-900",
  };

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-block"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        aria-describedby="custom-tooltip"
      >
        {children}
      </span>

      {open &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            id="custom-tooltip"
            className={`fixed z-[1000] max-w-xs rounded-md bg-gray-900 px-3 py-2 text-xs leading-5 text-white shadow-xl transition-opacity duration-100 ${className}`}
            style={{ left: coords.left, top: coords.top, opacity: open ? 1 : 0 }}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
          >
            {/* Arrow */}
            <span
              className={`pointer-events-none absolute block h-0 w-0 border-8 border-transparent ${arrowByPlacement[placement]}`}
            />
            {content}
          </div>,
          document.body
        )}
    </>
  );
};

export default CustomTooltip;
