import type { ReactNode } from "react";

interface AuthHeadingProps {
  title: string;
  description?: ReactNode;
}

export function AuthHeading({ title, description }: AuthHeadingProps) {
  return (
    <header className="auth-heading">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  );
}
