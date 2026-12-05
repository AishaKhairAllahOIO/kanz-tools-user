import { useTranslation } from "react-i18next";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type Props = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  /** Scroll to this element's top after a page change (defaults to the list top). */
  scrollTarget?: string;
};

function pagesToShow(page: number, count: number): (number | "gap")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set([1, count, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= count - 2) [count - 1, count - 2, count - 3].forEach((n) => set.add(n));
  const sorted = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({ page, pageCount, onChange, scrollTarget }: Props) {
  const { t } = useTranslation();
  if (pageCount <= 1) return null;

  function go(next: number) {
    onChange(next);
    const el = scrollTarget ? document.querySelector(scrollTarget) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav className="kt-pagination" aria-label={t("common:pagination.label")}>
      <button className="kt-pagination__arrow" type="button" disabled={page <= 1} onClick={() => go(page - 1)} aria-label={t("common:pagination.prev")}>
        <ChevronRightIcon width={18} height={18} />
        <span className="kt-pagination__arrow-text">{t("common:pagination.prev")}</span>
      </button>
      <ul className="kt-pagination__list">
        {pagesToShow(page, pageCount).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} className="kt-pagination__gap" aria-hidden="true">…</li>
          ) : (
            <li key={item}>
              <button
                className={`kt-pagination__page${item === page ? " is-active" : ""}`}
                type="button"
                aria-current={item === page ? "page" : undefined}
                aria-label={t("common:pagination.page", { page: item })}
                onClick={() => go(item)}
              >
                {item.toLocaleString("ar")}
              </button>
            </li>
          ),
        )}
      </ul>
      <button className="kt-pagination__arrow" type="button" disabled={page >= pageCount} onClick={() => go(page + 1)} aria-label={t("common:pagination.next")}>
        <span className="kt-pagination__arrow-text">{t("common:pagination.next")}</span>
        <ChevronLeftIcon width={18} height={18} />
      </button>
    </nav>
  );
}
