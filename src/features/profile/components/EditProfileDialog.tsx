import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { EditUserIcon } from "../../../shared/components/icons";
import { toast } from "../../../shared/toast/toast.store";
import { useUpdateMyProfile } from "../hooks/useUpdateMyProfile";
import { imageFileToAvatar, saveAvatar, useAvatar } from "../lib/avatarStorage";
import { updateProfileSchema } from "../schemas/profile.schema";
import type { ProfileUser } from "../types/profile.types";

const MAX_FILE_BYTES = 8 * 1024 * 1024;

interface Props {
  open: boolean;
  profile: ProfileUser;
  onClose: () => void;
}

/** Edit-profile modal (native <dialog>: focus trap + Esc). Name goes to the API; the picture stays in localStorage. */
export function EditProfileDialog({ open, profile, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const stored = useAvatar(profile.id);
  const updateProfile = useUpdateMyProfile();
  const [fullName, setFullName] = useState(profile.fullName);
  const [pending, setPending] = useState<string | null | undefined>(undefined); // undefined = untouched, null = removed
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
      setFileError("اختر صورة بصيغة صالحة وبحجم أقل من 8 ميغابايت.");
      return;
    }
    try {
      setPending(await imageFileToAvatar(file));
      setFileError("");
    } catch {
      setFileError("تعذر قراءة الصورة. جرّب صورة أخرى.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = fullName.trim();
    const valid = updateProfileSchema.safeParse({ fullName: name }).success;
    setInvalid(!valid);
    if (!valid) return;

    if (pending !== undefined && !saveAvatar(profile.id, pending)) {
      toast.error("تعذر حفظ الصورة في المتصفح. جرّب صورة أصغر.");
      return;
    }
    if (name === profile.fullName) {
      toast.success("تم حفظ التغييرات");
      onClose();
      return;
    }
    updateProfile.mutate(
      { fullName: name },
      {
        onSuccess: () => {
          toast.success("تم حفظ التغييرات");
          onClose();
        },
        onError: () => toast.error("تعذر حفظ التغييرات. حاول مرة أخرى."),
      },
    );
  }

  const busy = updateProfile.isPending;

  return (
    <dialog
      ref={ref}
      className="kt-pdialog"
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
            <EditUserIcon width={20} height={20} />
            تعديل بيانات البروفايل
          </h2>
          <button type="button" className="kt-pdialog__close" aria-label="إغلاق" onClick={onClose} disabled={busy}>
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
              aria-label="تغيير صورة الحساب"
              title="تغيير صورة الحساب"
            >
              <span className="kt-pdialog__avatar-img">{shown ? <img src={shown} alt="" /> : initial}</span>
              <EditUserIcon className="kt-pdialog__avatar-edit" width={22} height={22} />
            </button>
            {shown && (
              <button type="button" className="kt-pdialog__remove" onClick={() => setPending(null)}>
                إزالة الصورة
              </button>
            )}
            {fileError && <span className="kt-pdialog__error" role="alert">{fileError}</span>}
          </div>

          <label className={`kt-pdialog__field${invalid ? " is-invalid" : ""}`}>
            الاسم الثلاثي كامل
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={150}
              autoComplete="name"
              aria-invalid={invalid}
            />
            {invalid && <span className="kt-pdialog__error" role="alert">أدخل اسمًا من حرفين على الأقل.</span>}
          </label>

          <label className="kt-pdialog__field">
            رقم الموبايل
            <input value={profile.phone} dir="ltr" readOnly aria-readonly="true" />
          </label>
        </div>

        <footer className="kt-pdialog__foot">
          <button type="submit" className="kt-pdialog__save" disabled={busy}>
            {busy ? "جارٍ الحفظ..." : "حفظ التغييرات"}
            <EditUserIcon width={20} height={20} />
          </button>
          <button type="button" className="kt-pdialog__cancel" onClick={onClose} disabled={busy}>
            إلغاء
          </button>
        </footer>
      </form>
    </dialog>
  );
}
