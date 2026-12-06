import { useState } from "react";
import { AddButton, AddTile, SectionHead } from "@shared/components/AddTile";
import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import toolFallback from "@assets/images/catalog/tool-fallback.webp";
import { Link } from "react-router";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { ChevronDownIcon } from "@shared/components/icons";
import { formatMoney } from "@shared/utils/formatCurrency";
import { AuthImage } from "@shared/ui/AuthImage";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { toast } from "@shared/hooks/toast.store";
import { toApiError } from "@shared/api/ApiError";
import { useMyUnits, useOwnerEarnings, usePublicationRequests, useRetireUnit } from "../hooks/useProvider";
import type { OwnUnit, PublicationRequest } from "../types/provider.types";
import { PublishToolDialog } from "./PublishToolDialog";
import { EditToolDialog, PriceChangeDialog } from "./ToolManageDialogs";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { useTranslation } from "react-i18next";

type Tone = "wait" | "done" | "bad" | "active";
type StageKey = "reviewing" | "rejected" | "deliver" | "transit" | "live" | "maintenance" | "unavailable" | "retired";

const STEPS = ["submit", "review", "deliver", "live"] as const;

interface Stage {
  key: StageKey;
  /** index of the step currently in progress (STEPS.length means everything is done) */
  step: number;
  tone: Tone;
}

function requestStage(request: PublicationRequest): Stage {
  return request.status === "REJECTED"
    ? { key: "rejected", step: 1, tone: "bad" }
    : { key: "reviewing", step: 1, tone: "wait" };
}

function unitStage(unit: OwnUnit): Stage {
  if (unit.approvalStatus === "REJECTED") return { key: "rejected", step: 1, tone: "bad" };
  if (unit.approvalStatus !== "APPROVED") return { key: "reviewing", step: 1, tone: "wait" };
  if (unit.shipmentStatus === "IN_TRANSIT") return { key: "transit", step: 2, tone: "wait" };
  if (unit.shipmentStatus !== "RECEIVED") return { key: "deliver", step: 2, tone: "wait" };
  if (unit.operationalStatus === "MAINTENANCE") return { key: "maintenance", step: STEPS.length, tone: "wait" };
  if (unit.operationalStatus === "UNAVAILABLE") return { key: "unavailable", step: STEPS.length, tone: "wait" };
  if (unit.operationalStatus === "RETIRED") return { key: "retired", step: STEPS.length, tone: "bad" };
  return { key: "live", step: STEPS.length, tone: "done" };
}

function Thumb({ mediaId }: { mediaId?: string }) {
  return (
    <span className="tool-card__thumb">
      <AuthImage mediaId={mediaId} fallback={<img src={toolFallback} alt="" loading="lazy" decoding="async" />} />
    </span>
  );
}

function Progress({ stage }: { stage: Stage }) {
  const { t } = useTranslation();
  return (
    <ol className="tool-progress" aria-label={t("provider:panel.howTitle")}>
      {STEPS.map((id, index) => {
        const state = index < stage.step ? "done" : index === stage.step ? (stage.tone === "bad" ? "bad" : "current") : "todo";
        return (
          <li key={id} className={`tool-progress__step is-${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="tool-progress__dot">{state === "done" ? "✓" : state === "bad" ? "!" : index + 1}</span>
            <span className="tool-progress__label">{t(`provider:steps.${id}`)}</span>
          </li>
        );
      })}
    </ol>
  );
}

interface CardProps {
  mediaId?: string;
  name: string;
  price: string;
  stage: Stage;
  reason?: string | null;
  /** Public page of the tool; only set once it is live for renters. */
  viewTo?: string;
  /** Management buttons (edit / change price / retire) or a short note when none apply. */
  actions?: React.ReactNode;
}

function ToolCard({ mediaId, name, price, stage, reason, viewTo, actions }: CardProps) {
  const { t } = useTranslation();
  return (
    <li className={`tool-card tool-card--${stage.tone}`}>
      <div className="tool-card__main">
        <Thumb mediaId={mediaId} />
        <div className="tool-card__info">
          <strong className="tool-card__name">{name}</strong>
          <span className="tool-card__meta">{formatMoney(price)}{" "}{t("provider:panel.perDay")}</span>
        </div>
        {viewTo && <Link className="tool-card__view" to={viewTo}>{t("provider:panel.viewTool")}</Link>}
      </div>
      <Progress stage={stage} />
      <p className={`tool-card__note tool-card__note--${stage.tone}`}>
        {t(`provider:stage.${stage.key}`)}
        {stage.key === "rejected" && reason && <><br />{t("provider:panel.rejectReason")}{" "}{reason}</>}
      </p>
      {actions && <div className="tool-card__actions">{actions}</div>}
    </li>
  );
}

interface FoldProps {
  title: string;
  hint?: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/** A section whose body can be folded so long lists don't push the rest of the page out of reach. */
function FoldSection({ title, hint, count, defaultOpen = true, children }: FoldProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`tools-section tools-fold${open ? " is-open" : ""}`} aria-label={title}>
      <button type="button" className="tools-fold__head" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="tools-fold__titles">
          <h3 className="tools-section__title">{title}</h3>
          {hint && <span className="tools-section__hint">{hint}</span>}
        </span>
        {count !== undefined && <span className="tools-fold__count">{count}</span>}
        <ChevronDownIcon width={20} height={20} className="tools-fold__chevron" aria-hidden="true" />
      </button>
      {open && <div className="tools-fold__body">{children}</div>}
    </section>
  );
}

export function MyToolsPanel() {
  const { t } = useTranslation();
  const [publishing, setPublishing] = useState(false);
  const onPublishingChange = setPublishing;
  const units = useMyUnits();
  const requests = usePublicationRequests();
  const earnings = useOwnerEarnings();
  const [editing, setEditing] = useState<OwnUnit | null>(null);
  const [pricing, setPricing] = useState<OwnUnit | null>(null);
  const [retiring, setRetiring] = useState<OwnUnit | null>(null);
  const retire = useRetireUnit();
  const unitPaging = usePagination(units.data ?? [], 6);

  if (units.isPending || requests.isPending) return <PageSkeleton label={t("provider:panel.loading")} count={2} shape="tools" />;
  if (units.isError || requests.isError) {
    return (
      <StatePanel
        variant="error"
        title={t("provider:panel.loadFailed")}
        description={t("provider:panel.loadFailedHint")}
        actions={
          <button className="kt-btn" type="button" onClick={() => { void units.refetch(); void requests.refetch(); }}>{t("provider:panel.retry")}</button>
        }
      />
    );
  }

  function unitActions(unit: OwnUnit) {
    if (unit.operationalStatus === "RETIRED") return null;
    // Once the company holds the tool the backend refuses edit / retire / price change (UNIT_IN_COMPANY_CUSTODY).
    if (unit.shipmentStatus === "RECEIVED") return <span className="tool-card__locked">{t("provider:manage.inCustody")}</span>;
    return (
      <>
        <button type="button" className="tool-card__btn" onClick={() => setEditing(unit)}>{t("provider:manage.edit")}</button>
        {unit.approvalStatus === "APPROVED" && (
          <button type="button" className="tool-card__btn" onClick={() => setPricing(unit)}>{t("provider:manage.price")}</button>
        )}
        <button type="button" className="tool-card__btn tool-card__btn--danger" onClick={() => setRetiring(unit)}>{t("provider:manage.retire")}</button>
      </>
    );
  }

  const openRequests = requests.data.filter((request) => request.status !== "APPROVED");
  const empty = units.data.length === 0 && openRequests.length === 0;
  const totals = earnings.data?.totals;

  return (
    <div className="tools-panel">
      <SectionHead
        unit={t("provider:panel.countUnit")}
        count={units.data.length + openRequests.length}
        action={!empty && <AddButton label={t("provider:panel.addTool")} onClick={() => setPublishing(true)} />}
      />
      {empty && <AddTile label={t("provider:panel.addTool")} onClick={() => setPublishing(true)} hint={t("provider:panel.intro")} />}

      {totals && (
        <FoldSection title={t("provider:panel.earningsTitle")}>
          <dl className="tools-earnings">
            <div><dt>{t("provider:panel.pending")}</dt><dd>{formatMoney(totals.pending)}</dd><small>{t("provider:panel.pendingHint")}</small></div>
            <div><dt>{t("provider:panel.approved")}</dt><dd>{formatMoney(totals.approved)}</dd><small>{t("provider:panel.approvedHint")}</small></div>
            <div><dt>{t("provider:panel.paidOut")}</dt><dd>{formatMoney(totals.paid)}</dd><small>{t("provider:panel.paidOutHint")}</small></div>
          </dl>
        </FoldSection>
      )}

      {empty && (
        <section className="tools-howto">
          <h3 className="tools-section__title">{t("provider:panel.howTitle")}</h3>
          <Progress stage={{ key: "reviewing", step: 0, tone: "wait" }} />
          <p className="tools-howto__hint">{t("provider:panel.emptyHint")}</p>
        </section>
      )}

      {openRequests.length > 0 && (
        <FoldSection title={t("provider:panel.inProgress")} hint={t("provider:panel.inProgressHint")} count={openRequests.length}>
          <ul className="tools-list">
            {openRequests.map((request) => (
              <ToolCard
                key={request.id}
                mediaId={request.mediaIds[0]}
                name={request.title}
                price={request.rentalPrice}
                stage={requestStage(request)}
                reason={request.rejectionReason}
              />
            ))}
          </ul>
        </FoldSection>
      )}

      {units.data.length > 0 && (
        <FoldSection title={t("provider:panel.liveTools")} hint={t("provider:panel.liveToolsHint")} count={units.data.length}>
          <ul className="tools-list">
            {unitPaging.pageItems.map((unit) => (
              <ToolCard
                key={unit.id}
                mediaId={unit.media?.[0]?.id}
                name={unit.title ?? unit.variant?.name ?? t("provider:panel.tool")}
                price={unit.rentalPrice}
                stage={unitStage(unit)}
                reason={unit.rejectionReason}
                actions={unitActions(unit)}
                viewTo={unit.approvalStatus === "APPROVED" && unit.shipmentStatus === "RECEIVED" && unit.operationalStatus === "ACTIVE"
                  ? PRODUCT_PATHS.unitDetails.replace(":unitId", unit.id)
                  : undefined}
              />
            ))}
          </ul>
          <Pagination page={unitPaging.page} pageCount={unitPaging.pageCount} onChange={unitPaging.setPage} />
        </FoldSection>
      )}

      <PublishToolDialog open={publishing} onClose={() => onPublishingChange(false)} />
      <EditToolDialog unit={editing} onClose={() => setEditing(null)} />
      <PriceChangeDialog unit={pricing} onClose={() => setPricing(null)} />
      <LazyConfirmDialog
        open={Boolean(retiring)}
        tone="danger"
        title={t("provider:manage.retireTitle")}
        description={t("provider:manage.retireText")}
        confirmLabel={t("provider:manage.retireConfirm")}
        loading={retire.isPending}
        onCancel={() => setRetiring(null)}
        onConfirm={() => {
          if (!retiring) return;
          retire.mutate(retiring.id, {
            onSuccess: () => toast.success(t("provider:manage.retired")),
            onError: (error) => toast.error(toApiError(error).message || t("provider:manage.retireFailed")),
            onSettled: () => setRetiring(null),
          });
        }}
      />
    </div>
  );
}
