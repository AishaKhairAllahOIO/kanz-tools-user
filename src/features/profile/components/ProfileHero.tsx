import { useState } from "react";
import { useNavigate } from "react-router";
import { AUTH_PATHS } from "@features/auth/routes/auth.paths";
import { useLogout } from "@features/auth";
import { CameraIcon, CopyIcon, EditUserIcon, PhoneIcon } from "@shared/components/icons";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { toast } from "@shared/hooks/toast.store";
import { useAvatar } from "../utils/avatarStorage";
import type { ProfileUser } from "../types/profile.types";
import { useTranslation } from "react-i18next";

export function ProfileHero({ profile, onEdit }: { profile: ProfileUser; onEdit: () => void }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const navigate = useNavigate();
  const logout = useLogout();
  const avatar = useAvatar(profile.id);
  const initial = Array.from(profile.fullName.trim())[0] ?? "";

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(profile.phone);
      setCopied(true);
      toast.success(t("profile:hero.phoneCopied"));
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(t("profile:hero.phoneCopyFailed"));
    }
  }

  return (
    <section className="profile-hero" aria-label={t("profile:hero.label")}>
      <div className="profile-hero__identity">
        <div className="profile-hero__avatar-wrap">
          <span className="profile-hero__avatar" aria-hidden="true">
            <span className="profile-hero__avatar-face">{avatar ? <img src={avatar} alt="" /> : initial}</span>
          </span>
          <button type="button" className="profile-hero__camera" onClick={onEdit} aria-label={t("profile:hero.changePhoto")}>
            <CameraIcon width={18} height={18} />
          </button>
        </div>
        <div className="profile-hero__info">
          <h3 className="profile-hero__name">{profile.fullName}</h3>
          <button
            type="button"
            className={`profile-hero__phone${copied ? " is-copied" : ""}`}
            onClick={() => void copyPhone()}
            aria-label={t("profile:hero.copyPhone")}
          >
            <PhoneIcon width={14} height={14} />
            <bdi dir="ltr">{profile.phone}</bdi>
            <CopyIcon width={14} height={14} />
          </button>
        </div>
      </div>
      <div className="profile-hero__actions">
        <button className="profile-hero__edit" type="button" onClick={onEdit}>{t("profile:hero.edit")}<EditUserIcon width={24} height={24} />
        </button>
        <button
          className="profile-hero__logout"
          type="button"
          disabled={logout.isPending}
          title={t("profile:hero.logout")}
          aria-label={t("profile:hero.logout")}
          onClick={() => setConfirmingLogout(true)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        </button>
      </div>
      <LazyConfirmDialog
        open={confirmingLogout}
        tone="danger"
        title={t("profile:hero.logoutConfirm.title")}
        description={t("profile:hero.logoutConfirm.description")}
        confirmLabel={t("profile:hero.logoutConfirm.confirm")}
        loading={logout.isPending}
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={() => logout.mutate(undefined, { onSettled: () => navigate(AUTH_PATHS.login, { replace: true }) })}
      />
    </section>
  );
}
