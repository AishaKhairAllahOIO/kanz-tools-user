import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toApiError } from "@shared/api/ApiError";
import { uploadImage } from "@shared/media/media.api";
import { validateImageFile } from "@shared/media/media.utils";
import { toast } from "@shared/hooks/toast.store";
import { Select } from "@shared/ui/Select";
import { useCreatePublicationRequest } from "../hooks/useProvider";
import type { ConditionGrade } from "../types/provider.types";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

const MAX_IMAGES = 6;

const CONDITIONS: Array<{ value: ConditionGrade; label: string }> = [
  { value: "EXCELLENT", label: translate("provider:publish.condition.EXCELLENT") },
  { value: "GOOD", label: translate("provider:publish.condition.GOOD") },
  { value: "FAIR", label: translate("provider:publish.condition.FAIR") },
  { value: "DAMAGED", label: translate("provider:publish.condition.DAMAGED") },
];

interface Picked {
  key: string;
  file: File;
  preview: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function PublishToolDialog({ open, onClose }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const create = useCreatePublicationRequest();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<ConditionGrade | "">("");
  const [images, setImages] = useState<Picked[]>([]);
  const [errors, setErrors] = useState<{ title?: string; price?: string; images?: string; form?: string }>({});
  const [progress, setProgress] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const busy = create.isPending || progress !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function close() {
    images.forEach((item) => URL.revokeObjectURL(item.preview));
    setImages([]);
    setTitle("");
    setDescription("");
    setPrice("");
    setCondition("");
    setErrors({});
    setProgress(null);
    onClose();
  }

  function addFiles(list: FileList | File[]) {
    const next: Picked[] = [];
    let error: string | undefined;
    for (const file of Array.from(list)) {
      if (images.length + next.length >= MAX_IMAGES) {
        error = t("provider:publish.errors.maxImages", { max: MAX_IMAGES });
        break;
      }
      const problem = validateImageFile(file);
      if (problem) {
        error = problem;
        continue;
      }
      next.push({ key: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`, file, preview: URL.createObjectURL(file) });
    }
    if (next.length) setImages((current) => [...current, ...next]);
    setErrors((current) => ({ ...current, images: error }));
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }

  function remove(key: string) {
    setImages((current) => {
      const target = current.find((item) => item.key === key);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((item) => item.key !== key);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = title.trim();
    const amount = Number(price);
    const next: typeof errors = {};
    if (name.length < 2) next.title = t("provider:publish.errors.name");
    if (!Number.isFinite(amount) || amount < 0.01) next.price = t("provider:publish.errors.price");
    if (images.length === 0) next.images = t("provider:publish.errors.noImage");
    setErrors(next);
    if (Object.keys(next).length) return;

    try {
      const mediaIds: string[] = [];
      for (const [index, item] of images.entries()) {
        setProgress(t("provider:publish.uploading", { current: index + 1, total: images.length }));
        mediaIds.push((await uploadImage(item.file)).id);
      }
      setProgress(null);
      await create.mutateAsync({
        title: name,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(condition ? { conditionGrade: condition } : {}),
        rentalPrice: amount,
        mediaIds,
      });
      toast.success(t("provider:publish.sent"));
      close();
    } catch (error) {
      setProgress(null);
      setErrors({ form: toApiError(error).message || t("provider:publish.sendFailed") });
    }
  }

  return (
    <dialog
      ref={ref}
      className="kt-pdialog kt-pdialog--wide"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) close();
      }}
    >
      <form className="kt-pdialog__panel" onSubmit={(event) => void submit(event)} noValidate>
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">{t("provider:publish.title")}</h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("provider:publish.close")} onClick={close} disabled={busy}>✕</button>
        </header>

        <div className="kt-pdialog__body">
          <label className={`kt-pdialog__field${errors.title ? " is-invalid" : ""}`}>{t("provider:publish.name")}<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} aria-invalid={Boolean(errors.title)} />
            {errors.title && <span className="kt-pdialog__error" role="alert">{errors.title}</span>}
          </label>

          <div className="kt-pdialog__row">
          <label className={`kt-pdialog__field${errors.price ? " is-invalid" : ""}`}>{t("provider:publish.price")}<input
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              inputMode="decimal"
              dir="ltr"
              aria-invalid={Boolean(errors.price)}
            />
            {errors.price && <span className="kt-pdialog__error" role="alert">{errors.price}</span>}
          </label>

          <div className="kt-pdialog__field">
            <span>{t("provider:publish.conditionLabel")}</span>
            <Select
              label={t("provider:publish.conditionLabel")}
              value={condition}
              placeholder={t("provider:publish.chooseCondition")}
              options={CONDITIONS}
              onChange={(value) => setCondition(value as ConditionGrade)}
            />
          </div>

          </div>

          <label className="kt-pdialog__field">{t("provider:publish.description")}<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={3} />
          </label>

          <div className="kt-pdialog__field">
            <span>{t("provider:publish.images")}</span>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onPick} />
            <div
              className={`kt-uploader${dragging ? " is-dragging" : ""}${errors.images ? " is-invalid" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                addFiles(event.dataTransfer.files);
              }}
            >
              {images.map((item) => (
                <div className="kt-uploader__thumb" key={item.key}>
                  <img src={item.preview} alt="" />
                  <button type="button" aria-label={t("provider:publish.removeImage")} onClick={() => remove(item.key)} disabled={busy}>✕</button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <button type="button" className="kt-uploader__add" onClick={() => fileRef.current?.click()} disabled={busy}>
                  <span aria-hidden="true">＋</span>
                  {images.length === 0 ? t("provider:publish.dropHint") : t("provider:publish.add")}
                </button>
              )}
            </div>
            <small className="kt-uploader__hint">{t("provider:publish.imageRules", { max: MAX_IMAGES })}</small>
            {errors.images && <span className="kt-pdialog__error" role="alert">{errors.images}</span>}
          </div>

          {errors.form && <p className="kt-alert kt-alert--error" role="alert">{errors.form}</p>}
        </div>

        <footer className="kt-pdialog__foot">
          <button type="submit" className="kt-pdialog__save" disabled={busy}>
            {progress ?? (create.isPending ? t("provider:publish.submitting") : t("provider:publish.submit"))}
          </button>
          <button type="button" className="kt-pdialog__cancel" onClick={close} disabled={busy}>{t("provider:publish.cancel")}</button>
        </footer>
      </form>
    </dialog>
  );
}
