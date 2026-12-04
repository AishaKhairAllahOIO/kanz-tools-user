import { useToastStore } from "../hooks/toast.store";
import { useTranslation } from "react-i18next";

export function Toaster() {
  const { t } = useTranslation();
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
          <button type="button" className="kt-toast__close" onClick={() => dismiss(item.id)} aria-label={t("common:close")}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
