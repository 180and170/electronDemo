import { useCallback, useLayoutEffect, useState } from "react";

const VIEWPORT_GAP = 12;

export function useFloatingPosition(anchorRef, options = {}) {
  const {
    open = false,
    placement = "bottom-start",
    offset = 8,
    popupWidth = 260,
    popupHeight = 120
  } = options;

  const [position, setPosition] = useState({ top: 0, left: 0, ready: false });

  const calculate = useCallback(() => {
    const anchorElement = anchorRef.current;

    if (!open || !anchorElement) {
      setPosition((prev) => ({ ...prev, ready: false }));
      return;
    }

    const rect = anchorElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let top = rect.bottom + offset;
    let left = rect.left;

    if (placement.startsWith("top")) {
      top = rect.top - popupHeight - offset;
    }

    if (placement.endsWith("end")) {
      left = rect.right - popupWidth;
    } else if (placement.endsWith("center")) {
      left = rect.left + rect.width / 2 - popupWidth / 2;
    }

    left = Math.min(
      Math.max(left, VIEWPORT_GAP),
      viewportWidth - popupWidth - VIEWPORT_GAP
    );
    top = Math.min(
      Math.max(top, VIEWPORT_GAP),
      viewportHeight - popupHeight - VIEWPORT_GAP
    );

    setPosition({
      top: Math.round(top),
      left: Math.round(left),
      ready: true
    });
  }, [anchorRef, open, offset, placement, popupHeight, popupWidth]);

  useLayoutEffect(() => {
    if (!open) {
      return undefined;
    }

    calculate();
    const resizeObserver = new ResizeObserver(calculate);
    resizeObserver.observe(document.documentElement);

    if (anchorRef.current) {
      resizeObserver.observe(anchorRef.current);
    }

    window.addEventListener("resize", calculate);
    window.addEventListener("scroll", calculate, true);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", calculate);
      window.removeEventListener("scroll", calculate, true);
    };
  }, [anchorRef, calculate, open]);

  return { position, recalculate: calculate };
}
