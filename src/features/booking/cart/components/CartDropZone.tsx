import { useState, type DragEvent } from "react";
import { CartIcon } from "@shared/components/icons";
import { useCartDragStore } from "../store/cartDrag.store";
import { useTranslation } from "react-i18next";

export default function CartDropZone() {
  const { t } = useTranslation();
  const item = useCartDragStore((state) => state.item);
  const end = useCartDragStore((state) => state.end);
  const touchHover = useCartDragStore((state) => state.hover);
  const [mouseOver, setOver] = useState(false);
  const over = mouseOver || touchHover;

  if (!item) return null;

  const allow = (event: DragEvent) => {
    event.preventDefault();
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
      aria-label={t("cart:dropZone.label")}
    >
      <CartIcon />
      <span>{over ? t("cart:dropZone.drop", { label: item.label }) : t("cart:dropZone.hint")}</span>
    </div>
  );
}
