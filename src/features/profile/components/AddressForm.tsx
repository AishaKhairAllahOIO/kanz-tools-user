import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
import { reverseGeocodeStreet } from "../../../shared/lib/reverseGeocode";
import { isServedArea, nearestServedArea, SERVICE_AREAS, SERVICE_CITY } from "../config/serviceAreas";
import type { MapPoint } from "./AreaMap";
import type { Address, AddressInput } from "../types/profile.types";

const ADDRESS_TYPES: Array<{ value: Address["addressType"]; label: string }> = [
  { value: "HOME", label: "المنزل" },
  { value: "WORK", label: "العمل" },
  { value: "OTHER", label: "أخرى" },
];

const AreaMap = lazy(() => import("./AreaMap"));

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
  const city = SERVICE_CITY; // the only served city; older free-text cities must be re-picked
  const [area, setArea] = useState(address?.area ?? "");
  const [street, setStreet] = useState(address?.street ?? "");
  const [showError, setShowError] = useState(false);
  const [pin, setPin] = useState<MapPoint | null>(null);
  const [outside, setOutside] = useState<{ name: string; km: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const streetTouched = useRef(Boolean(address?.street));
  const geocodeAbort = useRef<AbortController | null>(null);

  /** A map point becomes: nearest served area (or an out-of-coverage notice) + a street from OpenStreetMap. */
  function pickPoint(point: MapPoint) {
    setPin(point);
    setLocateError("");
    setShowError(false);
    const result = nearestServedArea(point.lat, point.lng);
    if (result.covered) {
      setArea(result.area.name);
      setOutside(null);
    } else {
      setArea("");
      setOutside({ name: result.area.name, km: result.distanceKm });
    }
    geocodeAbort.current?.abort();
    const controller = new AbortController();
    geocodeAbort.current = controller;
    void reverseGeocodeStreet(point.lat, point.lng, controller.signal).then((text) => {
      if (text && !streetTouched.current && !controller.signal.aborted) setStreet(text);
    });
  }

  function pickArea(name: string) {
    const item = SERVICE_AREAS.find((entry) => entry.name === name);
    setArea(name);
    setOutside(null);
    setShowError(false);
    if (item) setPin({ lat: item.lat, lng: item.lng });
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setLocateError("المتصفح لا يدعم تحديد الموقع.");
      return;
    }
    setLocating(true);
    setLocateError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        pickPoint({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => {
        setLocating(false);
        setLocateError("تعذر تحديد موقعك. اسمح للموقع بالوصول أو اختر من الخريطة.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (city.trim().length < 2 || area.trim().length < 2 || !isServedArea(city, area)) {
      setShowError(true);
      return;
    }
    setShowError(false);
    onSubmit({
      addressType,
      label: label.trim() || null,
      city: city.trim(),
      area: area.trim(),
      street: street.trim() || null,
      isDefault,
    });
  }

  const covered = Boolean(area) && isServedArea(city, area);

  return (
    <form className="kt-panel address-form" onSubmit={handleSubmit} noValidate>
      <div className="area-map-wrap">
        <div className="area-map-wrap__bar">
          <p className="kt-panel__text">حدّد موقعك على الخريطة وسنملأ المنطقة والشارع تلقائيًا.</p>
          <button className="kt-btn kt-btn--outline" type="button" onClick={locateMe} disabled={locating}>
            {locating ? "جارٍ التحديد..." : "استخدم موقعي"}
          </button>
        </div>
        <Suspense fallback={<div className="area-map area-map--loading" aria-hidden="true" />}>
          <AreaMap selected={area} pin={pin} onPick={pickPoint} onSelectArea={pickArea} />
        </Suspense>
        {locateError && <p className="kt-alert" role="alert">{locateError}</p>}
        {outside && (
          <p className="kt-alert kt-alert--warning" role="alert">
            الموقع المحدد خارج نطاق التوصيل (أقرب منطقة مخدومة: {outside.name}، على بعد نحو {outside.km.toFixed(1)} كم). اختر موقعًا أقرب.
          </p>
        )}
        {area && !covered && !outside && (
          <p className="kt-alert kt-alert--warning" role="alert">هذه المنطقة خارج نطاق التوصيل حاليًا، ولن يمكن إنشاء طلب إليها.</p>
        )}
        {covered && (
          <dl className="address-summary" aria-live="polite">
            <div><dt>المدينة</dt><dd>{city}</dd></div>
            <div><dt>المنطقة</dt><dd>{area} <span className="address-summary__ok">✓ ضمن نطاق التوصيل</span></dd></div>
          </dl>
        )}
      </div>

      <fieldset className="address-type">
        <legend>نوع العنوان</legend>
        {ADDRESS_TYPES.map((item) => (
          <button
            key={item.value}
            type="button"
            className={addressType === item.value ? "is-active" : ""}
            aria-pressed={addressType === item.value}
            onClick={() => setAddressType(item.value)}
          >
            {item.label}
          </button>
        ))}
      </fieldset>

      <label className="kt-field">
        الشارع (اختياري)
        <input value={street} onChange={(event) => { streetTouched.current = true; setStreet(event.target.value); }} maxLength={200} placeholder="يُملأ تلقائيًا من الخريطة ويمكنك تعديله" />
      </label>
      <label className="kt-field">
        اسم العنوان (اختياري)
        <input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={100} placeholder="مثال: المنزل، الورشة" />
      </label>
      {showError && <p className="kt-alert" role="alert">حدّد موقعًا ضمن نطاق التوصيل على الخريطة.</p>}
      <label className="kt-check">
        <input type="checkbox" checked={isDefault} onChange={(event) => setIsDefault(event.target.checked)} />
        اجعل هذا العنوان افتراضيًا
      </label>

      <div className="address-form__actions">
        <button className="kt-btn" type="submit" disabled={saving}>
          {saving ? "جارٍ الحفظ..." : submitLabel}
        </button>
        {onCancel && <button className="kt-btn kt-btn--outline" type="button" onClick={onCancel}>إلغاء</button>}
      </div>
    </form>
  );
}
