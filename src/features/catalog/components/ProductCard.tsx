import type { DragEvent } from "react";
import { Link } from "react-router";
import { toast } from "@shared/hooks/toast.store";
import { useCartDragStore } from "@features/booking/cart";
import { CARD_LABELS } from "@features/landing";
import { FavoriteButton, type FavoriteTarget } from "@features/favorites";
import { BoxIcon, WrenchIcon } from "@shared/components/icons";
import starPartial from "@assets/landing/cards/star-partial.svg";
import starFull from "@assets/landing/cards/star-full.svg";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import { useTranslation } from "react-i18next";

const PLACEHOLDER_ICON = { package: BoxIcon, tool: WrenchIcon } as const;

const GHOST_SIZE = 112;
const DEFAULT_RATING_STARS = 4;
const STAR_SLOTS = [0, 1, 2, 3, 4] as const;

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
  window.setTimeout(() => ghost.remove(), 0);
}

export interface ProductCardView {
  id: string;
  name: string;
  summary?: string;
  image?: string;
  cutout?: boolean;
  rating?: string;
  ratingValue?: number;
  chips?: readonly string[];
  moreChip?: string;
  saving?: string;
  price?: string;
  priceLabel?: string;
  deposit?: string;
  detailsTo?: string;
  favorite?: FavoriteTarget;
  onAdd?: () => void;
  onDropAdd?: () => void;
  busy?: boolean;
}

interface ProductCardProps {
  variant: keyof typeof PLACEHOLDER_ICON;
  card: ProductCardView;
}

export function ProductCard({ variant, card }: ProductCardProps) {
  const { t } = useTranslation();
  const Placeholder = PLACEHOLDER_ICON[variant];
  const startDrag = useCartDragStore((state) => state.start);
  const endDrag = useCartDragStore((state) => state.end);
  const { name, summary, image, rating, ratingValue = DEFAULT_RATING_STARS, chips, moreChip, saving, price, priceLabel, deposit } = card;
  const offer = saving || price || deposit;
  const canDrag = Boolean(card.onDropAdd);
  const photo = useMediaSrc(image);

  return (
    <article
      className={`kt-card kt-card--${variant}${rating && deposit ? " kt-card--full" : ""}`}
      draggable={canDrag}
      onDragStart={canDrag ? (event) => {
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", card.name);
        setPhotoDragImage(event);
        event.currentTarget.classList.add("kt-card--dragging");
        startDrag({ label: card.name, run: card.onDropAdd! });
      } : undefined}
      onDragEnd={canDrag ? (event) => {
        event.currentTarget.classList.remove("kt-card--dragging");
        if (event.dataTransfer.dropEffect === "none") toast.info(t("catalog:card.dragHint"));
        endDrag();
      } : undefined}
    >
      <div className="kt-card__media">
        {photo ? (
          <img loading="lazy" decoding="async" className={card.cutout ? "kt-card__photo kt-card__photo--cutout" : "kt-card__photo"} src={photo} alt="" draggable={false} />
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
            <span className="kt-stars" role="img" aria-label={t("reviews:stars", { value: Math.round(ratingValue) })}>
              {STAR_SLOTS.map((slot) => (
                <img key={slot} className="kt-stars__star" src={5 - slot <= Math.round(ratingValue) ? starFull : starPartial} width={20} height={20} alt="" />
              ))}
            </span>
          </div>
        )}
      </div>

      {(chips || moreChip) && (
        <div className="kt-card__includes">
          <p className="kt-card__includes-label">{CARD_LABELS.includes}</p>
          <div className="kt-card__chips">
            {chips && (
              <div className="kt-card__chip-row">
                {chips.map((chip) => (
                  <span key={chip} className="kt-card__chip">
                    {chip}
                  </span>
                ))}
              </div>
            )}
            {moreChip && <span className="kt-card__chip kt-card__chip--more">{moreChip}</span>}
          </div>
        </div>
      )}

      {offer && (
        <div className="kt-card__offer">
          {saving && <p className="kt-card__saving">{saving}</p>}

          {price && (
            <div className="kt-card__price-box">
              <span className="kt-card__price-label">{priceLabel}</span>
              <span className="kt-card__price">{price}</span>
            </div>
          )}

          {deposit && (
            <p className="kt-card__deposit">
              <span>{CARD_LABELS.deposit}</span>
              <span>{deposit}</span>
            </p>
          )}
        </div>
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
