import { useState } from "react";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import type { Address, AddressInput } from "../types/profile.types";
import { useAddresses } from "../hooks/useAddresses";
import { useCreateAddress } from "../hooks/useCreateAddress";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { PROFILE_PATHS } from "../.routes/profile.paths";
import { LoadingState } from "../../../shared/components/LoadingState";
import { RetryState } from "../../../shared/components/RetryState";
import { AddressForm } from "../components/AddressForm";
import { AddressCard } from "../components/AddressCard";

export function AddressesPage() {
  const addressesQuery = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const [editing, setEditing] = useState<Address>();
  const [formKey, setFormKey] = useState(0);

  function handleSubmit(payload: AddressInput) {
    if (editing) {
      updateAddress.mutate(
        { addressId: editing.id, payload },
        { onSuccess: () => { setEditing(undefined); setFormKey((k) => k + 1); } },
      );
    } else {
      createAddress.mutate(payload, { onSuccess: () => setFormKey((k) => k + 1) });
    }
  }

  const saving = createAddress.isPending || updateAddress.isPending;

  return (
    <FeaturePage title="عناويني" description="احفظ عناوين التوصيل لتسريع الحجز." backTo={PROFILE_PATHS.account} backLabel="حسابي">
      {addressesQuery.isPending && <LoadingState label="جارٍ تحميل العناوين..." />}
      {addressesQuery.isError && (
        <RetryState message="تعذر تحميل عناوينك." onRetry={() => void addressesQuery.refetch()} />
      )}

      <div className="feature-grid">
        <section>
          <h2>العناوين المحفوظة</h2>
          {addressesQuery.data?.length ? (
            addressesQuery.data.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                deleting={deleteAddress.isPending}
                onEdit={() => { setEditing(address); setFormKey((k) => k + 1); }}
                onDelete={() => deleteAddress.mutate(address.id)}
              />
            ))
          ) : (
            !addressesQuery.isPending && !addressesQuery.isError && (
              <div className="product-empty-state">
                <p>لم تضف أي عنوان بعد. حدد موقعك على الخريطة لإكمال الحجز.</p>
              </div>
            )
          )}
          {deleteAddress.isError && <p className="feature-error" role="alert">تعذر حذف العنوان.</p>}
        </section>

        <div>
          <h2>{editing ? "تعديل العنوان" : "إضافة عنوان"}</h2>
          <AddressForm
            key={`${editing?.id ?? "new"}-${formKey}`}
            address={editing}
            saving={saving}
            submitLabel={editing ? "حفظ التعديلات" : "إضافة العنوان"}
            onSubmit={handleSubmit}
            onCancel={editing ? () => { setEditing(undefined); setFormKey((k) => k + 1); } : undefined}
          />
          {(createAddress.isError || updateAddress.isError) && <p className="feature-error" role="alert">تعذر حفظ العنوان.</p>}
          {(createAddress.isSuccess || updateAddress.isSuccess) && <p className="feature-success" role="status">تم حفظ العنوان.</p>}
        </div>
      </div>
    </FeaturePage>
  );
}