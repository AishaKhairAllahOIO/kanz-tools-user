import type { ReactNode } from "react";
import { Link } from "react-router";
import { PlusIcon } from "./icons";

interface AddProps {
  label: string;
  onClick?: () => void;
  /** Use a link instead of a button when adding happens on another page. */
  to?: string;
  /** Short extra line under the label (empty states only). */
  hint?: ReactNode;
}

/** Empty-state call to action: the dashed "add" card from the Figma profile page. */
export function AddTile({ label, onClick, to, hint }: AddProps) {
  const body = (
    <>
      <span className="kt-add-tile__plus" aria-hidden="true"><PlusIcon width={24} height={24} /></span>
      <span className="kt-add-tile__label">{label}</span>
      {hint && <span className="kt-add-tile__hint">{hint}</span>}
    </>
  );
  return to
    ? <Link className="kt-add-tile" to={to}>{body}</Link>
    : <button type="button" className="kt-add-tile" onClick={onClick}>{body}</button>;
}

/** Once the list has items, adding becomes a compact button on the end of the section header (nothing is pushed down). */
export function AddButton({ label, onClick, to }: AddProps) {
  const body = (
    <>
      <PlusIcon width={20} height={20} aria-hidden="true" />
      {label}
    </>
  );
  return to
    ? <Link className="kt-add-btn" to={to}>{body}</Link>
    : <button type="button" className="kt-add-btn" onClick={onClick}>{body}</button>;
}

/** Section header: a count summary ("8 باقة", number in yellow) on the start side, the add button on the end side. */
export function SectionHead({ count, unit, action }: { count: number; unit: string; action?: ReactNode }) {
  return (
    <div className="kt-section-head">
      <p className="kt-section-head__summary"><strong>{count}</strong> {unit}</p>
      {action}
    </div>
  );
}
