
type StarRatingProps = {
  /** Image for the first (left-most) star. */
  firstStar: string;
  /** Image for the remaining four stars. */
  otherStars: string;
  /** Star width/height in px (20 for cards, 16 for testimonials). */
  size: 16 | 20;
  /** Mirror the first star horizontally (testimonial rating row). */
  flipFirst?: boolean;
  label?: string;
  className?: string;
};

export function StarRating({ firstStar, otherStars, size, flipFirst = false, label, className }: StarRatingProps) {
  const stars = [firstStar, otherStars, otherStars, otherStars, otherStars];

  return (
    <div
      className={["kt-stars", className].filter(Boolean).join(" ")}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {stars.map((src, index) => (
        <img
          key={index}
          className={index === 0 && flipFirst ? "kt-stars__star kt-stars__star--flipped" : "kt-stars__star"}
          src={src}
          width={size}
          height={size}
          alt=""
        />
      ))}
    </div>
  );
}
