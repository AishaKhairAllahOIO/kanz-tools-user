import { useState, type DragEvent } from "react";
import { CartIcon } from "../../../../shared/components/icons";
import { useCartDragStore } from "./cartDrag.store";

/**
 * Loaded lazily the first time a card is dragged. Native HTML5 DnD; touch and keyboard users
 * use each card's "add to cart" button, which runs the very same action.
 */
export default function CartDropZone() {
  const item = useCartDragStore((state) => state.item);
  const end = useCartDragStore((state) => state.end);
  const [over, setOver] = useState(false);

  if (!item) return null;

  const allow = (event: DragEvent) => {
    event.preventDefault(); // required for drop to fire
    event.dataTransfer.dropEffect = "copy";
  };

  return (
    <div
      className={over ? "kt-dropzone kt-dropzone--over" : "kt-dropzone"}
      onDragEnter={(event) => { allow(event); setOver(true); }}
      onDragOver={allow}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        item.run();
        end();
      }}
      role="region"
      aria-label="منطقة إسقاط السلة"
    >
      <CartIcon />
      <span>{over ? `أفلت لإضافة «${item.label}»` : "اسحب البطاقة إلى هنا لإضافتها إلى السلة"}</span>
    </div>
  );
}
