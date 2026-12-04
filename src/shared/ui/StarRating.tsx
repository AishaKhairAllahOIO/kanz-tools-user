
type StarRatingProps = {
  firstStar: string;
  otherStars: string;
  size: 16 | 20;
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
