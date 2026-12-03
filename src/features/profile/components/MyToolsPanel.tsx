import { useState } from "react";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { WrenchIcon } from "../../../shared/components/icons";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { AuthImage } from "../../../shared/ui/AuthImage";
import { useOwnerEarnings, usePublicationRequests } from "../../provider/hooks/useProvider";
import type { PublicationStatus } from "../../provider/api/provider.api";
import { useMyUnits } from "../hooks/useAccountData";
import type { OwnUnit } from "../api/accountData.api";
import { PublishToolDialog } from "./PublishToolDialog";

const APPROVAL_LABEL: Record<OwnUnit["approvalStatus"], string> = {
  DRAFT: "مسودة",
  PENDING_REVIEW: "قيد المراجعة",
  APPROVED: "معتمدة",
  REJECTED: "مرفوضة",
};

const REQUEST_LABEL: Record<PublicationStatus, string> = {
  PENDING: "قيد المراجعة",
  APPROVED: "معتمد",
  REJECTED: "مرفوض",
};

const SHIPMENT_HINT: Partial<Record<NonNullable<OwnUnit["shipmentStatus"]>, string>> = {
  PENDING_SHIPMENT: "تم اعتماد أداتك. سلّمها لمركز كنز ليبدأ عرضها للتأجير.",
  IN_TRANSIT: "أداتك في الطريق إلى المركز.",
};

const OPERATIONAL_LABEL: Record<OwnUnit["operationalStatus"], string> = {
  ACTIVE: "متاحة للتأجير",
  MAINTENANCE: "في الصيانة",
  UNAVAILABLE: "غير متاحة مؤقتًا",
  RETIRED: "مسحوبة",
};

function tone(status: string): string {
  if (status === "APPROVED" || status === "PAID") return "done";
  if (status === "REJECTED") return "bad";
  return "wait";
}

function Thumb({ mediaId }: { mediaId?: string }) {
  return (
    <span className="tool-card__thumb">
      <AuthImage mediaId={mediaId} fallback={<WrenchIcon width={28} height={28} aria-hidden="true" />} />
    </span>
  );
}

/** "أدواتي للتأجير": earnings, publication requests (pending / rejected) and the units the user owns. */
export function MyToolsPanel() {
  const units = useMyUnits();
  const requests = usePublicationRequests();
  const earnings = useOwnerEarnings();
  const [publishing, setPublishing] = useState(false);

  if (units.isPending || requests.isPending) return <PageSkeleton label="جارٍ تحميل أدواتك" count={2} />;
  if (units.isError || requests.isError) {
    return (
      <StatePanel
        variant="error"
        title="تعذر تحميل أدواتك"
        description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
        actions={
          <button className="kt-btn" type="button" onClick={() => { void units.refetch(); void requests.refetch(); }}>
            حاول مرة أخرى
          </button>
        }
      />
    );
  }

  // Approved requests already became units; show only the ones still waiting or turned down.
  const openRequests = requests.data.filter((request) => request.status !== "APPROVED");
  const empty = units.data.length === 0 && openRequests.length === 0;
  const totals = earnings.data?.totals;

  return (
    <div className="tools-panel">
      <div className="tools-panel__bar">
        {totals ? (
          <dl className="tools-earnings" aria-label="أرباحك">
            <div><dt>قيد الانتظار</dt><dd>{formatMoney(totals.pending)}</dd></div>
            <div><dt>معتمدة</dt><dd>{formatMoney(totals.approved)}</dd></div>
            <div><dt>تم صرفها</dt><dd>{formatMoney(totals.paid)}</dd></div>
          </dl>
        ) : <span />}
        <button type="button" className="kt-btn" onClick={() => setPublishing(true)}>إضافة أداة للتأجير</button>
      </div>

      {empty && (
        <StatePanel
          variant="empty"
          title="لم تعرض أي أداة للتأجير"
          description="أضف أداتك مع صورها، وبعد مراجعتها واعتمادها تظهر للمستأجرين ويصلك ربحها."
        />
      )}

      {openRequests.length > 0 && (
        <section className="tools-section" aria-label="طلبات النشر">
          <h3 className="tools-section__title">طلبات النشر</h3>
          <ul className="tools-list">
            {openRequests.map((request) => (
              <li className="tool-card" key={request.id}>
                <Thumb mediaId={request.mediaIds[0]} />
                <div className="tool-card__info">
                  <strong>{request.title}</strong>
                  <span className="tool-card__meta">{formatMoney(request.rentalPrice)} / يوم</span>
                  {request.status === "REJECTED" && request.rejectionReason && (
                    <span className="tool-card__reason">سبب الرفض: {request.rejectionReason}</span>
                  )}
                </div>
                <span className={`order-chip order-chip--${tone(request.status)}`}>{REQUEST_LABEL[request.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {units.data.length > 0 && (
        <section className="tools-section" aria-label="أدواتي المنشورة">
          <h3 className="tools-section__title">أدواتي</h3>
          <ul className="tools-list">
            {units.data.map((unit) => {
              const hint = unit.approvalStatus === "APPROVED" && unit.shipmentStatus ? SHIPMENT_HINT[unit.shipmentStatus] : undefined;
              const live = unit.approvalStatus === "APPROVED" && unit.shipmentStatus === "RECEIVED";
              return (
                <li className="tool-card" key={unit.id}>
                  <Thumb mediaId={unit.media?.[0]?.id} />
                  <div className="tool-card__info">
                    <strong>{unit.title ?? unit.variant?.name ?? "أداة"}</strong>
                    <span className="tool-card__meta">{formatMoney(unit.rentalPrice)} / يوم</span>
                    {hint && <span className="tool-card__hint">{hint}</span>}
                    {unit.rejectionReason && <span className="tool-card__reason">{unit.rejectionReason}</span>}
                  </div>
                  <span className={`order-chip order-chip--${tone(unit.approvalStatus)}`}>
                    {live ? OPERATIONAL_LABEL[unit.operationalStatus] : APPROVAL_LABEL[unit.approvalStatus]}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <PublishToolDialog open={publishing} onClose={() => setPublishing(false)} />
    </div>
  );
}
