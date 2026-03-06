import { useEffect, useMemo, useRef, useState } from "react";
import { useFloatingPosition } from "./hooks/useFloatingPosition";

const PANEL_THEME = {
  A: "from-cyan-500/20 to-slate-900",
  B: "from-violet-500/20 to-slate-900",
  C: "from-emerald-500/20 to-slate-900"
};

function App() {
  const queryPanel = new URLSearchParams(window.location.search).get("panel");
  const panelId = window.electronPanel?.panelId ?? queryPanel ?? "A";
  const panelTheme = PANEL_THEME[panelId] ?? "from-blue-500/20 to-slate-900";

  const [isTooltipOpen, setTooltipOpen] = useState(false);
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const tooltipAnchorRef = useRef(null);
  const popoverAnchorRef = useRef(null);
  const popoverRef = useRef(null);

  const tooltip = useFloatingPosition(tooltipAnchorRef, {
    open: isTooltipOpen,
    placement: "top-center",
    popupWidth: 180,
    popupHeight: 42
  });

  const popover = useFloatingPosition(popoverAnchorRef, {
    open: isPopoverOpen,
    placement: "bottom-start",
    popupWidth: 280,
    popupHeight: 170
  });

  useEffect(() => {
    if (!isPopoverOpen) {
      return undefined;
    }

    function handleClickOutside(event) {
      const target = event.target;
      const clickedOutsidePopover =
        popoverRef.current && !popoverRef.current.contains(target);
      const clickedOutsideAnchor =
        popoverAnchorRef.current && !popoverAnchorRef.current.contains(target);

      if (clickedOutsidePopover && clickedOutsideAnchor) {
        setPopoverOpen(false);
      }
    }

    function handleEsc(event) {
      if (event.key === "Escape") {
        setPopoverOpen(false);
      }
    }

    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isPopoverOpen]);

  const panelTitle = useMemo(() => `WebContentsView Panel ${panelId}`, [panelId]);

  return (
    <main
      className={`relative h-screen overflow-hidden bg-gradient-to-br ${panelTheme} text-slate-100`}
    >
      <div className="h-full p-4">
        <section className="relative h-full rounded-2xl border border-slate-600/50 bg-slate-900/80 shadow-2xl">
          <header className="border-b border-slate-700/60 p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Electron + React + Tailwind
            </p>
            <h1 className="text-xl font-semibold">{panelTitle}</h1>
            <p className="mt-2 text-sm text-slate-300">
              缩放主窗口时，当前 WebContentsView 与 tooltip / modal / popover
              都会同步适配。
            </p>
          </header>

          <div className="space-y-5 p-4">
            <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
              <h2 className="mb-3 text-sm font-medium text-slate-200">
                Tooltip
              </h2>
              <button
                ref={tooltipAnchorRef}
                type="button"
                className="rounded-md bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-200"
                onMouseEnter={() => setTooltipOpen(true)}
                onMouseLeave={() => setTooltipOpen(false)}
                onFocus={() => setTooltipOpen(true)}
                onBlur={() => setTooltipOpen(false)}
              >
                Hover / Focus 我
              </button>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
              <h2 className="mb-3 text-sm font-medium text-slate-200">
                Popover
              </h2>
              <button
                ref={popoverAnchorRef}
                type="button"
                className="rounded-md bg-violet-500 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
                onClick={() => setPopoverOpen((prev) => !prev)}
              >
                Toggle Popover
              </button>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
              <h2 className="mb-3 text-sm font-medium text-slate-200">Modal</h2>
              <button
                type="button"
                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                onClick={() => setModalOpen(true)}
              >
                打开 Modal
              </button>
            </div>
          </div>
        </section>
      </div>

      {isTooltipOpen && tooltip.position.ready && (
        <div
          style={{
            top: `${tooltip.position.top}px`,
            left: `${tooltip.position.left}px`
          }}
          className="pointer-events-none fixed z-30 w-[180px] rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-xs text-slate-100 shadow-lg"
        >
          这是 Tooltip，窗口缩放会自动更新位置。
        </div>
      )}

      {isPopoverOpen && popover.position.ready && (
        <div
          ref={popoverRef}
          style={{
            top: `${popover.position.top}px`,
            left: `${popover.position.left}px`
          }}
          className="fixed z-40 w-[280px] rounded-xl border border-violet-400/40 bg-slate-900/95 p-4 shadow-2xl"
        >
          <h3 className="text-sm font-semibold text-violet-200">Popover</h3>
          <p className="mt-2 text-sm text-slate-300">
            当前弹层会跟随主窗口和视图区尺寸变化动态定位。
          </p>
          <button
            type="button"
            className="mt-4 rounded-md bg-violet-500 px-3 py-1.5 text-sm text-white hover:bg-violet-400"
            onClick={() => setPopoverOpen(false)}
          >
            关闭
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-600 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-emerald-200">
              Responsive Modal
            </h3>
            <p className="mt-3 text-sm text-slate-300">
              Modal 使用 fixed + flex 居中布局，会随着当前 WebContentsView
              尺寸变化自动重排。
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-emerald-400"
                onClick={() => setModalOpen(false)}
              >
                关闭 Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
