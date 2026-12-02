import { PlaceholderPage } from "./PlaceholderPage";

interface NotFoundPageProps {
  backTo: string;
  backLabel: string;
}

export function NotFoundPage({ backTo, backLabel }: NotFoundPageProps) {
  return (
    <PlaceholderPage
      title="Page not found"
      description="The page you requested does not exist. Return to the customer home page."
      backTo={backTo}
      backLabel={backLabel}
    />
  );
}
