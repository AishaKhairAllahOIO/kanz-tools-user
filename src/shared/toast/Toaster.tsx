import { useToastStore } from "./toast.store";

/** One polite live region; errors use role="alert" so they are announced immediately. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="kt-toaster" aria-live="polite">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={`kt-toast kt-toast--${item.tone}`}
          role={item.tone === "error" ? "alert" : "status"}
        >
          <span>{item.message}</span>
          <button type="button" className="kt-toast__close" onClick={() => dismiss(item.id)} aria-label="إغلاق">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
