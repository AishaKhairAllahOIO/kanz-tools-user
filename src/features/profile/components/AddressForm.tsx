import { useState, type FormEvent } from "react";
import type { Address, AddressInput } from "../types/profile.types";
import "./address.css";

interface Props {
  address?: Address;
  saving: boolean;
  submitLabel: string;
  onSubmit: (payload: AddressInput) => void;
  onCancel?: () => void;
}

export function AddressForm({ address, saving, submitLabel, onSubmit, onCancel }: Props) {
  const [addressType, setAddressType] = useState(address?.addressType ?? "OTHER");
  const [label, setLabel] = useState(address?.label ?? "");
  const [isDefault, setIsDefault] = useState(Boolean(address?.isDefault));
  const [city, setCity] = useState(address?.city ?? "");
  const [area, setArea] = useState(address?.area ?? "");
  const [street, setStreet] = useState(address?.street ?? "");
  const [showError, setShowError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (city.trim().length < 2 || area.trim().length < 2) {
      setShowError(true);
      return;
    }
    onSubmit({
      addressType,
      label: label.trim() || null,
      city: city.trim(),
      area: area.trim(),
      street: street.trim() || null,
      isDefault,
    });
  }

  return (
    <form className="feature-card feature-form address-form" onSubmit={handleSubmit}>
      <section className="address-section">
        <h3 className="address-section__title">بيانات العنوان</h3>
        <label className="feature-field">نوع العنوان
          <select value={addressType} onChange={(event) => setAddressType(event.target.value as Address["addressType"])}>
            <option value="HOME">المنزل</option>
            <option value="WORK">العمل</option>
            <option value="OTHER">أخرى</option>
          </select>
        </label>
        <label className="feature-field">اسم العنوان (اختياري)
          <input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={100} placeholder="مثال: المنزل، الورشة" />
        </label>
        <label className="feature-field">المدينة
          <input value={city} onChange={(event) => setCity(event.target.value)} required minLength={2} maxLength={100} />
        </label>
        <label className="feature-field">المنطقة
          <input value={area} onChange={(event) => setArea(event.target.value)} required minLength={2} maxLength={150} />
        </label>
        <label className="feature-field">الشارع (اختياري)
          <input value={street} onChange={(event) => setStreet(event.target.value)} maxLength={200} />
        </label>
        {showError && <p className="feature-error" role="alert">أدخل مدينة ومنطقة صحيحتين.</p>}
        <label className="feature-checkbox">
          <input type="checkbox" checked={isDefault} onChange={(event) => setIsDefault(event.target.checked)} />
          اجعل هذا العنوان افتراضيًا
        </label>
      </section>

      <div className="feature-actions">
        <button className="feature-button" type="submit" disabled={saving}>
          {saving ? "جارٍ الحفظ..." : submitLabel}
        </button>
        {onCancel && (
          <button className="feature-button-secondary" type="button" onClick={onCancel}>إلغاء</button>
        )}
      </div>
    </form>
  );
}