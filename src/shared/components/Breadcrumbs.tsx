import { Link } from "react-router";

export interface BreadcrumbItem {
  label: string;
  to: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  currentLabel: string;
}

export function Breadcrumbs({ items, currentLabel }: BreadcrumbsProps) {
  return (
    <nav className="page-breadcrumbs" aria-label="مسار التنقل">
      <ol>
        {items.map((item) => (
          <li key={`${item.to}-${item.label}`}>
            <Link to={item.to}>{item.label}</Link>
          </li>
        ))}
        <li aria-current="page">{currentLabel}</li>
      </ol>
    </nav>
  );
}
