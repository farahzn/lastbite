import { useId, type ReactNode } from "react";
import { useDialog } from "./dialog";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "small" | "regular" | "wide";
  className?: string;
  icon?: ReactNode;
  closeLabel?: string;
};
export function Overlay({
  title,
  onClose,
  children,
  size = "regular",
  className = "bottom-sheet",
  icon,
  closeLabel = "Close",
}: Props) {
  const ref = useDialog(onClose);
  const id = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={"overlay " + className}
      data-size={size}
    >
      <header className="sheet-head">
        {icon}
        <h2 id={id}>{title}</h2>
        <button
          type="button"
          className="icon-btn"
          aria-label={closeLabel}
          onClick={onClose}
        >
          <span className="ms" aria-hidden>
            close
          </span>
        </button>
      </header>
      {children}
    </dialog>
  );
}
