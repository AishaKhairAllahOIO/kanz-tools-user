import { lazy, Suspense } from "react";
import type { ConfirmDialogProps } from "./ConfirmDialog";

const ConfirmDialog = lazy(() => import("./ConfirmDialog"));

/** The dialog chunk loads the first time it is opened; nothing is fetched for pages that never confirm. */
export function LazyConfirmDialog(props: ConfirmDialogProps) {
  if (!props.open) return null;
  return (
    <Suspense fallback={null}>
      <ConfirmDialog {...props} />
    </Suspense>
  );
}
