import { Link, useLocation, useParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { LoadingState } from "../../../shared/components/LoadingState";
import { RetryState } from "../../../shared/components/RetryState";
import { formatDate } from "../../../shared/utils/formatDate";
import { formatMoney } from "../../../shared/utils/formatCurrency";
import { PROVIDER_PATHS } from "../.routes/provider.paths";
import { useOwnerEarnings } from "../hooks/useOwnerEarnings";
import { usePublicationRequests } from "../hooks/useProviderDashboard";
import {
  useProviderUnit,
  useProviderUnits,
  useRetireOwnerUnit,
} from "../hooks/useProviderUnits";

const TABS = [
  { label: "نظرة عامة", to: PROVIDER_PATHS.root },
  { label: "وحداتي", to: PROVIDER_PATHS.units },
  { label: "الأرباح", to: PROVIDER_PATHS.earnings },
  { label: "طلبات النشر", to: PROVIDER_PATHS.publicationRequests },
];

function ProviderNavigation() {
  return (
    <nav className="provider-tabs" aria-label="إدارة نشاط التأجير">
      {TABS.map((tab) => <Link key={tab.to} to={tab.to}>{tab.label}</Link>)}
    </nav>
  );
}

function ProviderDashboard() {
  const unitsQuery = useProviderUnits();
  const earningsQuery = useOwnerEarnings();
  const units = unitsQuery.data?.items ?? [];
  const totals = earningsQuery.data?.totals;

  return (
    <FeaturePage title="لوحة المزوّد" description="تابع وحداتك وطلبات النشر ومستحقاتك.">
      <ProviderNavigation />
      <div className="feature-grid">
        <section className="feature-card">
          <h2>وحداتي</h2>
          {unitsQuery.isPending && <LoadingState label="جارٍ تحميل الوحدات..." />}
          {unitsQuery.isError && <RetryState message="تعذر تحميل وحداتك." onRetry={() => void unitsQuery.refetch()} />}
          {!unitsQuery.isPending && !unitsQuery.isError && (
            <p>{units.length ? `${units.length} وحدات مسجلة` : "لا توجد وحدات مسجلة بعد."}</p>
          )}
          <Link className="feature-button" to={PROVIDER_PATHS.units}>عرض الوحدات</Link>
        </section>
        <section className="feature-card">
          <h2>المستحقات المعتمدة</h2>
          {earningsQuery.isPending && <LoadingState label="جارٍ تحميل الأرباح..." />}
          {earningsQuery.isError && <RetryState message="تعذر تحميل الأرباح." onRetry={() => void earningsQuery.refetch()} />}
          {totals && <p>{formatMoney(totals.approved)}</p>}
          <Link className="feature-button-secondary" to={PROVIDER_PATHS.earnings}>عرض الأرباح</Link>
        </section>
        <section className="feature-card">
          <h2>طلبات النشر</h2>
          <p>تابع حالة الأدوات التي أرسلتها للمراجعة.</p>
          <Link className="feature-button-secondary" to={PROVIDER_PATHS.publicationRequests}>عرض الطلبات</Link>
        </section>
      </div>
    </FeaturePage>
  );
}

function ProviderUnitsPage() {
  const unitsQuery = useProviderUnits();
  const units = unitsQuery.data?.items ?? [];

  return (
    <FeaturePage
      title="وحداتي"
      description="تعرض هذه القائمة وحداتك المسجلة لدى المنصة."
      backTo={PROVIDER_PATHS.root}
      backLabel="لوحة المزوّد"
    >
      <ProviderNavigation />
      {unitsQuery.isPending && <LoadingState label="جارٍ تحميل الوحدات..." />}
      {unitsQuery.isError && <RetryState message="تعذر تحميل وحداتك." onRetry={() => void unitsQuery.refetch()} />}
      {!unitsQuery.isPending && !unitsQuery.isError && units.length === 0 && (
        <section className="feature-card">
          <h2>لا توجد وحدات مسجلة</h2>
          <p>يمكنك متابعة طلبات النشر لمعرفة حالة الأدوات المقدمة للمراجعة.</p>
          <Link className="feature-button-secondary" to={PROVIDER_PATHS.publicationRequests}>طلبات النشر</Link>
        </section>
      )}
      <ul className="feature-list">
        {units.map((unit) => (
          <li className="feature-list-item" key={unit.id}>
            <div>
              <strong>{unit.title ?? unit.variant?.name ?? "وحدة تأجير"}</strong>
              <p>{unit.approvalStatus === "APPROVED" ? "مقبولة" : unit.approvalStatus === "REJECTED" ? "مرفوضة" : "قيد المراجعة"}</p>
            </div>
            {unit.id && <Link className="feature-button-secondary" to={PROVIDER_PATHS.unitDetails.replace(":unitId", unit.id)}>التفاصيل</Link>}
          </li>
        ))}
      </ul>
    </FeaturePage>
  );
}

function ProviderUnitDetailsPage({ unitId }: { unitId: string }) {
  const unitQuery = useProviderUnit(unitId);
  const retireUnit = useRetireOwnerUnit();
  const unit = unitQuery.data;

  return (
    <FeaturePage
      title={unit?.title ?? "تفاصيل الوحدة"}
      description="تابع حالة الوحدة واطلب مراجعة سعرها."
      backTo={PROVIDER_PATHS.units}
      backLabel="وحداتي"
      breadcrumbs={[
        { label: "الرئيسية", to: "/" },
        { label: "لوحة المزوّد", to: PROVIDER_PATHS.root },
        { label: "وحداتي", to: PROVIDER_PATHS.units },
      ]}
    >
      {unitQuery.isPending && <LoadingState label="جارٍ تحميل الوحدة..." />}
      {unitQuery.isError && <RetryState message="تعذر العثور على هذه الوحدة." onRetry={() => void unitQuery.refetch()} />}
      {unit && (
        <section className="feature-card">
            <h2>بيانات الوحدة</h2>
            <p className="feature-status">{unit.approvalStatus === "APPROVED" ? "مقبولة" : unit.approvalStatus === "REJECTED" ? "مرفوضة" : "قيد المراجعة"}</p>
            <p>{unit.description}</p>
            {unit.rejectionReason && <p className="feature-error">{unit.rejectionReason}</p>}
            <p>حالة التشغيل: {unit.operationalStatus ?? "غير محددة"}</p>
            {unit.id && unit.operationalStatus !== "RETIRED" && (
              <button
                className="feature-button-secondary"
                type="button"
                disabled={retireUnit.isPending}
                onClick={() => unit.id && retireUnit.mutate(unit.id)}
              >
                إيقاف الوحدة
              </button>
            )}
            {retireUnit.isError && <p className="feature-error" role="alert">تعذر إيقاف الوحدة.</p>}
            {retireUnit.isSuccess && <p className="feature-success" role="status">تم إيقاف الوحدة.</p>}
            <p className="feature-empty-note">طلبات مراجعة السعر غير مفعلة لأن حقولها غير موضحة في توثيق الواجهة.</p>
        </section>
      )}
    </FeaturePage>
  );
}

function PublicationRequestsPage() {
  const requestsQuery = usePublicationRequests();
  const requests = requestsQuery.data?.items ?? [];
  const statusLabels = { PENDING: "قيد المراجعة", APPROVED: "مقبول", REJECTED: "مرفوض" };

  return (
    <FeaturePage
      title="طلبات النشر"
      description="تابع مراجعة الأدوات التي قدمتها للنشر."
      backTo={PROVIDER_PATHS.root}
      backLabel="لوحة المزوّد"
    >
      <ProviderNavigation />
      {requestsQuery.isPending && <LoadingState label="جارٍ تحميل طلبات النشر..." />}
      {requestsQuery.isError && <RetryState message="تعذر تحميل طلبات النشر." onRetry={() => void requestsQuery.refetch()} />}
      {!requestsQuery.isPending && !requestsQuery.isError && requests.length === 0 && (
        <section className="feature-card">
          <h2>لا توجد طلبات نشر</h2>
        </section>
      )}
      <p className="feature-empty-note">إرسال طلب نشر جديد غير مفعّل لأن حقول الطلب غير موضحة في توثيق الواجهة.</p>
      <ul className="feature-list">
        {requests.map((request) => (
          <li className="feature-list-item" key={request.id}>
            <div>
              <strong>{request.title ?? "طلب نشر أداة"}</strong>
              {request.description && <p>{request.description}</p>}
              {request.createdAt && <p>{formatDate(request.createdAt)}</p>}
              {request.rejectionReason && <p className="feature-error">{request.rejectionReason}</p>}
            </div>
            <span className="feature-status">{statusLabels[request.status]}</span>
          </li>
        ))}
      </ul>
    </FeaturePage>
  );
}

function ProviderEarningsPage() {
  const earningsQuery = useOwnerEarnings();
  const earnings = earningsQuery.data;
  const totalLabels: Record<string, string> = {
    pending: "قيد المراجعة",
    approved: "مستحق",
    processing: "قيد التحويل",
    paid: "تم تحويله",
    failed: "تعذّر تحويله",
  };

  return (
    <FeaturePage title="الأرباح والتحويلات" description="ملخص المستحقات وسجل الدفعات." backTo={PROVIDER_PATHS.root} backLabel="لوحة المزوّد">
      <ProviderNavigation />
      {earningsQuery.isPending && <LoadingState label="جارٍ تحميل الأرباح..." />}
      {earningsQuery.isError && <RetryState message="تعذر تحميل الأرباح." onRetry={() => void earningsQuery.refetch()} />}
      {earnings && (
        <>
          <div className="feature-grid">
            {Object.entries(earnings.totals).map(([key, amount]) => (
              <article className="feature-card" key={key}>
                <h2>{totalLabels[key] ?? "الرصيد"}</h2><p>{formatMoney(amount)}</p>
              </article>
            ))}
          </div>
          <section className="feature-card feature-section-spaced">
            <h2>سجل التحويلات</h2>
            <ul className="feature-list">
              {!earnings.payouts.length && <li>لا توجد تحويلات مسجلة بعد.</li>}
              {earnings.payouts.map((payout) => (
                <li className="feature-list-item" key={payout.id}>
                  <div>
                    <strong>{formatMoney(payout.amount)}</strong>
                    <p>{payout.payoutMethod === "BANK_TRANSFER" ? "تحويل بنكي" : payout.payoutMethod === "CASH" ? "نقدًا" : "إلكتروني"} · {formatDate(payout.createdAt)}</p>
                  </div>
                  <span className="feature-status">{payout.status}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </FeaturePage>
  );
}

export function ProviderPage() {
  const location = useLocation();
  const { unitId } = useParams();

  if (unitId) return <ProviderUnitDetailsPage unitId={unitId} />;
  if (location.pathname === PROVIDER_PATHS.units) return <ProviderUnitsPage />;
  if (location.pathname === PROVIDER_PATHS.earnings) return <ProviderEarningsPage />;
  if (location.pathname === PROVIDER_PATHS.publicationRequests) return <PublicationRequestsPage />;
  return <ProviderDashboard />;
}
