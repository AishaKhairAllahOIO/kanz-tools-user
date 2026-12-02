import { useNavigate, useParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { useAddress } from "../hooks/useAddress";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { PROFILE_PATHS } from "../.routes/profile.paths";
import { LoadingState } from "../../../shared/components/LoadingState";
import { RetryState } from "../../../shared/components/RetryState";
import { AddressForm } from "../components/AddressForm";

export function AddressDetailsPage() {
  const { addressId } = useParams();
  const navigate = useNavigate();
  const addressQuery = useAddress(addressId ?? "");
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const address = addressQuery.data;

  return (
    <FeaturePage
      title="تفاصيل العنوان"
      description="حدّث موقع التوصيل أو احذف هذا العنوان."
      backTo={PROFILE_PATHS.addresses}
      backLabel="العناوين"
      breadcrumbs={[
        { label: "الرئيسية", to: "/" },
        { label: "حسابي", to: PROFILE_PATHS.account },
        { label: "عناويني", to: PROFILE_PATHS.addresses },
      ]}
    >
      {addressQuery.isPending && <LoadingState label="جارٍ تحميل العنوان..." />}
      {addressQuery.isError && (
        <RetryState message="تعذر العثور على هذا العنوان." onRetry={() => void addressQuery.refetch()} />
      )}
      {address && (
        <>
          <AddressForm
            address={address}
            saving={updateAddress.isPending}
            submitLabel="حفظ التعديلات"
            onSubmit={(payload) => updateAddress.mutate({ addressId: address.id, payload })}
          />
          <div className="feature-actions">
            <button
              className="feature-button-secondary"
              type="button"
              disabled={deleteAddress.isPending}
              onClick={() => deleteAddress.mutate(address.id, { onSuccess: () => navigate(PROFILE_PATHS.addresses) })}
            >
              حذف العنوان
            </button>
          </div>
          {updateAddress.isSuccess && <p className="feature-success" role="status">تم تحديث العنوان.</p>}
          {(updateAddress.isError || deleteAddress.isError) && <p className="feature-error" role="alert">تعذر حفظ التغييرات.</p>}
        </>
      )}
    </FeaturePage>
  );
}