import { Link } from "react-router";
import { PROFILE_PATHS } from "../.routes/profile.paths";
import { addressLine, addressTitle } from "../lib/address";
import type { Address } from "../types/profile.types";

interface Props {
  address: Address;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function AddressCard({ address, deleting, onEdit, onDelete }: Props) {
  return (
    <article className="address-card">
      <header className="address-card__head">
        <h3>{addressTitle(address)}</h3>
        {address.isDefault && <span className="kt-tag kt-tag--success">الافتراضي</span>}
      </header>
      <p className="address-card__line">{addressLine(address)}</p>
      <footer className="address-card__actions">
        <Link className="kt-btn kt-btn--outline kt-btn--sm" to={PROFILE_PATHS.addressDetails.replace(":addressId", address.id)}>
          التفاصيل
        </Link>
        <button className="kt-btn kt-btn--outline kt-btn--sm" type="button" onClick={onEdit}>تعديل</button>
        <button className="kt-btn kt-btn--danger kt-btn--sm" type="button" disabled={deleting} onClick={onDelete}>حذف</button>
      </footer>
    </article>
  );
}
