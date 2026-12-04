import { useState } from "react";
import { cn } from "@/utils/cn";
import { PlusIcon } from "@/components/ui";

/** FAQ: вопрос — кнопка, ответ всегда есть в HTML (сворачивается высотой, не удаляется из разметки). */
export default function Faq({ items, idPrefix = "faq" }: { items: { q: string; a: string }[]; idPrefix?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  if (!items.length) return null;
  return (
    <div className="hair border-b">
      {items.map((it, i) => {
        const on = open === i;
        const qId = `${idPrefix}-q-${i}`;
        const aId = `${idPrefix}-a-${i}`;
        return (
          <div key={it.q} className="hair border-t">
            <h3>
              <button
                type="button"
                id={qId}
                aria-expanded={on}
                aria-controls={aId}
                onClick={() => setOpen(on ? null : i)}
                className="group flex w-full items-start justify-between gap-6 py-6 text-left"
              >
                <span className="text-[1.12rem] leading-snug font-medium tracking-[-0.015em] md:text-[1.35rem]">{it.q}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-expo",
                    on ? "rotate-45 border-forest bg-forest text-bone" : "hair group-hover:bg-forest/10",
                  )}
                >
                  <PlusIcon className="size-4" />
                </span>
              </button>
            </h3>
            <div
              id={aId}
              role="region"
              aria-labelledby={qId}
              className={cn("grid transition-[grid-template-rows] duration-500 ease-expo", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden">
                <p className="mute max-w-2xl pb-7 pr-12 leading-relaxed">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
