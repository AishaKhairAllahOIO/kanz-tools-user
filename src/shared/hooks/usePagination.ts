import { useEffect, useState } from "react";

/** Client-side paging over an already loaded list; resets to page 1 when `resetKey` changes. */
export function usePagination<T>(items: T[], pageSize: number, resetKey = "") {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = state.key === resetKey ? Math.min(state.page, pageCount) : 1;

  useEffect(() => {
    if (state.key !== resetKey) setState({ page: 1, key: resetKey });
  }, [resetKey, state.key]);

  function setPage(page: number) {
    setState({ page: Math.min(Math.max(1, page), pageCount), key: resetKey });
  }

  const start = (current - 1) * pageSize;
  return { page: current, pageCount, setPage, pageItems: items.slice(start, start + pageSize), total: items.length };
}
