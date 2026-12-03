import { useState } from "react";
import { useNavigate } from "react-router";
import { AUTH_PATHS } from "../../auth/.routes/auth.paths";
import { useLogout } from "../../auth/hooks/useLogout";
import { CopyIcon, EditUserIcon, PhoneIcon } from "../../../shared/components/icons";
import { toast } from "../../../shared/toast/toast.store";
import { useAvatar } from "../lib/avatarStorage";
import type { ProfileUser } from "../types/profile.types";

/** Header card: avatar ring, name, phone chip (tap to copy) and the edit button. Only data the backend has. */
export function ProfileHero({ profile, onEdit }: { profile: ProfileUser; onEdit: () => void }) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const logout = useLogout();
  const avatar = useAvatar(profile.id);
  const initial = Array.from(profile.fullName.trim())[0] ?? "";

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(profile.phone);
      setCopied(true);
      toast.success("تم نسخ رقم الهاتف");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("تعذر نسخ الرقم");
    }
  }

  return (
    <section className="profile-hero" aria-label="الملف الشخصي">
      <span className="profile-hero__avatar" aria-hidden="true">
        <span className="profile-hero__avatar-face">{avatar ? <img src={avatar} alt="" /> : initial}</span>
      </span>
      <div className="profile-hero__info">
        <h2 className="profile-hero__name">{profile.fullName}</h2>
        <button
          type="button"
          className={`profile-hero__phone${copied ? " is-copied" : ""}`}
          onClick={() => void copyPhone()}
          aria-label="نسخ رقم الهاتف"
        >
          <PhoneIcon width={16} height={16} />
          <bdi dir="ltr">{profile.phone}</bdi>
          <CopyIcon width={16} height={16} />
        </button>
      </div>
      <div className="profile-hero__actions">
        <button className="profile-hero__edit" type="button" onClick={onEdit}>
          تعديل البروفايل
          <EditUserIcon width={20} height={20} />
        </button>
        <button
          className="profile-hero__logout"
          type="button"
          disabled={logout.isPending}
          onClick={() => logout.mutate(undefined, { onSettled: () => navigate(AUTH_PATHS.login, { replace: true }) })}
        >
          تسجيل الخروج
        </button>
      </div>
    </section>
  );
}
