import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface PlaceholderPageProps {
  title: string;
  description: string;
  backTo?: string;
  backLabel?: string;
}

export function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  useDocumentTitle(title);

  return (
    <main className="placeholder-page">
      <section className="placeholder-panel">
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
    </main>
  );
}
