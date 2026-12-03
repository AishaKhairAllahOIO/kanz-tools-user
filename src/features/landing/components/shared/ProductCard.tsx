import type { DragEvent } from "react";
import { Link } from "react-router";
import { toast } from "../../../../shared/toast/toast.store";
import { useCartDragStore } from "../../../booking/cart/dnd/cartDrag.store";
import { CARD_LABELS } from "../../content/landing.content";
import { FavoriteButton, type FavoriteTarget } from "./FavoriteButton";
import { StarRating } from "./StarRating";
import { BoxIcon, WrenchIcon } from "../../../../shared/components/icons";
import starPartial from "../../../../assets/landing/cards/star-partial.svg";
import starFull from "../../../../assets/landing/cards/star-full.svg";

const PLACEHOLDER_ICON = { package: BoxIcon, tool: WrenchIcon } as const;

const GHOST_SIZE = 112;

/** Drag preview = just the product photo (rounded, with a soft shadow), never the whole card. */
function setPhotoDragImage(event: DragEvent<HTMLElement>) {
  const photo = event.currentTarget.querySelector<HTMLImageElement>(".kt-card__photo");
  if (!photo) return;
  const ghost = document.createElement("div");
  ghost.className = "kt-drag-ghost";
  ghost.style.width = `${GHOST_SIZE}px`;
  ghost.style.height = `${GHOST_SIZE}px`;
  const img = document.createElement("img");
  img.src = photo.currentSrc || photo.src;
  img.alt = "";
  ghost.appendChild(img);
  document.body.appendChild(ghost);
  event.dataTransfer.setDragImage(ghost, GHOST_SIZE / 2, GHOST_SIZE / 2);
  // The browser snapshots the node synchronously; remove it right after.
  window.setTimeout(() => ghost.remove(), 0);
}

export interface ProductCardView {
  id: string;
  name: string;
  summary?: string;
  /** Photo served by the backend (unit media). Cards without one show a neutral placeholder. */
  image?: string;
  rating?: string;
  /** Package contents (chips) — packages only. */
  chips?: readonly string[];
  moreChip?: string;
  saving?: string;
  price?: string;
  priceLabel?: string;
  deposit?: string;
  detailsTo?: string;
  /** What the heart saves; omit for placeholder cards. */
  favorite?: FavoriteTarget;
  onAdd?: () => void;
  /** Same add action, run when the card is dropped on the cart zone (no navigation). */
  onDropAdd?: () => void;
  busy?: boolean;
}

interface ProductCardProps {
  variant: keyof typeof PLACEHOLDER_ICON;
  card: ProductCardView;
}

/** One card for both the packages and the popular-tools rows. */
export function ProductCard({ variant, card }: ProductCardProps) {
  const Placeholder = PLACEHOLDER_ICON[variant];
  const startDrag = useCartDragStore((state) => state.start);
  const endDrag = useCartDragStore((state) => state.end);
  const { name, summary, image, rating, chips, moreChip, saving, price, priceLabel, deposit } = card;

  return (
    <article
      className={`kt-card kt-card--${variant}`}
      draggable={Boolean(card.onDropAdd)}
      onDragStart={card.onDropAdd ? (event) => {
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", card.name);
        setPhotoDragImage(event);
        event.currentTarget.classList.add("kt-card--dragging");
        startDrag({ label: card.name, run: card.onDropAdd! });
      } : undefined}
      onDragEnd={card.onDropAdd ? (event) => {
        event.currentTarget.classList.remove("kt-card--dragging");
        // dropEffect "none" means it was released outside the cart zone: invalid drop.
        if (event.dataTransfer.dropEffect === "none") toast.info("أفلت البطاقة داخل منطقة السلة، أو استخدم زر الإضافة.");
        endDrag();
      } : undefined}
    >
      <div className="kt-card__media">
        {image ? (
          <img loading="lazy" decoding="async" className="kt-card__photo" src={image} alt="" draggable={false} />
        ) : (
          <span className="kt-card__placeholder" aria-hidden="true">
            <Placeholder width={56} height={56} />
          </span>
        )}
        <FavoriteButton className="kt-card__favorite" favorite={card.favorite} />
      </div>

      <div className="kt-card__heading">
        <h3 className="kt-card__name">{name}</h3>
        {summary && <p className="kt-card__summary">{summary}</p>}
        {rating && (
          <div className="kt-card__rating">
            <span className="kt-card__rating-value">{rating}</span>
            <StarRating firstStar={starPartial} otherStars={starFull} size={20} label={CARD_LABELS.rating} />
          </div>
        )}
      </div>

      {chips && (
        <div className="kt-card__includes">
          <p className="kt-card__includes-label">{CARD_LABELS.includes}</p>
          <div className="kt-card__chips">
            {chips.map((chip) => (
              <span key={chip} className="kt-card__chip">
                {chip}
              </span>
            ))}
            {moreChip && <span className="kt-card__chip kt-card__chip--more">{moreChip}</span>}
          </div>
        </div>
      )}

      {saving && <p className="kt-card__saving">{saving}</p>}

      {price && (
        <div className="kt-card__price-box">
          <span className="kt-card__price-label">{priceLabel}</span>
          <span className="kt-card__price">{price}</span>
        </div>
      )}

      {deposit && (
        <p className="kt-card__deposit">
          {CARD_LABELS.deposit}
          {deposit}
        </p>
      )}

      <div className="kt-card__actions">
        {card.onAdd && (
          <button type="button" className="kt-card__button kt-card__button--solid" disabled={card.busy} onClick={card.onAdd}>
            {CARD_LABELS.addToCart}
          </button>
        )}
        {card.detailsTo ? (
          <Link to={card.detailsTo} className={`kt-card__button kt-card__button--outline${card.onAdd ? "" : " kt-card__button--wide"}`}>
            {CARD_LABELS.details}
          </Link>
        ) : (
          <button type="button" className={`kt-card__button kt-card__button--outline${card.onAdd ? "" : " kt-card__button--wide"}`}>
            {CARD_LABELS.details}
          </button>
        )}
      </div>
    </article>
  );
}
