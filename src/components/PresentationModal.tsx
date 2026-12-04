import { Suspense, lazy, useRef } from "react";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { CloseIcon, LogoMark } from "@/components/ui";

/** Содержимое презентации загружается отдельным чанком только при открытии окна. */
const Presentation = lazy(() => import("./Presentation"));

function Loading() {
  return (
    <div role="status" aria-live="polite" className="grid flex-1 place-items-center">
      <div className="flex flex-col items-center gap-5">
        <LogoMark className="size-14 text-sprout [animation:breathe_1.6s_ease-in-out_infinite]" />
        <p className="label mute">Загружаем презентацию…</p>
      </div>
    </div>
  );
}

export default function PresentationModal({
  open,
  onClose,
  onCta,
}: {
  open: boolean;
  onClose: () => void;
  onCta: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useFocusTrap(ref, open, onClose);

  if (!open) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Презентация компании ЮграЛесСтрой"
      className="on-dark fixed inset-0 z-[90] flex flex-col bg-ink text-bone"
      style={{ animation: "dialog-in .55s var(--ease-expo) both" }}
    >
      <button
        type="button"
        onClick={onClose}
        data-autofocus
        aria-label="Закрыть презентацию"
        className="label absolute top-4 right-4 z-30 flex items-center gap-3 rounded-full border border-bone/30 bg-ink/60 py-2 pr-2 pl-5 backdrop-blur-md transition-colors hover:bg-bone hover:text-ink sm:top-6 sm:right-8"
      >
        <span className="hidden sm:inline">Закрыть · Esc</span>
        <span className="grid size-9 place-items-center rounded-full bg-sprout text-ink">
          <CloseIcon className="size-4" />
        </span>
      </button>
      <Suspense fallback={<Loading />}>
        <Presentation onCta={onCta} />
      </Suspense>
    </div>
  );
}
