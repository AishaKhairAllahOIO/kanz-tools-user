import { FeaturePage } from "../../../shared/components/FeaturePage";
import { FavoritesList } from "../components/FavoritesList";

export function FavoritesPage() {
  return (
    <FeaturePage
      title="المفضلة"
      description="الأدوات والباقات التي حفظتها لتعود إليها لاحقًا."
    >
      <FavoritesList />
    </FeaturePage>
  );
}
