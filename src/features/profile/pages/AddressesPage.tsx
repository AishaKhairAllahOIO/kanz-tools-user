import { PROFILE_PATHS } from "../.routes/profile.paths";
import { useState } from "react";
import { toApiError } from "../../../shared/api/axiosError";
import { useSearchParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { PinIcon } from "../../../shared/components/icons";
import type { Address, AddressInput } from "../types/profile.types";
import { useAddresses } from "../hooks/useAddresses";
import { useCreateAddress } from "../hooks/useCreateAddress";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { AddressForm } from "../components/AddressForm";
import { AddressCard } from "../components/AddressCard";

export function AddressesPage() {
  const addressesQuery = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const [params, setParams] = useSearchParams();
  const [picked, setPicked] = useState<Address>();
  const [formKey, setFormKey] = useState(0);
  const addresses = addressesQuery.data ?? [];
  const editId = params.get("edit");
  const editing = picked ?? (editId ? addresses.find((address) => address.id === editId) : undefined);

  function resetForm() {
    setPicked(undefined);
    if (params.has("edit")) setParams({}, { replace: true });
    setFormKey((key) => key + 1);
  }

  function handleSubmit(payload: AddressInput) {
    if (editing) {
      updateAddress.mutate({ addressId: editing.id, payload }, { onSuccess: resetForm });
    } else {
      createAddress.mutate(payload, { onSuccess: resetForm });
    }
  }

  return (
    <FeaturePage
      title="عناويني"
      backTo={PROFILE_PATHS.account}
      description="احفظ عناوين التوصيل لتسريع الحجز."
    >
      <div className="addresses-layout">
        <section className="address-list" aria-labelledby="saved-addresses-title">
          <h2 className="kt-panel__title" id="saved-addresses-title">العناوين المحفوظة</h2>

          {addressesQuery.isPending && <PageSkeleton label="جارٍ تحميل العناوين" count={2} />}

          {addressesQuery.isError && (
            <StatePanel
              variant="error"
              title="تعذر تحميل عناوينك"
              actions={<button className="kt-btn" type="button" onClick={() => void addressesQuery.refetch()}>حاول مرة أخرى</button>}
            />
          )}

          {addressesQuery.isSuccess && addresses.length === 0 && (
            <StatePanel
              variant="empty"
              icon={<PinIcon />}
              title="لا توجد عناوين محفوظة"
              description="أضف عنوانك الأول من النموذج لتستخدمه عند الحجز."
            />
          )}

          {addresses.length > 0 && (
            <div className="address-list">
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  deleting={deleteAddress.isPending}
                  onEdit={() => { setPicked(address); setFormKey((key) => key + 1); }}
                  onDelete={() => deleteAddress.mutate(address.id)}
                />
              ))}
            </div>
          )}
          {deleteAddress.isError && <p className="kt-alert" role="alert">تعذر حذف العنوان.</p>}
        </section>

        <div className="address-list">
          <h2 className="kt-panel__title">{editing ? "تعديل العنوان" : "إضافة عنوان"}</h2>
          <AddressForm
            key={`${editing?.id ?? "new"}-${formKey}`}
            address={editing}
            saving={createAddress.isPending || updateAddress.isPending}
            submitLabel={editing ? "حفظ التعديلات" : "إضافة العنوان"}
            onSubmit={handleSubmit}
            onCancel={editing ? resetForm : undefined}
          />
          {(createAddress.isError || updateAddress.isError) && (
            <p className="kt-alert" role="alert">
              تعذر حفظ العنوان: {toApiError(createAddress.error ?? updateAddress.error).message}
            </p>
          )}
          {(createAddress.isSuccess || updateAddress.isSuccess) && <p className="kt-alert kt-alert--success" role="status">تم حفظ العنوان.</p>}
        </div>
      </div>
    </FeaturePage>
  );
}
