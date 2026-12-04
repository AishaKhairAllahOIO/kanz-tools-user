import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
import { reverseGeocode } from "@shared/utils/reverseGeocode";
import { isServedArea, matchServedAreaByNames, nearestServedArea, SERVICE_AREAS, SERVICE_CITIES, type ServiceArea } from "../utils/serviceAreas";
import type { MapPoint } from "./AreaMap";
import type { Address, AddressInput } from "@features/profile";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

const ADDRESS_TYPES: Array<{ value: Address["addressType"]; label: string }> = [
  { value: "HOME", label: translate("profile:address.type.HOME") },
  { value: "WORK", label: translate("profile:address.type.WORK") },
  { value: "OTHER", label: translate("profile:address.type.OTHER") },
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
  const { t } = useTranslation();
  const [addressType, setAddressType] = useState(address?.addressType ?? "OTHER");
  const [label, setLabel] = useState(address?.label ?? "");
  const [isDefault, setIsDefault] = useState(Boolean(address?.isDefault));
  const [city, setCity] = useState(address?.city ?? SERVICE_CITIES[0]);
  const [area, setArea] = useState(address?.area ?? "");
  const [street, setStreet] = useState(address?.street ?? "");
  const [showError, setShowError] = useState(false);
  const [pin, setPin] = useState<MapPoint | null>(null);
  const [outside, setOutside] = useState<{ name: string; km: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const streetTouched = useRef(Boolean(address?.street));
  const geocodeAbort = useRef<AbortController | null>(null);

  function applyArea(item: ServiceArea) {
    setCity(item.city);
    setArea(item.name);
    setOutside(null);
  }

  function pickPoint(point: MapPoint) {
    setPin(point);
    setLocateError("");
    setShowError(false);
    const result = nearestServedArea(point.lat, point.lng);
    if (result.covered) applyArea(result.area);
    else {
      setArea("");
      setOutside({ name: result.area.name, km: result.distanceKm });
    }
    geocodeAbort.current?.abort();
    const controller = new AbortController();
    geocodeAbort.current = controller;
    void reverseGeocode(point.lat, point.lng, controller.signal).then((info) => {
      if (!info || controller.signal.aborted) return;
      const matched = matchServedAreaByNames(info.places, point.lat, point.lng);
      if (matched) applyArea(matched);
      if (info.street && !streetTouched.current) setStreet(info.street);
    });
  }

  function pickArea(name: string, cityName?: string) {
    const item = SERVICE_AREAS.find((entry) => entry.name === name && (!cityName || entry.city === cityName));
    setShowError(false);
    if (!item) return;
    applyArea(item);
    setPin({ lat: item.lat, lng: item.lng });
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setLocateError(t("profile:address.errors.geoUnsupported"));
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
        setLocateError(t("profile:address.errors.geoFailed"));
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
  const selectedKey = covered ? `${city}|${area}` : "";

  return (
    <form className="kt-panel address-form" onSubmit={handleSubmit} noValidate>
      <div className="area-map-wrap">
        <div className="area-map-wrap__bar">
          <p className="kt-panel__text">{t("profile:address.form.mapHint")}</p>
          <button className="kt-btn kt-btn--outline" type="button" onClick={locateMe} disabled={locating}>
            {locating ? t("profile:address.form.locating") : t("profile:address.form.useMyLocation")}
          </button>
        </div>
        <Suspense fallback={<div className="area-map area-map--loading" aria-hidden="true" />}>
          <AreaMap selected={covered ? area : ""} pin={pin} onPick={pickPoint} onSelectArea={pickArea} />
        </Suspense>
        {locateError && <p className="kt-alert" role="alert">{locateError}</p>}
        {outside && (
          <p className="kt-alert kt-alert--warning" role="alert">{t("profile:address.form.outOfRange", { name: outside.name, km: outside.km.toFixed(1) })}</p>
        )}
        {area && !covered && !outside && (
          <p className="kt-alert kt-alert--warning" role="alert">{t("profile:address.form.outOfRangeNote")}</p>
        )}
        {covered && (
          <dl className="address-summary" aria-live="polite">
            <div><dt>{t("profile:address.form.city")}</dt><dd>{city}</dd></div>
            <div><dt>{t("profile:address.form.area")}</dt><dd>{area} <span className="address-summary__ok">{t("profile:address.form.inRange")}</span></dd></div>
          </dl>
        )}
      </div>

      <label className="kt-field">{t("profile:address.form.area")}
        <select
          value={selectedKey}
          onChange={(event) => {
            const [cityName, areaName] = event.target.value.split("|");
            if (areaName) pickArea(areaName, cityName);
          }}
        >
          <option value="" disabled>{t("profile:address.form.areaPlaceholder")}</option>
          {SERVICE_CITIES.map((cityName) => (
            <optgroup key={cityName} label={cityName}>
              {SERVICE_AREAS.filter((item) => item.city === cityName).map((item) => (
                <option key={item.name} value={`${item.city}|${item.name}`}>{item.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <fieldset className="address-type">
        <legend>{t("profile:address.form.type")}</legend>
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

      <label className="kt-field">{t("profile:address.form.street")}<input value={street} onChange={(event) => { streetTouched.current = true; setStreet(event.target.value); }} maxLength={200} placeholder={t("profile:address.form.streetPlaceholder")} />
      </label>
      <label className="kt-field">{t("profile:address.form.name")}<input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={100} placeholder={t("profile:address.form.namePlaceholder")} />
      </label>
      {showError && <p className="kt-alert" role="alert">{t("profile:address.form.pickInRange")}</p>}
      <label className="kt-check">
        <input type="checkbox" checked={isDefault} onChange={(event) => setIsDefault(event.target.checked)} />{t("profile:address.form.makeDefault")}</label>

      <div className="address-form__actions">
        <button className="kt-btn" type="submit" disabled={saving}>
          {saving ? t("profile:address.form.saving") : submitLabel}
        </button>
        {onCancel && <button className="kt-btn kt-btn--outline" type="button" onClick={onCancel}>{t("profile:address.form.cancel")}</button>}
      </div>
    </form>
  );
}
