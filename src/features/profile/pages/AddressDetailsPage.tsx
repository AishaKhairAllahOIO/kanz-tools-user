import { useNavigate, useParams } from "react-router";
import { FeaturePage } from "../../../shared/components/FeaturePage";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { useAddress } from "../hooks/useAddress";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { PROFILE_PATHS } from "../.routes/profile.paths";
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
      backTo={PROFILE_PATHS.addresses}
      description="حدّث موقع التوصيل أو احذف هذا العنوان."
    >
      {addressQuery.isPending && <PageSkeleton label="جارٍ تحميل العنوان" count={1} />}

      {addressQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر العثور على هذا العنوان"
          actions={<button className="kt-btn" type="button" onClick={() => void addressQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {address && (
        <>
          <AddressForm
            address={address}
            saving={updateAddress.isPending}
            submitLabel="حفظ التعديلات"
            onSubmit={(payload) => updateAddress.mutate({ addressId: address.id, payload })}
          />
          <div>
            <button
              className="kt-btn kt-btn--danger"
              type="button"
              disabled={deleteAddress.isPending}
              onClick={() => deleteAddress.mutate(address.id, { onSuccess: () => navigate(PROFILE_PATHS.addresses) })}
            >
              حذف العنوان
            </button>
          </div>
          {updateAddress.isSuccess && <p className="kt-alert kt-alert--success" role="status">تم تحديث العنوان.</p>}
          {(updateAddress.isError || deleteAddress.isError) && <p className="kt-alert" role="alert">تعذر حفظ التغييرات.</p>}
        </>
      )}
    </FeaturePage>
  );
}
