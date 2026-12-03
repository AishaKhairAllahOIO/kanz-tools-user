import { StatePanel } from "../../../shared/components/StatePanel";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { useMyUnits } from "../hooks/useAccountData";

const APPROVAL_LABEL: Record<string, string> = {
  DRAFT: "مسودة",
  PENDING_REVIEW: "قيد المراجعة",
  PENDING_VERIFICATION: "بانتظار التحقق",
  APPROVED: "معتمدة",
  REJECTED: "مرفوضة",
};

export function MyToolsPanel() {
  const query = useMyUnits();
  if (query.isPending) return <PageSkeleton label="جارٍ تحميل أدواتك" count={2} />;
  if (query.isError) {
    return (
      <StatePanel
        variant="error"
        title="تعذر تحميل أدواتك"
        description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
        actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>}
      />
    );
  }
  if (query.data.length === 0) {
    return <StatePanel variant="empty" title="لم تعرض أي أداة للتأجير" description="الأدوات التي تقدمها للتأجير ستظهر هنا مع حالة اعتمادها." />;
  }
  return (
    <ul className="profile-list">
      {query.data.map((unit) => (
        <li className="kt-panel profile-list__item" key={unit.id}>
          <div>
            <strong>{unit.title ?? unit.variant?.name ?? "أداة"}</strong>
            {unit.rejectionReason && <span className="profile-list__meta">{unit.rejectionReason}</span>}
          </div>
          {unit.approvalStatus && <span className="kt-tag">{APPROVAL_LABEL[unit.approvalStatus] ?? unit.approvalStatus}</span>}
        </li>
      ))}
    </ul>
  );
}
