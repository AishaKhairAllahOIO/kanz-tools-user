import { useTranslation } from "react-i18next";
import { ChevronDownIcon } from "./icons";

type Props = {
  loaded: number;
  hasMore: boolean;
  loading: boolean;
  onClick: () => void;
};

export function LoadMoreButton({ loaded, hasMore, loading, onClick }: Props) {
  const { t } = useTranslation();
  if (!hasMore && loaded === 0) return null;
  return (
    <div className="kt-loadmore">
      <span className="kt-loadmore__count">{t("common:pagination.shown", { count: loaded })}</span>
      {hasMore ? (
        <button className="kt-loadmore__btn" type="button" disabled={loading} onClick={onClick}>
          {loading ? <span className="kt-loadmore__spinner" aria-hidden="true" /> : <ChevronDownIcon width={18} height={18} />}
          {loading ? t("common:pagination.loading") : t("common:pagination.loadMore")}
        </button>
      ) : (
        <span className="kt-loadmore__end">{t("common:pagination.end")}</span>
      )}
    </div>
  );
}
