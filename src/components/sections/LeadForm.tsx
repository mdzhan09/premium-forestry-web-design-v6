import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { services } from "@/content";
import { siteConfig } from "@/lib/config";
import { Button, CheckIcon } from "@/components/ui";

type FormState = {
  name: string;
  org: string;
  phone: string;
  email: string;
  place: string;
  comment: string;
  types: string[];
  consent: boolean;
};

const TYPE_OPTIONS = [...services.map((s) => s.title), "Пока не определились"];

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[0.95rem] font-medium">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mute2 mt-1.5 text-[0.82rem]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[0.84rem] font-medium text-[#8f2a1b]">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = (err?: string) =>
  cn(
    "w-full rounded-xl border bg-white/70 px-4 py-3.5 text-base text-forest transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-forest/40",
    "focus:border-forest focus:bg-white focus:shadow-[0_0_0_4px_rgba(19,53,38,0.1)] focus:outline-none",
    err ? "border-[#8f2a1b]" : "border-forest/25",
  );

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "demo" } | { kind: "sent" } | { kind: "error"; message: string };

/**
 * Единый блок расчёта. preset — slug услуги для предвыбора (из адреса ?usluga=…).
 * Пока siteConfig.formEndpoint пуст, работает деморежим: данные никуда не отправляются,
 * и об этом прямо сказано в интерфейсе. После подключения обработчика WordPress
 * форма отправляет FormData и показывает результат отправки.
 */
export default function LeadForm({ cardClassName = "bg-bone", preset }: { cardClassName?: string; preset?: string }) {
  const presetTitle = services.find((s) => s.slug === preset)?.title;
  const initial: FormState = { name: "", org: "", phone: "", email: "", place: "", comment: "", types: presetTitle ? [presetTitle] : [], consent: false };
  const [f, setF] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const demo = !siteConfig.formEndpoint;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = "Укажите, как к вам обращаться";
    if (!f.org.trim()) e.org = "Укажите организацию";
    if (!f.phone.trim() && !f.email.trim()) e.phone = "Оставьте телефон или эл. почту";
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Проверьте адрес эл. почты";
    if (!f.consent) e.consent = "Нужно согласие на обработку персональных данных";
    return e;
  };

  const payload = () => {
    const fd = new FormData();
    fd.set("name", f.name);
    fd.set("org", f.org);
    fd.set("phone", f.phone);
    fd.set("email", f.email);
    fd.set("place", f.place);
    fd.set("comment", f.comment);
    fd.set("consent", "1");
    fd.set("preset", preset ?? "");
    f.types.forEach((t) => fd.append("types[]", t));
    fd.set("page", window.location.hash);
    return fd;
  };

  const summary = () =>
    [
      `Заявка на расчёт проекта${demo ? " (демонстрация, не отправлена)" : ""}`,
      f.types.length ? `Услуги: ${f.types.join("; ")}` : "",
      `Имя: ${f.name}`,
      `Организация: ${f.org}`,
      f.phone && `Телефон: ${f.phone}`,
      f.email && `Эл. почта: ${f.email}`,
      f.place && `Район / участок: ${f.place}`,
      f.comment && `Задача: ${f.comment}`,
    ]
      .filter(Boolean)
      .join("\n");

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (demo) {
      setStatus({ kind: "demo" });
      requestAnimationFrame(() => resultRef.current?.focus());
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(siteConfig.formEndpoint, { method: "POST", body: payload(), headers: { Accept: "application/json" } });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.ok && data?.ok) setStatus({ kind: "sent" });
      else setStatus({ kind: "error", message: data?.error || "Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами по телефону." });
    } catch {
      setStatus({ kind: "error", message: "Нет связи с сервером. Проверьте подключение и попробуйте ещё раз." });
    }
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const toggleType = (t: string) => set("types", f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t]);
  const describe = (id: string, hint?: boolean) => (errors[id] ? `${id}-err` : hint ? `${id}-hint` : undefined);
  const done = status.kind === "demo" || status.kind === "sent";

  return (
    <div className={cn("on-light rounded-[2rem] p-6 text-forest shadow-[0_50px_100px_-40px_rgba(0,0,0,0.7)] md:p-10", cardClassName)}>
      <div className="flex items-start gap-3 rounded-xl bg-forest/[0.07] p-4 text-[0.88rem] leading-snug">
        <span aria-hidden="true" className={cn("mt-1 size-2 shrink-0 rounded-full", demo ? "bg-[#c9852b]" : "bg-moss")} />
        <p>
          {demo ? (
            <>
              <strong className="font-semibold">Деморежим.</strong> Обработчик заявки ещё не подключён: после нажатия кнопки данные никуда не
              отправляются и не сохраняются.
            </>
          ) : (
            <>
              Заявка отправляется менеджеру. Обрабатываем только те данные, которые вы указали.
            </>
          )}
        </p>
      </div>

      {done ? (
        <div role="status" className="pt-8">
          <h3 ref={resultRef} tabIndex={-1} className="display text-[2rem] leading-tight outline-none md:text-[2.6rem]">
            {status.kind === "sent" ? "Заявка отправлена" : "Заявка не отправлена — это деморежим"}
          </h3>
          <p className="mute mt-4 max-w-lg leading-relaxed">
            {status.kind === "sent"
              ? "Спасибо. Мы свяжемся с вами, чтобы уточнить детали и подготовить расчёт."
              : "Так будет выглядеть подтверждение после подключения обработчика. Сейчас можно скопировать текст заявки и отправить его любым удобным способом."}
          </p>
          <pre className="hair mt-6 overflow-x-auto rounded-xl border bg-white/60 p-4 font-mono text-[0.8rem] leading-relaxed whitespace-pre-wrap">{summary()}</pre>
          <div className="mt-6 flex flex-wrap gap-3">
            {status.kind === "demo" && (
              <Button variant="dark" icon="none" onClick={copy}>
                {copied ? "Скопировано" : "Скопировать текст заявки"}
              </Button>
            )}
            <Button variant="ghostLight" icon="none" onClick={() => setStatus({ kind: "idle" })}>
              {status.kind === "sent" ? "Отправить ещё одну" : "Изменить данные"}
            </Button>
          </div>
        </div>
      ) : (
        <form ref={formRef} onSubmit={submit} noValidate className="pt-8" aria-label="Заявка на расчёт проекта">
          {Object.keys(errors).length > 0 && (
            <div role="alert" className="mb-6 rounded-xl border border-[#8f2a1b]/40 bg-[#8f2a1b]/8 p-4 text-[0.9rem]">
              Проверьте выделенные поля: {Object.values(errors).join("; ")}.
            </div>
          )}
          {status.kind === "error" && (
            <div role="alert" className="mb-6 rounded-xl border border-[#8f2a1b]/40 bg-[#8f2a1b]/8 p-4 text-[0.9rem]">
              {status.message}
            </div>
          )}

          <fieldset className="mb-7">
            <legend className="mb-3 text-[0.95rem] font-medium">Что нужно выполнить</legend>
            {presetTitle && (
              <p className="mute2 mb-3 text-[0.86rem]">
                Услуга предвыбрана: <span className="font-medium text-forest">{presetTitle}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {TYPE_OPTIONS.map((t) => {
                const on = f.types.includes(t);
                return (
                  <label key={t} className="cursor-pointer">
                    <input type="checkbox" name="types[]" value={t} checked={on} onChange={() => toggleType(t)} className="peer sr-only" />
                    <span
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.9rem] transition-colors duration-300",
                        "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest",
                        on ? "border-forest bg-forest text-bone" : "border-forest/25 hover:bg-forest/8",
                      )}
                    >
                      {on && <CheckIcon className="size-3.5" />}
                      {t}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Имя" required error={errors.name}>
              <input id="name" name="name" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={describe("name")} className={inputCls(errors.name)} />
            </Field>
            <Field id="org" label="Организация" required error={errors.org}>
              <input id="org" name="org" autoComplete="organization" value={f.org} onChange={(e) => set("org", e.target.value)} aria-invalid={!!errors.org} aria-describedby={describe("org")} className={inputCls(errors.org)} />
            </Field>
            <Field id="phone" label="Телефон" error={errors.phone} hint="Телефон или почта — достаточно одного">
              <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={describe("phone", true)} className={inputCls(errors.phone)} />
            </Field>
            <Field id="email" label="Эл. почта" error={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={describe("email")} className={inputCls(errors.email)} />
            </Field>
            <Field id="place" label="Район или участок" className="sm:col-span-2" hint="Муниципальный район ХМАО — Югры, лесничество, координаты — что известно">
              <input id="place" name="place" value={f.place} onChange={(e) => set("place", e.target.value)} aria-describedby="place-hint" className={inputCls()} />
            </Field>
            <Field id="comment" label="Задача" className="sm:col-span-2">
              <textarea id="comment" name="comment" rows={4} value={f.comment} onChange={(e) => set("comment", e.target.value)} className={cn(inputCls(), "resize-y")} />
            </Field>
          </div>

          <div className="mt-6">
            <label className="flex cursor-pointer items-start gap-3 text-[0.88rem] leading-snug">
              <input type="checkbox" name="consent" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={describe("consent")} className="peer sr-only" />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest",
                  f.consent ? "border-forest bg-forest text-bone" : errors.consent ? "border-[#8f2a1b]" : "border-forest/40",
                )}
              >
                {f.consent && <CheckIcon className="size-3.5" />}
              </span>
              <span>
                Согласен на обработку персональных данных <span className="ph">[ссылка на политику]</span>
              </span>
            </label>
            {errors.consent && (
              <p id="consent-err" className="mt-1.5 text-[0.84rem] font-medium text-[#8f2a1b]">
                {errors.consent}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Button type="submit" variant="dark" size="lg" disabled={status.kind === "sending"}>
              {status.kind === "sending" ? "Отправляем…" : "Рассчитать проект"}
            </Button>
            <p className="mute2 text-[0.8rem] leading-snug sm:max-w-[16rem]">{demo ? "В деморежиме заявка не уходит на сервер." : "Ответим по указанному телефону или почте."}</p>
          </div>
        </form>
      )}
    </div>
  );
}
