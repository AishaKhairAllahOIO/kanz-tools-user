import type { Address } from "@features/profile";
import { t } from "@shared/i18n";

const TYPE_LABELS: Record<Address["addressType"], string> = {
  HOME: t("profile:address.typeLabel.HOME"),
  WORK: t("profile:address.typeLabel.WORK"),
  OTHER: t("profile:address.typeLabel.OTHER"),
};

export function addressTitle(address: Address): string {
  return address.label || TYPE_LABELS[address.addressType];
}
