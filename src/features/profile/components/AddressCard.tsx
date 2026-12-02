import { Link } from "react-router";
import { PROFILE_PATHS } from "../.routes/profile.paths";
import type { Address } from "../types/profile.types";
import "./address.css";

interface Props {
  address: Address;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function AddressCard({ address, deleting, onEdit, onDelete }: Props) {
  const line = [address.city, address.area, address.street].filter(Boolean).join("، ");

  return (
    <article className="address-card">
      <div className="address-card__body">
        <header className="address-card__head">
          <h3>{address.label || address.addressType}</h3>
          {address.isDefault && <span className="address-badge">الافتراضي</span>}
        </header>

        <p className="address-card__line">{line}</p>

        <footer className="address-card__actions">
          <Link className="feature-back-link" to={PROFILE_PATHS.addressDetails.replace(":addressId", address.id)}>
            التفاصيل
          </Link>
          <button className="feature-button-secondary" type="button" onClick={onEdit}>تعديل</button>
          <button className="feature-button-secondary" type="button" disabled={deleting} onClick={onDelete}>حذف</button>
        </footer>
      </div>
    </article>
  );
}