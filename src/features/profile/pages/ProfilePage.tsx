import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMyProfile } from "../hooks/useMyProfile";
import { useUpdateMyProfile } from "../hooks/useUpdateMyProfile";
import { LoadingState } from "../../../shared/components/LoadingState";
import { RetryState } from "../../../shared/components/RetryState";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";

export function ProfilePage() {
  const { t } = useTranslation("auth");
  const profileQuery = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  useDocumentTitle(t("account.title"));

  const initials = Array.from(profileQuery.data?.fullName.trim() ?? "")[0] ?? "";

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateProfile.mutate({
      fullName: String(formData.get("fullName") ?? "").trim(),
    });
  }

  return (
    <main className="account-page" aria-label={t("account.title")}>
      {profileQuery.data && (
        <section className="account-identity" aria-label={t("account.identity")}>
          <span className="account-identity-avatar" aria-hidden="true">{initials}</span>
          <div className="account-identity-details">
            <h2>{profileQuery.data.fullName}</h2>
            <p><bdi dir="ltr">{profileQuery.data.phone}</bdi></p>
          </div>
        </section>
      )}
      <div className="account-form-grid">
        <form className="feature-card feature-form account-form" onSubmit={handleProfileSubmit}>
          <div className="account-section-heading">
            <h2>{t("account.personalData")}</h2>
          </div>
          {profileQuery.isPending && <LoadingState label={t("account.loadingPersonal")} />}
          {profileQuery.isError && (
            <RetryState message={t("account.loadPersonalError")} onRetry={() => void profileQuery.refetch()} />
          )}
          {profileQuery.data && (
            <>
              <label className="feature-field">
                {t("account.fullName")}
                <input name="fullName" defaultValue={profileQuery.data.fullName} required maxLength={150} />
              </label>
              <p className="feature-field">
                {t("account.phone")}
                <bdi dir="ltr">{profileQuery.data.phone}</bdi>
              </p>
              <button className="feature-button" type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending ? t("account.saving") : t("account.savePersonalData")}
              </button>
            </>
          )}
          {updateProfile.isSuccess && <p className="feature-success" role="status">{t("account.personalSaved")}</p>}
          {updateProfile.isError && <p className="feature-error" role="alert">{t("account.personalSaveError")}</p>}
        </form>
      </div>
    </main>
  );
}
