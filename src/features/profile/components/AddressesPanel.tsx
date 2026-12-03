import { Link } from "react-router";
import { BuildingIcon, HomeIcon, PencilIcon, PinIcon, PlusIcon, TrashIcon } from "../../../shared/components/icons";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { toast } from "../../../shared/toast/toast.store";
import { isServedArea } from "../config/serviceAreas";
import { PROFILE_PATHS } from "../.routes/profile.paths";
import { useAddresses } from "../hooks/useAddresses";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { addressTitle } from "../lib/address";
import type { Address } from "../types/profile.types";

const TYPE_ICON = { HOME: HomeIcon, WORK: BuildingIcon, OTHER: PinIcon } as const;

function AddressTile({ address, index }: { address: Address; index: number }) {
  const update = useUpdateAddress();
  const remove = useDeleteAddress();
  const Icon = TYPE_ICON[address.addressType];
  const served = isServedArea(address.city, address.area);
  const editTo = `${PROFILE_PATHS.addresses}?edit=${address.id}`;

  const makeDefault = () =>
    update.mutate(
      { addressId: address.id, payload: { isDefault: true } },
      { onError: () => toast.error("تعذر تعيين العنوان كافتراضي") },
    );
  const del = () => {
    if (!window.confirm("هل تريد حذف هذا العنوان؟")) return;
    remove.mutate(address.id, { onError: () => toast.error("تعذر حذف العنوان") });
  };

  return (
    <article
      className={`addr-tile${address.isDefault ? " addr-tile--default" : ""}`}
      style={{ "--addr-i": index } as React.CSSProperties}
    >
      <header className="addr-tile__head">
        <span className="addr-tile__icon"><Icon width={22} height={22} /></span>
        <h3 className="addr-tile__title">{addressTitle(address)}</h3>
        {address.isDefault && <span className="addr-tile__badge">العنوان الافتراضي</span>}
      </header>
      <p className="addr-tile__city">{address.city} - {address.area}</p>
      {address.street && <p className="addr-tile__street">{address.street}</p>}
      <footer className="addr-tile__foot">
        {address.isDefault ? (
          <span className={`addr-tile__status ${served ? "is-ok" : "is-bad"}`}>
            {served ? "معتمد للتوصيل" : "خارج نطاق التوصيل"}
          </span>
        ) : (
          <button className="addr-tile__default" type="button" disabled={update.isPending} onClick={makeDefault}>
            تعيين كافتراضي
          </button>
        )}
        <div className="addr-tile__actions">
          <Link className="addr-tile__action" to={editTo}><PencilIcon width={16} height={16} />تعديل</Link>
          <button className="addr-tile__action addr-tile__action--danger" type="button" disabled={remove.isPending} onClick={del}>
            <TrashIcon width={16} height={16} />حذف
          </button>
        </div>
      </footer>
    </article>
  );
}

/** "عناويني" tab: saved addresses as cards. Adding/editing happens on the address form page (map + zone check). */
export function AddressesPanel() {
  const query = useAddresses();
  const addresses = query.data ?? [];

  return (
    <div className="addr-panel">
      <section className="addr-panel__head">
        <div>
          <h2 className="addr-panel__title">عناويني المحفوظة</h2>
          <p className="addr-panel__sub">عناوين استلام وتسليم الأدوات المستأجرة أو المعروضة للتأجير.</p>
        </div>
        <Link className="addr-panel__add" to={PROFILE_PATHS.addresses}>
          <PlusIcon width={18} height={18} />
          إضافة عنوان جديد
        </Link>
      </section>

      {query.isPending && <PageSkeleton label="جارٍ تحميل العناوين" count={2} />}
      {query.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل عناوينك"
          actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>حاول مرة أخرى</button>}
        />
      )}
      {query.isSuccess && addresses.length === 0 && (
        <StatePanel
          variant="empty"
          icon={<PinIcon />}
          title="لا توجد عناوين محفوظة"
          description="أضف عنوان التوصيل لتسريع الحجز."
          actions={<Link className="kt-btn" to={PROFILE_PATHS.addresses}>إضافة عنوان</Link>}
        />
      )}
      {addresses.length > 0 && (
        <div className="addr-grid">
          {addresses.map((address, index) => <AddressTile key={address.id} address={address} index={index} />)}
        </div>
      )}
    </div>
  );
}
