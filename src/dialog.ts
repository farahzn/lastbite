import { useLayoutEffect, useRef } from "react";
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const latest = useRef(onClose);
  latest.current = onClose;
  useLayoutEffect(() => {
    const d = ref.current!;
    const previous = document.activeElement;
    d.showModal();
    function cancel(e: Event) {
      e.preventDefault();
      dismiss();
    }
    function dismiss() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        latest.current();
        return;
      }
      if (d.dataset.leaving) return;
      d.dataset.leaving = "1";
      d.animate(
        [
          { opacity: 1, translate: "0" },
          { opacity: 0, translate: "0 12px" },
        ],
        { duration: 165, easing: "ease-in" },
      ).onfinish = () => {
        if (d.open) latest.current();
      };
    }
    function click(e: MouseEvent) {
      const target = e.target as Element;
      const r = d.getBoundingClientRect();
      if (
        (target === d &&
          (e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom)) ||
        target.closest('button[aria-label^="Close"]')
      ) {
        e.stopPropagation();
        dismiss();
      }
    }
    d.addEventListener("cancel", cancel);
    d.addEventListener("click", click);
    return () => {
      d.removeEventListener("cancel", cancel);
      d.removeEventListener("click", click);
      d.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return ref;
}
