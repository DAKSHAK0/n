import Link from "next/link";

export function SearchForm({
  action,
  defaultValue = "",
  placeholder,
  submitLabel,
}: {
  action: string;
  defaultValue?: string;
  placeholder: string;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row">
      <input
        type="search"
        name="query"
        defaultValue={defaultValue}
        placeholder={placeholder}
        data-cursor="interactive"
        className="input-shell min-h-14 flex-1 rounded-[18px] px-5 text-sm text-foreground outline-none transition"
      />

      <div className="flex gap-2">
        <button
          type="submit"
          data-cursor="interactive"
          className="button-primary min-h-14 rounded-[18px] px-5 text-sm font-semibold transition"
        >
          {submitLabel}
        </button>

        {defaultValue ? (
          <Link
            href={action}
            data-cursor="interactive"
            className="button-secondary inline-flex min-h-14 items-center justify-center rounded-[18px] px-5 text-sm font-medium transition"
          >
            Clear
          </Link>
        ) : null}
      </div>
    </form>
  );
}
