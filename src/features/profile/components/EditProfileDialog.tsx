import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { EditUserIcon, PlusIcon } from "@shared/components/icons";
import { toast } from "@shared/hooks/toast.store";
import { useUpdateMyProfile } from "../hooks/useUpdateMyProfile";
import { imageFileToAvatar, saveAvatar, useAvatar } from "../utils/avatarStorage";
import { updateProfileSchema } from "../schemas/profile.schema";
import type { ProfileUser } from "../types/profile.types";
import { useTranslation } from "react-i18next";

const MAX_FILE_BYTES = 8 * 1024 * 1024;

interface Props {
  open: boolean;
  profile: ProfileUser;
  onClose: () => void;
}

export function EditProfileDialog({ open, profile, onClose }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const stored = useAvatar(profile.id);
  const updateProfile = useUpdateMyProfile();
  const [fullName, setFullName] = useState(profile.fullName);
  const [pending, setPending] = useState<string | null | undefined>(undefined);
  const [invalid, setInvalid] = useState(false);
  const [fileError, setFileError] = useState("");

  const shown = pending === undefined ? stored : pending;
  const initial = Array.from(profile.fullName.trim())[0] ?? "";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setFullName(profile.fullName);
      setPending(undefined);
      setInvalid(false);
      setFileError("");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, profile.fullName]);

  async function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_FILE_BYTES) {
      setFileError(t("profile:edit.errors.invalidImage"));
      return;
    }
    try {
      setPending(await imageFileToAvatar(file));
      setFileError("");
    } catch {
      setFileError(t("profile:edit.errors.readFailed"));
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = fullName.trim();
    const valid = updateProfileSchema.safeParse({ fullName: name }).success;
    setInvalid(!valid);
    if (!valid) return;

    if (pending !== undefined && !saveAvatar(profile.id, pending)) {
      toast.error(t("profile:edit.errors.storeFailed"));
      return;
    }
    if (name === profile.fullName) {
      toast.success(t("profile:edit.saved"));
      onClose();
      return;
    }
    updateProfile.mutate(
      { fullName: name },
      {
        onSuccess: () => {
          toast.success(t("profile:edit.saved"));
          onClose();
        },
        onError: () => toast.error(t("profile:edit.saveFailed")),
      },
    );
  }

  const busy = updateProfile.isPending;

  return (
    <dialog
      ref={ref}
      className="kt-pdialog kt-pdialog--profile"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) onClose();
      }}
    >
      <form className="kt-pdialog__panel" onSubmit={submit} noValidate>
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">
            <EditUserIcon width={20} height={20} />{t("profile:edit.title")}</h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("profile:edit.close")} onClick={onClose} disabled={busy}>
            ✕
          </button>
        </header>

        <div className="kt-pdialog__body">
          <div className="kt-pdialog__avatar">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => void onPick(event)} />
            <button
              type="button"
              className="kt-pdialog__avatar-btn"
              onClick={() => fileRef.current?.click()}
              aria-label={t("profile:edit.changePhoto")}
              title={t("profile:edit.changePhoto")}
            >
              <span className="kt-pdialog__avatar-img">{shown ? <img src={shown} alt="" /> : initial}</span>
              <span className="kt-pdialog__avatar-plus" aria-hidden="true"><PlusIcon width={20} height={20} /></span>
            </button>
            {shown && (
              <button type="button" className="kt-pdialog__remove" onClick={() => setPending(null)}>{t("profile:edit.removePhoto")}</button>
            )}
            {fileError && <span className="kt-pdialog__error" role="alert">{fileError}</span>}
          </div>

          <label className={`kt-pdialog__field${invalid ? " is-invalid" : ""}`}>{t("profile:edit.fullName")}<input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={150}
              autoComplete="name"
              aria-invalid={invalid}
            />
            {invalid && <span className="kt-pdialog__error" role="alert">{t("profile:edit.nameError")}</span>}
          </label>

          <label className="kt-pdialog__field">{t("profile:edit.phone")}<input value={profile.phone} readOnly dir="ltr" style={{ textAlign: "right" }} />
          </label>
        </div>

        <footer className="kt-pdialog__foot">
          <button type="submit" className="kt-pdialog__save" disabled={busy}>
            {busy ? t("profile:edit.saving") : t("profile:edit.save")}
            <EditUserIcon width={24} height={24} />
          </button>
          <button type="button" className="kt-pdialog__cancel" onClick={onClose} disabled={busy}>{t("profile:edit.cancel")}</button>
        </footer>
      </form>
    </dialog>
  );
}
