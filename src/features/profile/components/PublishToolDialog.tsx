import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toApiError } from "../../../shared/api/axiosError";
import { uploadImage, validateImageFile } from "../../../shared/api/media";
import { toast } from "../../../shared/toast/toast.store";
import { Select } from "../../../shared/ui/Select";
import { useCreatePublicationRequest } from "../../provider/hooks/useProvider";
import type { ConditionGrade } from "../../provider/api/provider.api";

const MAX_IMAGES = 6;

const CONDITIONS: Array<{ value: ConditionGrade; label: string }> = [
  { value: "EXCELLENT", label: "ممتازة" },
  { value: "GOOD", label: "جيدة" },
  { value: "FAIR", label: "مقبولة" },
  { value: "DAMAGED", label: "متضررة" },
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

/** Submit a tool for publication: details + photos (uploaded with POST /media, then linked by id). */
export function PublishToolDialog({ open, onClose }: Props) {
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

  // Clear the form (and free the preview blobs) every time the dialog is dismissed.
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
        error = `الحد الأقصى ${MAX_IMAGES} صور.`;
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
    if (name.length < 2) next.title = "أدخل اسمًا للأداة من حرفين على الأقل.";
    if (!Number.isFinite(amount) || amount < 0.01) next.price = "أدخل سعر إيجار يومي صحيحًا.";
    if (images.length === 0) next.images = "أضف صورة واحدة على الأقل للأداة.";
    setErrors(next);
    if (Object.keys(next).length) return;

    try {
      const mediaIds: string[] = [];
      for (const [index, item] of images.entries()) {
        setProgress(`جارٍ رفع الصور ${index + 1} من ${images.length}`);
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
      toast.success("تم إرسال أداتك للمراجعة. سنخبرك عند اعتمادها.");
      close();
    } catch (error) {
      setProgress(null);
      setErrors({ form: toApiError(error).message || "تعذر إرسال الطلب. حاول مرة أخرى." });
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
          <h2 id={titleId} className="kt-pdialog__title">إضافة أداة للتأجير</h2>
          <button type="button" className="kt-pdialog__close" aria-label="إغلاق" onClick={close} disabled={busy}>✕</button>
        </header>

        <div className="kt-pdialog__body">
          <label className={`kt-pdialog__field${errors.title ? " is-invalid" : ""}`}>
            اسم الأداة
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} aria-invalid={Boolean(errors.title)} />
            {errors.title && <span className="kt-pdialog__error" role="alert">{errors.title}</span>}
          </label>

          <label className={`kt-pdialog__field${errors.price ? " is-invalid" : ""}`}>
            سعر الإيجار اليومي (ل.س)
            <input
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              inputMode="decimal"
              dir="ltr"
              aria-invalid={Boolean(errors.price)}
            />
            {errors.price && <span className="kt-pdialog__error" role="alert">{errors.price}</span>}
          </label>

          <Select
            label="حالة الأداة (اختياري)"
            value={condition}
            placeholder="اختر الحالة"
            options={CONDITIONS}
            onChange={(value) => setCondition(value as ConditionGrade)}
          />

          <label className="kt-pdialog__field">
            وصف الأداة (اختياري)
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={3} />
          </label>

          <div className="kt-pdialog__field">
            <span>صور الأداة</span>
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
                  <button type="button" aria-label="إزالة الصورة" onClick={() => remove(item.key)} disabled={busy}>✕</button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <button type="button" className="kt-uploader__add" onClick={() => fileRef.current?.click()} disabled={busy}>
                  <span aria-hidden="true">＋</span>
                  {images.length === 0 ? "اسحب الصور هنا أو اضغط للاختيار" : "إضافة"}
                </button>
              )}
            </div>
            <small className="kt-uploader__hint">JPEG أو PNG أو WebP، حتى 10 ميغابايت للصورة، وحتى {MAX_IMAGES} صور.</small>
            {errors.images && <span className="kt-pdialog__error" role="alert">{errors.images}</span>}
          </div>

          {errors.form && <p className="kt-alert kt-alert--error" role="alert">{errors.form}</p>}
        </div>

        <footer className="kt-pdialog__foot">
          <button type="submit" className="kt-pdialog__save" disabled={busy}>
            {progress ?? (create.isPending ? "جارٍ الإرسال..." : "إرسال للمراجعة")}
          </button>
          <button type="button" className="kt-pdialog__cancel" onClick={close} disabled={busy}>إلغاء</button>
        </footer>
      </form>
    </dialog>
  );
}
